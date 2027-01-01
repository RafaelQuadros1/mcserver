import app from "@/app.json";
import { Coast } from "@/components/coast";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";

// Checked on 2026-12-31 in each project's own releases and documentation.
// github.com/macarooni-man/auto-mcs, mcserversoft.github.io/documentation, docs.craftycontrol.com
// Sizes: the Windows file of each latest release, in MB of 1,048,576 bytes.
const sizes = [
  { name: `MCServer ${app.version}`, megabytes: app.megabytes, ours: true },
  { name: "auto-mcs 2.4.1", megabytes: 49.0 },
  { name: "Crafty Controller 4.11.2", megabytes: 59.2 },
];
const largest = Math.max(...sizes.map((size) => size.megabytes));
// How many times smaller ours is than each of the others, always rounded down.
const times = sizes.filter((size) => !size.ours).map((size) => Math.floor(size.megabytes / sizes[0]!.megabytes));

const apps = ["MCServer", "auto-mcs", "MC Server Soft", "Crafty Controller"];
// Where the app leads or keeps up, in the order that matters, and then where others do more.
const wins: [string, ...string[]][] = [
  ["Java", "O app instala", "O app instala", "Você instala", "Você instala"],
  ["Bedrock no mesmo mundo", "O app configura, em servidores Paper", "O app configura", "Com um plugin que você instala", "Com um plugin que você instala"],
  ["Onde você usa", "Janela do app", "Janela do app", "Janela do app", "Página no navegador"],
  ["Amigos de fora, sem mexer no roteador", "Pelo playit.gg, ou com um convite (experimental)", "playit.gg integrado", "playit.gg, configurado por fora", "Com um programa por fora"],
];
const others: [string, ...string[]][] = [
  ["Controlar de outro aparelho", "Não", "Sim", "Sim, por um painel web", "Sim, pelo navegador"],
  ["Sistemas", "Windows", "Windows, macOS e Linux", "Windows", "Windows, macOS e Linux"],
];

function Rows({ rows, quiet = false }: { rows: [string, ...string[]][]; quiet?: boolean }) {
  return rows.map(([topic, ...answers]) => (
    <TableRow key={topic} className="hover:bg-transparent">
      <TableHead scope="row" className={`h-auto w-[110px] px-3 whitespace-normal sm:w-[220px] sm:px-4 ${quiet ? "py-2.5 text-[15px] font-normal text-muted-foreground" : "py-5 font-[650]"}`}>{topic}</TableHead>
      {answers.map((answer, index) => (
        <TableCell
          key={apps[index]}
          className={`px-3 whitespace-normal sm:px-4 ${quiet ? "py-2.5 text-[15px] text-muted-foreground" : "py-5"} ${index ? "text-muted-foreground" : quiet ? "ours bg-accent text-foreground" : "ours bg-grass text-[19px] leading-snug font-[750] text-white"}`}
        >
          {answer}
        </TableCell>
      ))}
    </TableRow>
  ));
}

export function Comparison() {
  return (
    <section className="section relative" id="comparar">
      <Coast className="text-background" seed={19} grain={9} />
      <h2 className="max-w-[14em] text-[clamp(34px,6.4vw,92px)]" data-reveal="left">
        Download <span className="whitespace-nowrap text-grass">{Math.min(...times)} a {Math.max(...times)} vezes</span> menor
      </h2>
      <p className="lead" data-reveal="left">É o MCServer perto do auto-mcs e do Crafty Controller, no Windows.</p>

      {/* One block for each megabyte. */}
      <ul className="mt-12 grid gap-7" aria-label="Tamanho do download para Windows">
        {sizes.map(({ name, megabytes, ours }) => (
          <li key={name} className="grid items-end gap-x-8 gap-y-2 sm:grid-cols-[clamp(220px,26vw,380px)_minmax(0,1fr)]" data-reveal="left">
            <span className="flex flex-col">
              <strong className={`wide whitespace-nowrap ${ours ? "text-[clamp(52px,6.2vw,90px)] leading-none text-grass" : "text-[clamp(26px,2.8vw,36px)] text-muted-foreground"}`}>{megabytes.toLocaleString("pt-BR", { minimumFractionDigits: 1 })} MB</strong>
              <span className={ours ? "text-[19px] font-[750]" : "text-muted-foreground"}>{name}</span>
            </span>
            <span className={`blocks ${ours ? "mb-2 h-16 bg-grass" : "mb-1.5 h-7 bg-[#9aa7ae]"}`} style={{ width: `${(100 * megabytes) / largest}%`, maskSize: `${100 / megabytes}% 100%` }} aria-hidden="true" />
          </li>
        ))}
      </ul>

      <h3 className="mt-20 text-[clamp(26px,3vw,38px)]" id="diferencas" data-reveal="left">O que o app faz por você</h3>
      <div className="raised mt-8 border bg-card" data-reveal="right">
        <Table className="versus min-w-[820px] text-base" aria-labelledby="diferencas">
          <TableHeader>
            <TableRow className="hover:bg-transparent">
              <TableCell />
              {apps.map((app, index) => (
                <TableHead key={app} scope="col" className={`px-3 sm:px-4 ${index ? "h-16 text-[16px] font-[650] text-muted-foreground" : "ours wide h-20 bg-grass text-[clamp(21px,2.2vw,28px)] text-white"}`}>{app}</TableHead>
              ))}
            </TableRow>
          </TableHeader>
          <TableBody>
            <Rows rows={wins} />
            <Rows rows={others} quiet />
          </TableBody>
        </Table>
      </div>
    </section>
  );
}
