import { Clouds } from "@/components/clouds";
import { Comparison } from "@/components/comparison";
import { Demo } from "@/components/demo";
import { Friend } from "@/components/friend";
import { Ending, Features, Footer, Header, Hero, Install, Talk } from "@/components/sections";
import { ServerProvider } from "@/components/server";
import { useReveal } from "@/hooks/use-reveal";

export function App() {
  useReveal();
  return (
    <ServerProvider>
      <Clouds />
      <a className="absolute top-3 left-3 z-3 -translate-y-[200%] rounded-md bg-card px-[18px] py-3 font-[650] transition-[translate] focus:translate-y-0" href="#conteudo">Pular para o conteúdo</a>
      <Header />
      <main id="conteudo" tabIndex={-1} className="outline-none focus-visible:shadow-none">
        <Hero />
        <Demo />
        <Friend />
        <Features />
        <Comparison />
        <Install />
        <Talk />
        <Ending />
      </main>
      <Footer />
    </ServerProvider>
  );
}
