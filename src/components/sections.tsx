import type { ReactNode } from "react";
import { Coast } from "@/components/coast";
import { Crossing } from "@/components/crossing";
import { features } from "@/components/features-data";
import { LandMap } from "@/components/land-map";
import { PowerButton, statusText, useServer } from "@/components/server";
import { Button } from "@/components/ui/button";
import { DOWNLOAD, REPO } from "@/lib/links";

const pages = [
  ["Painel", "#painel"],
  ["Recursos", "#recursos"],
  ["Comparar", "#comparar"],
  ["Internet", "#internet"],
  ["Antes de instalar", "#instalar"],
];

export function Header() {
  const link = "lift min-h-12 items-center px-3 text-base font-semibold hover:underline";
  return (
    <header className="absolute inset-x-(--side) top-5 z-2 flex flex-wrap justify-between gap-3">
      <a className="lift wide flex min-h-12 items-center gap-2.5 rounded-md bg-background px-3.5 text-xl hover:underline" href="#inicio">
        <img src="/assets/icon.svg" alt="" width="32" height="32" />MCServer
      </a>
      <nav className="flex items-center rounded-md bg-background px-1.5" aria-label="Nesta página">
        {pages.map(([name, url]) => (
          <a key={url} className={`hidden min-[880px]:flex ${link}`} href={url}>{name}</a>
        ))}
        <a className={`flex ${link}`} href={REPO}>GitHub</a>
      </nav>
    </header>
  );
}

const Download = () => (
  <Button asChild size="xl"><a href={DOWNLOAD}>Baixar para Windows 10/11</a></Button>
);

export function Hero() {
  const { status } = useServer();
  return (
    <section className="hero" id="inicio">
      {/* The day starts where the switch is and spreads over the land. */}
      <LandMap className="absolute inset-0 size-full" width={150} height={90} seed={29} origin={[0.74, 0.4]} />
      <div className="switch">
        <p className="flex flex-col gap-1">
          <strong className="wide text-[19px] whitespace-nowrap sm:text-[22px]">Seu servidor</strong>
          <span className="flex items-center gap-2.5 font-mono text-[17px] text-muted-foreground">
            <span className="led" data-status={status} aria-hidden="true" />
            <span role="status">{statusText[status]}</span>
          </span>
        </p>
        <PowerButton className="h-20 min-w-[clamp(112px,16vw,220px)] text-2xl" />
      </div>
      <div className="ground">
        <Coast className="text-background" seed={3} grain={6} />
        <div className="intro">
          <h1>Seu servidor de Minecraft diretamente do seu PC</h1>
          <div className="mt-7 flex flex-wrap items-center justify-between gap-x-12 gap-y-6">
            <p className="max-w-[34em] text-[clamp(18px,1.5vw,21px)] text-muted-foreground">O app cria o servidor, instala o Java certo e liga com um botão. Você começa sem prompt de comando nem edição de arquivo.</p>
            <p><Download /></p>
          </div>
        </div>
      </div>
    </section>
  );
}

export function Features() {
  return (
    <section className="section relative grid gap-x-16 gap-y-8 bg-card lg:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]" id="recursos">
      <Coast className="text-card" seed={11} grain={3} reverse />
      <div className="self-start lg:sticky lg:top-10">
        <h2 data-reveal="left">O que dá para fazer</h2>
      </div>
      <ul>
        {features.map(({ title, text, width, art }) => {
          // The single-block pictures are drawn bigger than the wide one.
          const tile = width > 12 ? 5 : 7;
          return (
          <li key={title} className="trail grid items-center gap-x-8 gap-y-4 py-8 sm:grid-cols-[230px_minmax(0,1fr)]" data-reveal="right">
            <svg className="sprite" viewBox={`0 0 ${width} 12`} width={width * tile} height={12 * tile} shapeRendering="crispEdges" aria-hidden="true">
              {Object.entries(art).map(([color, d]) => <path key={color} fill={color} d={d} />)}
            </svg>
            <div>
              <h3>{title}</h3>
              <p className="mt-1.5 text-muted-foreground">{text}</p>
            </div>
          </li>
          );
        })}
      </ul>
    </section>
  );
}

export function Internet() {
  return (
    <section className="sea section relative bg-(--t1) text-white" id="internet">
      <Coast className="text-(--t1)" seed={17} grain={8} />
      <h2 className="mx-auto max-w-[14em] text-center" data-reveal="left">Quer jogar com seus amigos?</h2>
      <Crossing />
    </section>
  );
}

function Note({ title, children }: { title: string; children: ReactNode }) {
  return (
    <>
      <h3>{title}</h3>
      <p className="mt-2 text-muted-foreground">{children}</p>
    </>
  );
}

export function Install() {
  return (
    <section className="section relative" id="instalar">
      <Coast className="text-background" seed={29} grain={2.5} reverse />
      <h2 data-reveal="left">Antes de instalar</h2>
      <div className="mt-10 grid gap-x-16 gap-y-8 lg:grid-cols-[minmax(0,6fr)_minmax(0,5fr)]">
        {/* The one to read before downloading. */}
        <div className="warning self-start p-[clamp(24px,3.5vw,48px)] text-[19px]" data-reveal="left">
          <Note title="O Windows pode mostrar um aviso">O instalador ainda não tem assinatura digital, então o SmartScreen pode dizer que o Windows protegeu o computador. Baixe só por esta página ou pelas <a className="text-link" href={`${REPO}/releases`}>versões no GitHub</a>.</Note>
        </div>
        <div>
          <div className="pb-7" data-reveal="right">
            <Note title="Atualizações">O app avisa quando sai uma versão nova e só instala quando você clica. Se houver servidor ligado, ele salva o mundo antes.</Note>
          </div>
          <div className="trail pt-7" data-reveal="right">
            <Note title="Para tirar do PC">Desinstale em Configurações do Windows, em Aplicativos. Os mundos e backups ficam no computador, a não ser que você marque a opção de apagar.</Note>
          </div>
        </div>
      </div>
    </section>
  );
}

export function Talk() {
  return (
    <section className="relative flex flex-wrap items-center justify-between gap-x-12 gap-y-4 bg-secondary px-(--side) py-[clamp(36px,4vw,56px)]">
      <Coast className="text-secondary" seed={37} grain={4} />
      <div data-reveal="left">
        <h2 className="text-[clamp(23px,2.4vw,30px)]">Achou um problema ou tem uma ideia?</h2>
        <p className="mt-2">As mudanças do app saem do que é contado aqui. Precisa de uma conta no GitHub.</p>
      </div>
      <p className="flex flex-wrap gap-x-5 gap-y-3.5" data-reveal="right">
        <Button asChild size="lg" variant="outline"><a href={`${REPO}/issues/new?template=problema.yml`}>Contar um problema</a></Button>
        <Button asChild size="lg" variant="outline"><a href={`${REPO}/issues/new?template=ideia.yml`}>Sugerir uma ideia</a></Button>
      </p>
    </section>
  );
}

export function Ending() {
  return (
    <section className="relative grid min-h-[clamp(460px,72vh,640px)] place-items-center bg-night px-(--gap) py-24">
      <LandMap className="absolute inset-0 size-full" width={150} height={70} seed={12} origin={[0.5, 0.5]} />
      {/* The last edge hangs down over the map, where the page ends. */}
      <Coast className="hang text-secondary" seed={43} grain={7} reverse />
      <div className="plate" data-reveal="left">
        <h2 className="text-[clamp(32px,5vw,68px)]">Crie o seu primeiro servidor</h2>
        <p className="mt-8"><Download /></p>
      </div>
    </section>
  );
}

/** Asked for by the usage guidelines of Minecraft. */
export function Footer() {
  return (
    <footer className="px-(--gap) py-3 text-center text-[13px] text-muted-foreground">
      Não é um produto oficial do Minecraft. Não é aprovado pela Mojang ou pela Microsoft, nem associado a elas.
    </footer>
  );
}
