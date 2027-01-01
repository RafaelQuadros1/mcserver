import type { Log, ServerState, Usage } from "@app/api/servers";
import { emit } from "@tauri-apps/api/event";
import { type Server, startingLines, stoppingLines } from "./data";

const STARTING = 2600;
const STOPPING = 1600;
const MB = 1024 ** 2;

/** One pretend server process: its state, its console, and who comes and goes. */
export class Power {
  readonly state: ServerState;
  lines: string[] = [];
  private since = 0;
  private cpu = { at: 0, seconds: 0 };
  private timers: number[] = [];

  constructor(
    private readonly server: Server,
    private readonly hooks: { changed(): void; stopped(): boolean; left(name: string): void },
  ) {
    this.state = { id: server.instance.id, status: "stopped", players: [], backup: "none", bedrock: "unknown" };
  }

  get on() {
    return this.state.status === "running";
  }
  get active() {
    return this.state.status !== "stopped";
  }
  get log(): Log {
    return { id: this.state.id, first: 0, lines: [...this.lines] };
  }

  private later(milliseconds: number, action: () => void): void {
    this.timers.push(window.setTimeout(action, milliseconds));
  }

  private tell(change: Partial<ServerState>): void {
    Object.assign(this.state, change);
    void emit("server://state", structuredClone(this.state));
    this.hooks.changed();
  }

  write(line: string): void {
    this.lines.push(line);
    void emit("server://log", { id: this.state.id, first: this.lines.length - 1, lines: [line] } satisfies Log);
  }

  say(text: string, level = "INFO"): void {
    this.write(`[${new Date().toLocaleTimeString("pt-BR")} ${level}]: ${text}`);
  }

  start(): void {
    if (this.active) return;
    const { instance, settings, worlds } = this.server;
    this.lines = [];
    this.tell({ status: "starting", players: [], backup: "none", bedrock: "unknown" });
    const lines = startingLines(instance.minecraftVersion, settings.port, worlds.find((world) => world.active)?.name ?? "world");
    lines.forEach((line, index) => this.later(150 + index * 210, () => this.say(line)));
    this.later(STARTING, () => {
      this.since = Date.now();
      this.cpu = { at: this.since, seconds: 0 };
      this.say('Done (2.574s)! For help, type "help"');
      this.tell({ status: "running", bedrock: settings.bedrock && instance.internet ? "open" : "unknown" });
      const friends = this.server.people.filter((person) => !person.banned);
      friends.forEach((friend, index) => this.later(3000 + index * 6000, () => this.join(friend.name)));
    });
  }

  stop(then?: () => void): void {
    if (!this.on) return;
    this.timers.forEach(clearTimeout);
    this.timers = [];
    for (const name of this.state.players) this.hooks.left(name);
    this.tell({ status: "stopping", players: [] });
    stoppingLines.forEach((line, index) => this.later(index * 280, () => this.say(line)));
    this.later(STOPPING, () => {
      this.tell({ status: "stopped", backup: this.hooks.stopped() ? "done" : "none" });
      then?.();
    });
  }

  kill(): void {
    this.timers.forEach(clearTimeout);
    this.timers = [];
    if (this.active) this.tell({ status: "stopped", players: [] });
  }

  usage(): Usage | null {
    if (!this.active) return null;
    const now = Date.now();
    const up = this.since && this.state.status !== "starting" ? (now - this.since) / 1000 : 0;
    const load = (2 + this.state.players.length * 2 + Math.random() * 3) / 100;
    // Only counts from when it is on, where the count starts again.
    if (up) this.cpu = { at: now, seconds: this.cpu.seconds + ((now - this.cpu.at) / 1000) * load };
    const memory = Math.min(1540, 950 + up * 2.5 + this.state.players.length * 60) * MB;
    // As in Java, which only says it after the first cleaning.
    const inUse = up > 3 ? (610 + this.state.players.length * 45) * MB : null;
    return { memory, inUse, cpuSeconds: up ? this.cpu.seconds : 0, upSeconds: up };
  }

  join(name: string): void {
    const person = this.server.people.find((other) => other.name === name);
    if (!this.on || !person || person.banned || this.state.players.includes(name)) return;
    this.say(`${name} joined the game`);
    this.tell({ players: [...this.state.players, name] });
  }

  leave(name: string): void {
    if (!this.state.players.includes(name)) return;
    this.say(`${name} left the game`);
    this.hooks.left(name);
    this.tell({ players: this.state.players.filter((other) => other !== name) });
  }

  /** What the console answers. */
  run(text: string): void {
    const { people, settings } = this.server;
    const players = this.state.players;
    const [name = "", ...rest] = text.replace(/^minecraft:/, "").split(/\s+/);
    const said = rest.join(" ");
    const target = people.find((person) => person.name.toLowerCase() === rest[0]?.toLowerCase());
    this.write(`> ${text}`);

    const hours = new Map([["day", 1000], ["noon", 6000], ["night", 13000], ["midnight", 18000]]);
    const skies = new Map([["clear", "clear"], ["rain", "rain"], ["thunder", "rain & thunder"]]);
    const hour = name === "time" && rest[0] === "set" ? hours.get(rest[1] ?? "") : undefined;
    const sky = name === "weather" ? skies.get(rest[0] ?? "") : undefined;
    if (name === "list") return this.say(`There are ${players.length} of a max of ${settings.maxPlayers} players online: ${players.join(", ")}`);
    if (hour) return this.say(`Set the time to ${hour}`);
    if (sky) return this.say(`Set the weather to ${sky}`);
    if (name === "reload") return this.say("Reloading!");
    if (name === "stop") return this.stop();
    if (name === "say" && said) {
      this.say(`[Not Secure] [Server] ${said}`);
      const friend = players[0];
      if (friend) this.later(1600, () => this.state.players.includes(friend) && this.say(`<${friend}> oi!`));
      return;
    }
    if (name === "op" || name === "deop") {
      const operator = name === "op";
      if (!target) return this.say("That player does not exist", "ERROR");
      if (target.operator === operator) return this.say(`Nothing changed. The player ${operator ? "already is" : "is not"} an operator`, "ERROR");
      target.operator = operator;
      return this.say(operator ? `Made ${target.name} a server operator` : `Made ${target.name} no longer a server operator`);
    }
    if (name === "kick") {
      if (!target || !players.includes(target.name)) return this.say("No player was found", "ERROR");
      this.say(`Kicked ${target.name}: Kicked by an operator`);
      return this.leave(target.name);
    }
    if (name === "help") return this.say("Nesta simulação funcionam: list, say, time set day, weather rain, op, deop, kick e stop.");
    this.say("Unknown or incomplete command, see below for error", "ERROR");
    this.say(`${text}<--[HERE]`, "ERROR");
  }
}
