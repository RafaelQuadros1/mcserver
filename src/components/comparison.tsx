import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";

// Checked on 2026-12-31 in each project's own releases and documentation.
// github.com/macarooni-man/auto-mcs, mcserversoft.github.io/documentation, docs.craftycontrol.com
// Sizes: the Windows file of each latest release, in MB of 1,048,576 bytes.
const sizes = [
  { name: "MCServer 0.3.1", megabytes: 2.6, ours: true },
  { name: "auto-mcs 2.4.1", megabytes: 49.0 },
  { name: "Crafty Controller 4.11.2", megabytes: 59.2 },
];
const largest = Math.max(...sizes.map((size) => size.megabytes));

const apps = ["MCServer", "auto-mcs", "MC Server Soft", "Crafty Controller"];
const rows: [string, ...string[]][] = [
  ["Java", "O app instala", "O app instala", "Você instala", "Você instala"],
  ["Amigos de fora, sem mexer no roteador", "playit.gg, com passo a passo no app", "playit.gg integrado", "playit.gg, configurado por fora", "Com um programa por fora"],
  ["Bedrock no mesmo mundo", "O app configura, em servidores Paper", "O app configura", "Com um plugin que você instala", "Com um plugin que você instala"],
  ["Onde você usa", "Janela do app", "Janela do app", "Janela do app", "Página no navegador"],
  ["Controlar de outro aparelho", "Não", "Sim", "Sim, por um painel web", "Sim, pelo navegador"],
  ["Sistemas", "Windows", "Windows, macOS e Linux", "Windows", "Windows, macOS e Linux"],
];

export function Comparison() {
  return (
    <section className="section" id="comparar">
      <h2>Comparado com outros apps</h2>
      <p className="lead">Três apps gratuitos que também criam servidores de Minecraft no seu computador, e o que muda em cada um.</p>

      <h3 className="mt-10" id="tamanho">Tamanho do download para Windows</h3>
      <ul className="mt-4 grid max-w-[860px] gap-3" aria-labelledby="tamanho">
        {sizes.map(({ name, megabytes, ours }) => (
          <li key={name} className="grid items-center gap-x-5 gap-y-1 sm:grid-cols-[210px_minmax(0,1fr)]">
            <span className={ours ? "font-[650]" : ""}>{name}</span>
            <span className="flex items-center gap-3 border-l border-input">
              <span className={`h-5 rounded-r-[4px] ${ours ? "bg-primary" : "bg-[#9aa7ae]"}`} style={{ width: `calc((100% - 90px) * ${megabytes / largest})` }} />
              <span className="font-[650] whitespace-nowrap">{megabytes.toLocaleString("pt-BR", { minimumFractionDigits: 1 })} MB</span>
            </span>
          </li>
        ))}
      </ul>

      <h3 className="mt-12" id="diferencas">O que muda</h3>
      <div className="mt-4 border bg-card">
        <Table className="min-w-[860px] text-base" aria-labelledby="diferencas">
          <TableHeader>
            <TableRow className="hover:bg-transparent">
              <TableCell />
              {apps.map((app, index) => (
                <TableHead key={app} scope="col" className={`h-14 px-4 text-[17px] font-[750] ${index === 0 ? "bg-accent text-accent-foreground" : ""}`}>{app}</TableHead>
              ))}
            </TableRow>
          </TableHeader>
          <TableBody>
            {rows.map(([topic, ...answers]) => (
              <TableRow key={topic} className="hover:bg-transparent">
                <TableHead scope="row" className="h-auto w-[200px] px-4 py-4 font-[650] whitespace-normal">{topic}</TableHead>
                {answers.map((answer, index) => (
                  <TableCell key={apps[index]} className={`px-4 py-4 whitespace-normal ${index === 0 ? "bg-accent font-[650]" : "text-muted-foreground"}`}>{answer}</TableCell>
                ))}
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </section>
  );
}
