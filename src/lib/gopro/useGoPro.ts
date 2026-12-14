import { useSyncExternalStore } from "react";
import { GoProBle, describeBleError, type Status } from "./ble";
import type { Plan } from "./hero9";

// One camera connection for the whole app, so it survives moving between
// presets. Components subscribe with useGoPro().

export type ConnState = "disconnected" | "connecting" | "connected";
export type StepState = Status | "pending" | "running";

interface Snapshot {
  conn: ConnState;
  cameraName: string | null;
  error: string | null;
  applying: boolean;
  /** Result per step key for the last apply, and which preset it was for. */
  results: Record<string, StepState>;
  appliedFor: string | null;
}

let state: Snapshot = { conn: "disconnected", cameraName: null, error: null, applying: false, results: {}, appliedFor: null };
const listeners = new Set<() => void>();
const set = (patch: Partial<Snapshot>) => {
  state = { ...state, ...patch };
  listeners.forEach((l) => l());
};

let camera: GoProBle | null = null;

export async function connect(): Promise<boolean> {
  set({ conn: "connecting", error: null });
  const c = new GoProBle();
  c.onDisconnect = () => set({ conn: "disconnected", cameraName: null, applying: false });
  try {
    await c.connect();
    camera = c;
    set({ conn: "connected", cameraName: c.name });
    return true;
  } catch (err) {
    c.disconnect();
    set({ conn: "disconnected", error: describeBleError(err) });
    return false;
  }
}

export function disconnect() {
  camera?.disconnect();
  camera = null;
  set({ conn: "disconnected", cameraName: null });
}

/** Sends every step of the plan, in order. Returns the keys that succeeded. */
export async function apply(presetKey: string, plan: Plan): Promise<string[]> {
  if (!camera?.connected && !(await connect())) return [];
  const cam = camera!;
  const results: Record<string, StepState> = { group: "running" };
  plan.steps.forEach((s) => (results[s.key] = "pending"));
  set({ applying: true, error: null, results: { ...results }, appliedFor: presetKey });

  const ok: string[] = [];
  try {
    results.group = await cam.loadVideoGroup();
    set({ results: { ...results } });

    for (const step of plan.steps) {
      results[step.key] = "running";
      set({ results: { ...results } });
      let status: Status = "error";
      for (const value of step.values) {
        status = await cam.setSetting(step.settingId, value);
        if (status === "ok" || status === "timeout") break;
      }
      results[step.key] = status;
      if (status === "ok") ok.push(step.key);
      set({ results: { ...results } });
    }
  } catch (err) {
    set({ error: describeBleError(err) });
  } finally {
    set({ applying: false });
  }
  return ok;
}

export function useGoPro(): Snapshot {
  return useSyncExternalStore(
    (l) => {
      listeners.add(l);
      return () => listeners.delete(l);
    },
    () => state,
  );
}
