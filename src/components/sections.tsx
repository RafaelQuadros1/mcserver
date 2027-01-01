import type { ReactNode } from "react";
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
  const link = "min-h-12 items-center px-3 text-base font-semibold hover:underline";
  return (
    <header className="absolute inset-x-(--side) top-5 z-2 flex flex-wrap justify-between gap-3">
      <a className="wide flex min-h-12 items-center gap-2.5 rounded-md bg-background px-3.5 text-xl hover:underline" href="#inicio">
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
      <LandMap className="absolute inset-0 size-full" width={150} height={84} seed={29} />
      <div className="intro">
        <h1>Seu servidor de Minecraft diretamente do seu PC</h1>
        <p className="mt-[18px] max-w-[34em] text-[clamp(18px,1.5vw,20px)] text-muted-foreground">O MCServer cria o servidor, instala o Java certo e liga tudo com um botão. Você não mexe em prompt de comando nem edita arquivo para começar.</p>
        <p className="mt-7"><Download /></p>
      </div>
      <div className="switch flex items-center justify-between gap-4 rounded-md bg-background py-[18px] pr-[18px] pl-6 md:gap-7">
        <p className="flex flex-col md:min-w-[148px]">
          <strong className="wide text-[19px]">Seu servidor</strong>
          <span className="text-muted-foreground" role="status">{statusText[status]}</span>
        </p>
        <PowerButton className="min-w-[130px]" />
      </div>
    </section>
  );
}

export function Features() {
  return (
    <section className="section bg-card" id="recursos">
      <h2>O que dá para fazer</h2>
      <ul className="mt-10 grid grid-cols-[repeat(auto-fit,minmax(min(100%,290px),1fr))] gap-x-14 gap-y-11">
        {features.map(({ title, text, width, art }) => (
          <li key={title}>
            <svg viewBox={`0 0 ${width} 12`} width={width * 5} height="60" shapeRendering="crispEdges" aria-hidden="true">
              {Object.entries(art).map(([color, d]) => <path key={color} fill={color} d={d} />)}
            </svg>
            <h3 className="mt-[18px]">{title}</h3>
            <p className="mt-1.5 text-muted-foreground">{text}</p>
          </li>
        ))}
      </ul>
    </section>
  );
}

function Route({ title, stops }: { title: string; stops: [name: string, color: string][] }) {
  return (
    <>
      <h3>{title}</h3>
      <ol className="mt-3 mb-8 flex last:mb-0">
        {stops.map(([name, color]) => (
          <li key={name} className={`relative grid min-h-[72px] flex-[1_1_0] place-items-center p-2 text-center font-[650] ${color}`}>{name}</li>
        ))}
      </ol>
    </>
  );
}

export function Internet() {
  const friend: [string, string] = ["Seu amigo", "bg-[#2b4166]"];
  const home: [string, string] = ["Seu servidor", "bg-grass"];
  return (
    <section className="section grid items-center gap-x-18 gap-y-10 bg-night text-white min-[980px]:grid-cols-2" id="internet">
      <div>
        <h2>Amigos de fora da sua rede</h2>
        <p className="mt-4 max-w-[36em] text-[#d5deea]">O app usa o <a className="text-white underline underline-offset-3" href="https://playit.gg">playit.gg</a> para abrir o servidor para a internet sem mexer no roteador. É um serviço de outra empresa e precisa de uma conta lá. O app mostra o passo a passo.</p>
        <p className="mt-4 max-w-[36em] text-[#d5deea]">Quem está na mesma casa entra direto pelo endereço da sua rede, sem conta nenhuma.</p>
      </div>
      <div className="routes">
        <Route title="De outra casa" stops={[friend, ["playit.gg", "bg-sand text-foreground"], home]} />
        <Route title="Na mesma casa" stops={[friend, home]} />
      </div>
    </section>
  );
}

function Note({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div>
      <h3>{title}</h3>
      <p className="mt-1.5 text-muted-foreground">{children}</p>
    </div>
  );
}

export function Install() {
  return (
    <section className="section" id="instalar">
      <h2>Antes de instalar</h2>
      <div className="mt-8 grid grid-cols-[repeat(auto-fit,minmax(min(100%,290px),1fr))] gap-x-14 gap-y-8">
        <Note title="O Windows pode mostrar um aviso">O instalador ainda não tem assinatura digital, então o SmartScreen pode dizer que o Windows protegeu o computador. Baixe só por esta página ou pelas <a className="text-link" href={`${REPO}/releases`}>versões no GitHub</a>.</Note>
        <Note title="Atualizações">O app avisa quando sai uma versão nova e só instala quando você clica. Se houver servidor ligado, ele salva o mundo antes.</Note>
        <Note title="Para tirar do PC">Desinstale em Configurações do Windows, em Aplicativos. Os mundos e backups ficam no computador, a não ser que você marque a opção de apagar.</Note>
      </div>
    </section>
  );
}

export function Talk() {
  return (
    <section className="flex flex-wrap items-center justify-between gap-x-12 gap-y-2 bg-secondary px-(--side) py-[clamp(36px,4vw,56px)]">
      <div>
        <h2 className="text-[clamp(23px,2.4vw,29px)]">Achou um problema ou tem uma ideia?</h2>
        <p className="mt-2">As mudanças do app saem do que é contado aqui. Precisa de uma conta no GitHub.</p>
      </div>
      <p className="mt-3 flex flex-wrap gap-x-5 gap-y-3.5">
        <Button asChild size="lg" variant="outline"><a href={`${REPO}/issues/new?template=problema.yml`}>Contar um problema</a></Button>
        <Button asChild size="lg" variant="outline"><a href={`${REPO}/issues/new?template=ideia.yml`}>Sugerir uma ideia</a></Button>
      </p>
    </section>
  );
}

export function Ending() {
  return (
    <section className="hero end">
      <LandMap className="absolute inset-0 size-full" width={150} height={44} seed={12} />
      <div className="intro">
        <h2>Crie o seu primeiro servidor</h2>
        <p className="mt-7"><Download /></p>
      </div>
    </section>
  );
}

export function Footer() {
  return (
    <footer className="px-(--side) pt-7 pb-9">
      <p className="max-w-[44em] text-[15px] text-muted-foreground">O MCServer não é um produto oficial do Minecraft. Não é aprovado pela Mojang ou pela Microsoft, nem associado a elas.</p>
    </footer>
  );
}
