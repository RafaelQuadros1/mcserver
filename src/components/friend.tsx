import type { ReactNode } from "react";
import android from "@/android.json";
import app from "@/app.json";
import { Coast } from "@/components/coast";
import { Crossing } from "@/components/crossing";
import { Button } from "@/components/ui/button";
import { FRIEND } from "@/lib/links";

const steps = [
  ["O dono cria um convite", "No Painel do MCServer. É um código, para mandar por mensagem."],
  ["Você cola no MC Friend", "Sem conta e sem mexer no roteador."],
  ["Entre pelo Minecraft", "O app mostra o endereço para usar no jogo."],
];

const size = (megabytes: number) => `${megabytes.toLocaleString("pt-BR")} MB`;

/** One path for each color, in a grid of 12 tiles. */
const art: Record<string, Record<string, string>> = {
  windows: {
    "#23282e": "M0 1h12v8h-12zM5 9h2v1h-2zM3 10h6v1h-6z",
    "#3f86b5": "M1 2h10v4h-10z",
    "#6fa04a": "M1 6h10v2h-10zM3 5h3v1h-3z",
    "#eef2f4": "M7 3h3v1h-3z",
  },
  linux: {
    "#23282e": "M0 1h12v10h-12z",
    "#46535b": "M0 1h12v2h-12z",
    "#6fa04a": "M2 4h1v1h-1zM3 5h1v1h-1zM4 6h1v1h-1zM3 7h1v1h-1zM2 8h1v1h-1zM6 8h4v1h-4z",
  },
  android: {
    "#23282e": "M3 0h6v12h-6z",
    "#3f86b5": "M4 1h4v4h-4z",
    "#6fa04a": "M4 5h4v4h-4zM5 4h2v1h-2z",
    "#8c9299": "M5 10h2v1h-2z",
  },
};

function System({ name, icon, children, action }: { name: string; icon: string; children?: ReactNode; action: ReactNode }) {
  return (
    <li className="trail grid grid-cols-[48px_minmax(0,1fr)] items-center gap-x-5 gap-y-4 py-6 sm:grid-cols-[48px_minmax(0,1fr)_auto]">
      <svg className="sprite" viewBox="0 0 12 12" width="48" height="48" shapeRendering="crispEdges" aria-hidden="true">
        {Object.entries(art[icon]!).map(([color, d]) => <path key={color} fill={color} d={d} />)}
      </svg>
      <div>
        <h5 className="text-[20px] font-[650]">{name}</h5>
        {children && <p className="text-base text-muted-foreground">{children}</p>}
      </div>
      <p className="max-sm:col-span-2">{action}</p>
    </li>
  );
}

const Get = ({ url, system }: { url: string; system: string }) => (
  <Button asChild size="lg" className="w-full"><a href={url} aria-label={`Baixar o MC Friend para ${system}`}>Baixar</a></Button>
);

/** One of the two ways in. The owner chooses, and can use both. */
const Way = ({ title, children }: { title: string; children: ReactNode }) => (
  <div className="mx-auto mt-[clamp(56px,7vw,96px)] max-w-[40em] text-center" data-reveal="left">
    <h3 className="wide text-[clamp(26px,3vw,38px)]">{title}</h3>
    <p className="mt-3 text-[19px]">{children}</p>
  </div>
);

/** The two ways for friends to come in, and where to get MC Friend. */
export function Friend() {
  return (
    <section className="sea section relative bg-(--t1) text-white" id="mc-friend">
      <Coast className="text-(--t1)" seed={17} grain={8} />
      <h2 className="mx-auto max-w-[14em] text-center" data-reveal="left">Quer jogar com seus amigos?</h2>
      <Way title="Com um convite">Seu amigo instala o MC Friend e entra direto no seu servidor. Ele joga no Java pelo computador ou, em servidores Paper, no Bedrock pelo Android.</Way>
      <Crossing through="invite" />
      <div className="dock mx-auto grid max-w-[1160px] gap-x-16 gap-y-10 text-foreground lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)]" data-reveal="left">
        <div>
          <h4 className="wide flex flex-wrap items-center gap-x-4 gap-y-2 text-[clamp(30px,3.6vw,46px)]">
            <img src="/assets/friend.svg" alt="" width="56" height="56" />MC Friend
            <span className="bg-accent px-3 py-1 font-sans text-base font-[650] text-accent-foreground">Experimental</span>
          </h4>
          <p className="mt-4 text-muted-foreground">Ainda estamos testando a conexão. Ela pode ficar lenta ou cair, principalmente nos dados móveis.</p>
          <ol className="mt-7 grid gap-5">
            {steps.map(([title, text], index) => (
              <li key={title} className="grid grid-cols-[36px_minmax(0,1fr)] gap-x-4">
                <span className="wide grid size-9 place-items-center bg-grass text-white" aria-hidden="true">{index + 1}</span>
                <div>
                  <strong className="text-[19px] font-[650]">{title}</strong>
                  <p className="text-muted-foreground">{text}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
        <ul className="self-center">
          <System name="Windows 10/11" icon="windows" action={<Get url={FRIEND.windows} system="Windows" />}>Instalador, {size(app.friend.windows)}</System>
          <System name="Linux" icon="linux" action={<Get url={FRIEND.linux} system="Linux" />}>AppImage de 64 bits, {size(app.friend.linux)}. Antes de abrir, permita que o arquivo seja executado.</System>
          <System name="Android" icon="android" action={<Get url={FRIEND.android} system="Android" />}>APK de 64 bits, {size(android.megabytes)}, para o Minecraft Bedrock.</System>
        </ul>
      </div>
      <Way title="Pelo túnel do playit.gg">Seu amigo não instala nada: entra por um endereço, no Java ou, em servidores Paper, no Bedrock. O MCServer configura, e você só precisa de uma conta gratuita no playit.gg.</Way>
      <Crossing through="playit" />
    </section>
  );
}
