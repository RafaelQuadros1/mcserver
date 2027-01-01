import { useEffect, useState } from "react";
import { Coast } from "@/components/coast";
import { LandMap } from "@/components/land-map";
import { useServer } from "@/components/server";

/** The app's own interface, over a pretend server. It is built by scripts/build-demo.mjs. */
export function Demo() {
  const { panel } = useServer();
  // The page is written ahead of time with a picture, which is also what shows without JavaScript.
  const [live, setLive] = useState(false);
  useEffect(() => setLive(true), []);
  return (
    <section className="section relative isolate" id="painel">
      {/* The panel stands on the land. */}
      <div className="absolute inset-x-0 bottom-0 -z-1 h-[46%]">
        <LandMap className="size-full" width={150} height={40} seed={41} />
        <Coast className="hang text-background" seed={31} />
      </div>
      <div className="flex flex-wrap items-end justify-between gap-x-12 gap-y-3">
        <h2 data-reveal="left">Experimente o painel</h2>
        <p className="lead" data-reveal="right">A tela do app em uma simulação. Nada roda no seu computador.</p>
      </div>
      <div className="frame mt-10 overflow-hidden bg-background" data-reveal="right">
        {live
          ? <iframe ref={panel} className="block h-[860px] w-full" src="/demo/index.html" title="Painel do MCServer, em uma simulação" allow="clipboard-write" />
          : <img className="h-auto w-full" src="/assets/painel.png" width="1600" height="1000" alt="Painel de um servidor ligado, com uso de memória e processador, endereços para entrar e o console." />}
      </div>
    </section>
  );
}
