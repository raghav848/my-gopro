import { useEffect, useState } from "react";

/** "#/indoor-clean" -> "indoor-clean"; "" or "#/" -> null. */
function parse(): string | null {
  const id = window.location.hash.replace(/^#\/?/, "");
  return id ? decodeURIComponent(id) : null;
}

export function useHashRoute(): string | null {
  const [route, setRoute] = useState(parse);
  useEffect(() => {
    const onHash = () => {
      setRoute(parse());
      window.scrollTo(0, 0);
    };
    window.addEventListener("hashchange", onHash);
    return () => window.removeEventListener("hashchange", onHash);
  }, []);
  return route;
}

export const hrefFor = (id: string) => `#/${encodeURIComponent(id)}`;
