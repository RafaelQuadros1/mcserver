import { useEffect, useState } from "react";
import { useServer } from "@/components/server";

/** The app's own interface, over a pretend server. It is built by scripts/build-demo.mjs. */
export function Demo() {
  const { panel } = useServer();
  // The page is written ahead of time with a picture, which is also what shows without JavaScript.
  const [live, setLive] = useState(false);
  useEffect(() => setLive(true), []);
  return (
    <section className="section" id="painel">
      <h2>Experimente o painel</h2>
      <p className="lead">Ligue o servidor, mande um comando, abra as abas. É a tela do app em uma simulação: nada roda no seu computador.</p>
      <div className="mt-8 overflow-hidden rounded-xl border border-[#b4bfc4] bg-background">
        {live
          ? <iframe ref={panel} className="block h-[860px] w-full" src="/demo/index.html" title="Painel do MCServer, em uma simulação" allow="clipboard-write" />
          : <img className="h-auto w-full" src="/assets/painel.png" width="1600" height="1000" alt="Painel de um servidor ligado, com uso de memória e processador, endereços para entrar e o console." />}
      </div>
    </section>
  );
}
