// Minimal Open GoPro BLE client for the browser (Web Bluetooth).
//
// Works in Chrome/Edge on desktop and Android, and in Bluefy on iPhone.
// Safari and every other iOS browser do not expose Web Bluetooth.
//
// Protocol (Open GoPro BLE spec): each message is prefixed with a 1-byte
// header holding its length. A setting write is
//   [len] [settingId] [valueLength] [value...]
// and the camera answers on the matching response characteristic with
//   [len] [settingId] [status]      status 0 = ok, 1 = error, 2 = invalid

const SERVICE = 0xfea6;
const gp = (id: string) => `b5f9${id}-aa8d-11e3-9046-0002a5d5c51b`;

const UUID = {
  command: gp("0072"),
  commandResp: gp("0073"),
  settings: gp("0074"),
  settingsResp: gp("0075"),
};

const CMD_LOAD_PRESET_GROUP = 0x3e;
const PRESET_GROUP_VIDEO = 1000;

export type Status = "ok" | "error" | "invalid" | "timeout";

const STATUS: Record<number, Status> = { 0: "ok", 1: "error", 2: "invalid" };

export function bluetoothAvailable(): boolean {
  return typeof navigator !== "undefined" && "bluetooth" in navigator;
}

export function isIOS(): boolean {
  if (typeof navigator === "undefined") return false;
  return /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
}

type Pending = { resolve: (s: Status) => void; timer: ReturnType<typeof setTimeout> };

/** Reassembles possibly-fragmented notifications into whole messages. */
class Reassembler {
  private buf: number[] = [];
  private expected = 0;

  push(packet: Uint8Array): Uint8Array | null {
    const b0 = packet[0];
    if (b0 & 0x80) {
      // continuation packet
      this.buf.push(...packet.slice(1));
    } else {
      const kind = (b0 >> 5) & 0x03;
      let offset = 1;
      if (kind === 0) this.expected = b0 & 0x1f;
      else if (kind === 1) {
        this.expected = ((b0 & 0x1f) << 8) | packet[1];
        offset = 2;
      } else {
        this.expected = (packet[1] << 8) | packet[2];
        offset = 3;
      }
      this.buf = [...packet.slice(offset)];
    }
    if (this.buf.length >= this.expected) {
      const msg = Uint8Array.from(this.buf.slice(0, this.expected));
      this.buf = [];
      return msg;
    }
    return null;
  }
}

export class GoProBle {
  private device?: BluetoothDevice;
  private settings?: BluetoothRemoteGATTCharacteristic;
  private command?: BluetoothRemoteGATTCharacteristic;
  private pendingSettings = new Map<number, Pending>();
  private pendingCommands = new Map<number, Pending>();
  private queue: Promise<unknown> = Promise.resolve();
  onDisconnect?: () => void;

  get name(): string {
    return this.device?.name ?? "GoPro";
  }

  get connected(): boolean {
    return Boolean(this.device?.gatt?.connected);
  }

  /** Must be called from a user gesture (a click). */
  async connect(): Promise<void> {
    this.device = await navigator.bluetooth.requestDevice({
      filters: [{ services: [SERVICE] }, { namePrefix: "GoPro" }],
      optionalServices: [SERVICE],
    });
    this.device.addEventListener("gattserverdisconnected", () => {
      this.failAll();
      this.onDisconnect?.();
    });

    const server = await this.device.gatt!.connect();
    const service = await server.getPrimaryService(SERVICE);
    this.settings = await service.getCharacteristic(UUID.settings);
    this.command = await service.getCharacteristic(UUID.command);
    await this.listen(await service.getCharacteristic(UUID.settingsResp), this.pendingSettings);
    await this.listen(await service.getCharacteristic(UUID.commandResp), this.pendingCommands);
  }

  disconnect(): void {
    this.device?.gatt?.disconnect();
  }

  /** Switch the camera to the Video preset group, so settings land on a video preset. */
  loadVideoGroup(): Promise<Status> {
    const v = PRESET_GROUP_VIDEO;
    return this.send(this.command!, this.pendingCommands, CMD_LOAD_PRESET_GROUP, [CMD_LOAD_PRESET_GROUP, 2, v >> 8, v & 0xff]);
  }

  setSetting(settingId: number, value: number): Promise<Status> {
    return this.send(this.settings!, this.pendingSettings, settingId, [settingId, 1, value]);
  }

  private async listen(char: BluetoothRemoteGATTCharacteristic, pending: Map<number, Pending>) {
    const reassembler = new Reassembler();
    char.addEventListener("characteristicvaluechanged", () => {
      const view = char.value;
      if (!view) return;
      const msg = reassembler.push(new Uint8Array(view.buffer, view.byteOffset, view.byteLength));
      if (!msg || msg.length < 2) return;
      const p = pending.get(msg[0]);
      if (!p) return;
      clearTimeout(p.timer);
      pending.delete(msg[0]);
      p.resolve(STATUS[msg[1]] ?? "error");
    });
    await char.startNotifications();
  }

  /** Writes are serialised: the camera handles one request at a time. */
  private send(char: BluetoothRemoteGATTCharacteristic, pending: Map<number, Pending>, id: number, payload: number[]): Promise<Status> {
    const run = () =>
      new Promise<Status>((resolve, reject) => {
        const timer = setTimeout(() => {
          pending.delete(id);
          resolve("timeout");
        }, 6000);
        pending.set(id, { resolve, timer });
        char.writeValueWithResponse(Uint8Array.from([payload.length, ...payload])).catch((err) => {
          clearTimeout(timer);
          pending.delete(id);
          reject(err);
        });
      });
    const next = this.queue.then(run, run);
    this.queue = next.catch(() => undefined);
    return next;
  }

  private failAll() {
    for (const map of [this.pendingSettings, this.pendingCommands]) {
      for (const p of map.values()) {
        clearTimeout(p.timer);
        p.resolve("timeout");
      }
      map.clear();
    }
  }
}

/** Human message for errors thrown by Web Bluetooth. */
export function describeBleError(err: unknown): string {
  const e = err as DOMException;
  if (e?.name === "NotFoundError") return "No camera selected.";
  if (e?.name === "SecurityError") return "Bluetooth was blocked by the browser. Check that the page is on https and Bluetooth is allowed.";
  if (e?.name === "NetworkError")
    return "Lost the connection. Make sure the camera is on, nearby, and paired (Preferences > Connections > Connect Device > GoPro App), then try again.";
  if (e?.name === "NotSupportedError") return "This camera did not expose the Open GoPro service. Update the HERO9 firmware to v1.70 or later.";
  return e?.message || String(err);
}
