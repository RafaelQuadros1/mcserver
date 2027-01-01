import { createContext, type ReactNode, type RefObject, useContext, useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/button";

type Status = "stopped" | "starting" | "running" | "stopping";

export const statusText: Record<Status, string> = {
  stopped: "Desligado",
  starting: "Ligando…",
  running: "Ligado",
  stopping: "Salvando o mundo…",
};

type Server = { status: Status; setPower: (power: "on" | "off") => void; panel: RefObject<HTMLIFrameElement | null> };
const ServerContext = createContext<Server | null>(null);

/** The switch at the top of the page follows the pretend server that runs inside the panel. */
export function ServerProvider({ children }: { children: ReactNode }) {
  const [status, setStatus] = useState<Status>("stopped");
  const panel = useRef<HTMLIFrameElement>(null);
  const ready = useRef(false);
  const waiting = useRef(false);

  const send = (power: "on" | "off") => panel.current?.contentWindow?.postMessage({ to: "demo", power }, location.origin);

  useEffect(() => {
    const listen = ({ origin, source, data }: MessageEvent) => {
      if (origin !== location.origin || source !== panel.current?.contentWindow || data?.from !== "demo") return;
      ready.current = true;
      // Clicked before the panel was there.
      if (waiting.current) {
        waiting.current = false;
        return send("on");
      }
      setStatus(data.status);
    };
    addEventListener("message", listen);
    return () => removeEventListener("message", listen);
  }, []);

  const setPower = (power: "on" | "off") => {
    if (ready.current) return send(power);
    waiting.current = true;
    setStatus("starting");
  };

  const sky = { stopped: "off", starting: "busy", running: "on", stopping: "busy" }[status];
  return (
    <ServerContext value={{ status, setPower, panel }}>
      <div className="overflow-x-clip" data-sky={sky}>{children}</div>
    </ServerContext>
  );
}

export function useServer() {
  const server = useContext(ServerContext);
  if (!server) throw new Error("useServer needs a ServerProvider above it");
  return server;
}

/** It stays focusable while it waits, so the keyboard does not lose its place. */
export function PowerButton({ className }: { className?: string }) {
  const { status, setPower } = useServer();
  const busy = status === "starting" || status === "stopping";
  const on = status === "running";
  return (
    <Button size="lg" variant={on ? "off" : "success"} className={className} aria-disabled={busy} onClick={() => !busy && setPower(on ? "off" : "on")}>
      {busy ? "Aguarde" : on ? "Desligar" : "Ligar"}
    </Button>
  );
}
