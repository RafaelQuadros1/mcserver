import type { Backup } from "@app/api/backups";
import type { AppError } from "@app/api/errors";
import type { Entry, Uploaded } from "@app/api/files";
import type { Friends } from "@app/api/friends";
import type { Instance, Progress } from "@app/api/instances";
import type { JobSituation } from "@app/api/jobs";
import type { Care, PlayerBackup } from "@app/api/players";
import type { Status } from "@app/api/servers";
import type { Settings } from "@app/api/settings";
import type { PublicAddress, TunnelState } from "@app/api/tunnel";
import { emit } from "@tauri-apps/api/event";
import { mockIPC, mockWindows } from "@tauri-apps/api/mocks";
import { type File, firstServer, newServer, type Person, type Server, versions } from "./data";
import { Power } from "./power";

const MB = 1024 ** 2;
const MINUTE = 60_000;
const MAX_KEPT = 10;

export interface Backend {
  status(): Status;
  start(): void;
  stop(): void;
  onChange(callback: () => void): void;
}

const wait = (milliseconds: number) => new Promise<void>((resolve) => setTimeout(resolve, milliseconds));
const fail = (error: AppError): never => {
  throw error;
};
let lastId = 100;
const newId = () => `demo-${++lastId}`;

/** Answers every command of the app, keeping everything in memory. */
export function startBackend(): Backend {
  const servers = new Map<string, { server: Server; power: Power; ranAt: number | null }>();
  const listeners: (() => void)[] = [];
  let tunnel: Pick<TunnelState, "linked" | "claimUrl"> = { linked: false, claimUrl: null };
  let linking: { stop: (error: AppError) => void } | null = null;

  function add(server: Server): void {
    const power = new Power(server, {
      changed() {
        const entry = servers.get(server.instance.id);
        if (entry) entry.ranAt = power.on ? (entry.ranAt ?? Date.now()) : null;
        listeners.forEach((listener) => listener());
      },
      stopped() {
        for (const world of server.worlds) if (world.active) Object.assign(world, { savedAt: Date.now(), seed: world.seed || "7205143385610927316" });
        if (server.jobs.onStop) addBackup(server, "stop");
        return server.jobs.onStop;
      },
      left(name) {
        const person = server.people.find((other) => other.name === name);
        if (person) backUpPlayer(person, "auto");
      },
    });
    servers.set(server.instance.id, { server, power, ranAt: null });
  }
  const first = firstServer();
  add(first);
  const main = servers.get(first.instance.id)!.power;

  const find = (id: string) => servers.get(id) ?? fail({ kind: "notFound" });
  const personOf = (id: string, key: string): Person => {
    const person = find(id).server.people.find(({ uuid, name }) => uuid === key || name === key);
    return person ?? fail({ kind: "playerNotFound" });
  };
  const mustBeOff = (id: string) => {
    if (find(id).power.active) fail({ kind: "serverOn" });
  };

  function addBackup(server: Server, reason: Backup["reason"]): Backup {
    const world = server.worlds.find(({ active }) => active)?.name ?? "world";
    const backup: Backup = { id: newId(), createdAt: Date.now(), reason, size: 148.6 * MB, world };
    const automatic = server.backups.filter((other) => other.reason !== "manual");
    const extra = reason === "manual" ? [] : automatic.slice(MAX_KEPT - 1);
    server.backups = [backup, ...server.backups.filter((other) => !extra.includes(other))];
    return backup;
  }

  function backUpPlayer(person: Person, reason: PlayerBackup["reason"]): void {
    if (!person.data) return;
    person.data.savedAt = Date.now();
    person.backups.unshift({ id: newId(), createdAt: Date.now(), reason, data: structuredClone({ ...person.data, playSeconds: null, deaths: null }) });
  }

  // Files

  function properties({ settings, worlds }: Server): string {
    return [
      "#Minecraft server properties",
      `difficulty=${settings.difficulty}`,
      `gamemode=${settings.mode}`,
      `level-name=${worlds.find((world) => world.active)?.name ?? "world"}`,
      `max-players=${settings.maxPlayers}`,
      `motd=${settings.motd}`,
      `online-mode=${settings.onlineMode}`,
      `server-port=${settings.port}`,
      `simulation-distance=${settings.simulationDistance}`,
      `view-distance=${settings.viewDistance}`,
      "white-list=false",
      "",
    ].join("\n");
  }
  const split = (path: string): [folder: string, name: string] => {
    const at = path.lastIndexOf("/");
    return at < 0 ? ["", path] : [path.slice(0, at), path.slice(at + 1)];
  };
  function fileAt(server: Server, path: string): File {
    const [folder, name] = split(path);
    return server.folders.get(folder)?.find((file) => file.name === name) ?? fail({ kind: "notFound" });
  }
  function put(server: Server, folder: string, files: File[], replace: boolean): void {
    const here = server.folders.get(folder) ?? fail({ kind: "notFound" });
    const taken = files.map(({ name }) => name).filter((name) => here.some((file) => file.name === name));
    if (taken.length > 0 && !replace) fail({ kind: "exists", detail: taken });
    server.folders.set(folder, [...here.filter((file) => !taken.includes(file.name)), ...files]);
  }
  function listFolder(id: string, folder: string): Entry[] {
    const { server, power } = find(id);
    const files = server.folders.get(folder) ?? fail({ kind: "notFound" });
    const inside = [...server.folders.keys()].filter((path) => path !== "" && split(path)[0] === folder).map((path) => split(path)[1]);
    const modified = Math.max(...[...server.folders.values()].flat().map((file) => file.modified));
    const byName = (a: { name: string }, b: { name: string }) => a.name.localeCompare(b.name);
    return [
      ...inside.map((name) => ({ name, folder: true, size: 0, modified, enabled: true, locked: power.active && (folder === "" ? name !== "plugins" && name !== "mods" : false) })).sort(byName),
      ...files.map(({ name, size, modified, enabled }) => ({ name, folder: false, size, modified, enabled, locked: power.active && /\.(jar|dat|mca|log)$/.test(name) })).sort(byName),
    ];
  }

  // Internet

  function addresses(): PublicAddress[] {
    return [...servers.values()].flatMap(({ server: { instance, settings } }) => {
      if (!tunnel.linked || !instance.internet) return [];
      const java: PublicAddress = { server: instance.id, edition: "java", address: "exemplo.joinmc.link", port: null, localPort: settings.port };
      const bedrock: PublicAddress = { server: instance.id, edition: "bedrock", address: "exemplo-bedrock.playit.gg", port: 19132, localPort: settings.bedrockPort };
      return settings.bedrock ? [java, bedrock] : [java];
    });
  }
  const tunnelState = (): TunnelState => ({
    ...tunnel,
    installed: false,
    phase: tunnel.linked && addresses().length > 0 ? "running" : "off",
    problem: null,
    addresses: addresses(),
    byHand: false,
    spare: [],
  });
  function changeTunnel(change: Partial<typeof tunnel>): void {
    tunnel = { ...tunnel, ...change };
    void emit("tunnel://state", tunnelState());
  }

  // Friends, by invite. By id of the server.

  const invites = new Map<string, { code: string; removed: Set<string> }>();
  const newCode = () => `AX${Array.from({ length: 85 }, () => "ABCDEFGHJKMNPQRSTUVWXYZabcdefghijkmnpqrstuvwxyz23456789"[Math.floor(Math.random() * 55)]).join("")}`;
  /** Who is playing came in by the invite, so there is someone to see. */
  function friendsOf(id: string): Friends {
    const { server, power } = find(id);
    const invite = invites.get(id);
    if (!invite) return { invite: null, reachable: false, friends: [] };
    const known = server.people.filter(({ name, bedrock, banned }) => !bedrock && !banned && !invite.removed.has(name)).slice(0, 2);
    return {
      invite: invite.code,
      reachable: power.on,
      friends: known.map(({ name }, index) => {
        const connected = power.state.players.includes(name);
        return { device: name, computer: `PC-${index + 1}`, player: name, connected, direct: connected || null, ping: connected ? 24 + index * 9 : null };
      }),
    };
  }

  // Installing

  async function install(kind: Instance["kind"], onProgress: { onmessage(progress: Progress): void }): Promise<void> {
    const total = 50 * MB;
    for (let part = 0; part <= 10; part++) {
      onProgress.onmessage({ step: "download", file: `${kind}.jar`, received: (total * part) / 10, total });
      await wait(160);
    }
    if (kind === "forge" || kind === "neoforge") {
      onProgress.onmessage({ step: "runInstaller" });
      await wait(1200);
    }
  }
  const javaOf = (version: string) => {
    const [, minor = 0, patch = 0] = version.split(".").map(Number);
    return minor > 20 || (minor === 20 && patch >= 5) ? 21 : minor >= 17 ? 17 : 8;
  };
  function freePort(from: number): number {
    const taken = new Set([...servers.values()].map(({ server }) => server.settings.port));
    while (taken.has(from)) from++;
    return from;
  }

  const situation = (every: number | null, last: number | undefined, ranAt: number | null): JobSituation => ({
    last: last === undefined ? null : { at: last, done: true },
    next: every !== null && ranAt !== null ? ranAt + every * MINUTE : null,
  });

  // The arguments are the ones that each function in src/api of the app sends.
  const commands: Record<string, (args: any) => unknown> = {
    "plugin:app|version": () => APP_VERSION,
    "plugin:window|set_theme": () => null,

    request_quit() {
      const on = [...servers.values()].filter(({ power }) => power.active).map(({ server }) => server.instance.id);
      if (on.length === 0) return location.reload();
      void emit("app://quit-requested", { servers: on, creating: false });
    },
    async quit_now() {
      for (const { power } of servers.values()) power.stop();
      await wait(1800);
      location.reload();
    },
    quit_without_saving: () => location.reload(),
    lan_address: () => "***.***.*.**",
    total_memory_mb: () => 16 * 1024,
    report_error: () => null,
    error_reports: () => null,
    set_error_reports: () => null,
    send_error_reports: () => null,
    usage_stats: () => "unavailable",
    set_usage_stats: () => null,
    check_update: () => null,

    list_instances: () => ({ instances: [...servers.values()].map(({ server }) => server.instance), unreadable: [] }),
    async create_instance({ input, rules, bedrock, onProgress }) {
      await install(input.kind, onProgress);
      const instance: Instance = { ...input, id: newId(), build: { id: "1", beta: false }, java: javaOf(input.minecraftVersion), launchArgs: [], internet: false };
      add(newServer(instance, { ...rules, bedrock }));
      return { instance, bedrockError: null };
    },
    async change_kind({ id, kind, onProgress }) {
      mustBeOff(id);
      await install(kind, onProgress);
      const { server } = find(id);
      addBackup(server, "kind");
      server.instance = { ...server.instance, kind };
      server.folders.set(kind === "paper" ? "plugins" : "mods", []);
      return server.instance;
    },
    async delete_instance({ id }) {
      mustBeOff(id);
      await wait(700);
      servers.delete(id);
    },
    server_icon: ({ id }) => find(id).server.icon,
    set_server_icon: ({ id, png }) => void (find(id).server.icon = png),
    open_eula: () => void window.open("https://www.minecraft.net/eula", "_blank", "noopener"),

    list_versions: ({ kind }: { kind: Instance["kind"] }) => versions[kind],
    async preview_install({ kind, version }) {
      await wait(250);
      const java = javaOf(version);
      const files = kind === "fabric" ? ["fabric-server-launch.jar", "mods/fabric-api.jar"] : ["server.jar"];
      return { build: { id: "1", beta: false }, files, java, javaInstalled: java === 21 };
    },

    server_states: () => [...servers.values()].map(({ power }) => structuredClone(power.state)),
    server_log: ({ id }) => find(id).power.log,
    server_usage: ({ id }) => find(id).power.usage(),
    start_server: ({ id }) => find(id).power.start(),
    stop_server: ({ id }) => find(id).power.stop(),
    kill_server: ({ id }) => find(id).power.kill(),
    restart_server({ id }) {
      const { power } = find(id);
      power.stop(() => setTimeout(() => power.start(), 300));
    },
    send_command({ id, command }) {
      const { power } = find(id);
      if (!power.on) fail({ kind: "serverOff" });
      power.run(command);
    },

    get_settings: ({ id }) => structuredClone(find(id).server.settings),
    save_settings({ id, settings }: { id: string; settings: Settings }) {
      const { server } = find(id);
      server.settings = settings;
      server.instance = { ...server.instance, name: settings.name, port: settings.port, memoryMb: settings.memoryMb };
    },
    free_port: ({ from }) => freePort(from),

    list_worlds: ({ id }) => structuredClone(find(id).server.worlds),
    create_world({ id, name, seed }) {
      mustBeOff(id);
      const { server } = find(id);
      if (!name.trim()) fail({ kind: "validation", detail: "worldName" });
      if (server.worlds.some((world) => world.name === name)) fail({ kind: "exists", detail: [name] });
      server.worlds = [...server.worlds.map((world) => ({ ...world, active: false })), { name, active: true, seed: seed || null, savedAt: null }];
      server.folders.set(name, []).set(`${name}/datapacks`, []);
    },
    use_world({ id, name }) {
      mustBeOff(id);
      for (const world of find(id).server.worlds) world.active = world.name === name;
    },

    list_backups: ({ id }) => structuredClone(find(id).server.backups),
    async create_backup({ id }) {
      await wait(1400);
      return addBackup(find(id).server, "manual");
    },
    async restore_backup({ id }) {
      mustBeOff(id);
      await wait(900);
      addBackup(find(id).server, "restore");
    },
    delete_backup({ id, backup }) {
      const { server } = find(id);
      server.backups = server.backups.filter((other) => other.id !== backup);
    },

    get_jobs({ id }) {
      const { server, ranAt } = find(id);
      const { jobs, backups, people } = server;
      const last = (times: { createdAt: number; reason: string }[]) => times.find(({ reason }) => reason === "interval")?.createdAt;
      return {
        settings: { ...jobs },
        world: situation(jobs.worldEvery, last(backups), ranAt),
        players: situation(jobs.playersEvery, last(people.flatMap((person) => person.backups)), ranAt),
      };
    },
    set_jobs: ({ id, settings }) => void (find(id).server.jobs = settings),

    list_players({ id }) {
      const { server, power } = find(id);
      return server.people.map(({ name, uuid, operator, banned, bedrock }) => ({ name, uuid, operator, banned, bedrock, online: power.state.players.includes(name) }));
    },
    set_operator: ({ id, name, on }) => void (personOf(id, name).operator = on),
    set_banned({ id, name, on }) {
      personOf(id, name).banned = on;
      if (on) find(id).power.leave(name);
    },
    care_for_player({ id, name, care }: { id: string; name: string; care: Care }) {
      const { data } = personOf(id, name);
      if (!find(id).power.state.players.includes(name) || !data) return fail({ kind: "playerNotFound" });
      if (care === "heal") data.health = 20;
      else if (care === "feed") data.food = 20;
      else data.level += care.levels;
    },
    // The textures belong to Mojang, so here the items use the drawings of the app.
    item_looks: () => ({}),
    player_data({ id, uuid, fresh, backup }) {
      const person = personOf(id, uuid);
      if (backup) return structuredClone(person.backups.find((other) => other.id === backup)?.data ?? fail({ kind: "notFound" }));
      if (fresh && person.data) person.data.savedAt = Date.now();
      return structuredClone(person.data);
    },
    list_player_backups: ({ id, uuid }) => personOf(id, uuid).backups.map(({ id: backup, createdAt, reason }) => ({ id: backup, createdAt, reason })),
    create_player_backup: ({ id, uuid }) => backUpPlayer(personOf(id, uuid), "manual"),
    restore_player_backup({ id, uuid, backup }) {
      const person = personOf(id, uuid);
      const copy = person.backups.find((other) => other.id === backup) ?? fail({ kind: "notFound" });
      const { playSeconds = null, deaths = null } = person.data ?? {};
      backUpPlayer(person, "restore");
      person.data = structuredClone({ ...copy.data, playSeconds, deaths });
    },
    delete_player_backup({ id, uuid, backup }) {
      const person = personOf(id, uuid);
      person.backups = person.backups.filter((other) => other.id !== backup);
    },

    list_files: ({ id, folder }) => listFolder(id, folder),
    world_folder: ({ id }) => find(id).server.worlds.find((world) => world.active)?.name ?? "world",
    // Nothing leaves the visitor's computer: the file is a pretend one.
    pick_files: () => ["ExemploDePlugin.jar"],
    async upload_files({ id, folder, names, replace }): Promise<Uploaded[]> {
      await wait(500);
      put(find(id).server, folder, names.map((name: string) => ({ name, size: 2.3 * MB, modified: Date.now(), enabled: true })), replace);
      return names.map((name: string) => ({ name, addons: ["plugin"] }));
    },
    move_files({ id, from, names, to, replace }) {
      const { server } = find(id);
      const files = server.folders.get(from) ?? [];
      put(server, to, files.filter((file) => names.includes(file.name)), replace);
      server.folders.set(from, files.filter((file) => !names.includes(file.name)));
    },
    set_file_enabled: ({ id, path, enabled }) => void (fileAt(find(id).server, path).enabled = enabled),
    read_text_file({ id, path }) {
      const { server } = find(id);
      const file = fileAt(server, path);
      const text = path === "server.properties" ? properties(server) : (file.text ?? fail({ kind: "notText" }));
      return { text, version: String(file.modified) };
    },
    write_text_file({ id, path, text }) {
      const { server } = find(id);
      const file = fileAt(server, path);
      Object.assign(file, { text, size: text.length, modified: Date.now() });
      if (path === "server.properties") {
        const read = (key: string) => text.match(new RegExp(`^${key}=(.*)$`, "m"))?.[1];
        server.settings.motd = read("motd") ?? server.settings.motd;
        server.settings.maxPlayers = Number(read("max-players")) || server.settings.maxPlayers;
        server.settings.onlineMode = read("online-mode") !== "false";
      }
      return { text, version: String(file.modified) };
    },
    delete_file({ id, path }) {
      const { server } = find(id);
      for (const folder of [...server.folders.keys()]) if (folder === path || folder.startsWith(`${path}/`)) server.folders.delete(folder);
      const [folder, name] = split(path);
      server.folders.set(folder, (server.folders.get(folder) ?? []).filter((file) => file.name !== name));
    },

    friends: ({ id }) => friendsOf(id),
    create_invite({ id }) {
      find(id);
      invites.set(id, { code: newCode(), removed: invites.get(id)?.removed ?? new Set() });
    },
    cancel_invite: ({ id }) => void invites.delete(id),
    remove_friend({ id, device }) {
      const invite = invites.get(id) ?? fail({ kind: "notFound" });
      invite.code = newCode();
      invite.removed.add(device);
      find(id).power.leave(device);
    },

    tunnel_state: tunnelState,
    async link_tunnel() {
      changeTunnel({ claimUrl: "https://playit.gg/claim/exemplo" });
      try {
        // In the app this waits for the account. Here the answer comes alone.
        await Promise.race([wait(2500), new Promise((_, reject) => (linking = { stop: reject }))]);
        tunnel.linked = true;
      } finally {
        linking = null;
        changeTunnel({ claimUrl: null });
      }
    },
    cancel_link: () => linking?.stop({ kind: "tunnel", detail: { code: "cancelled", detail: "" } }),
    unlink_tunnel() {
      for (const { server } of servers.values()) server.instance = { ...server.instance, internet: false };
      changeTunnel({ linked: false });
    },
    async set_internet({ id, on }) {
      await wait(900);
      const { server, power } = find(id);
      server.instance = { ...server.instance, internet: on };
      changeTunnel({});
      return on && server.settings.bedrock && power.active;
    },
    has_bedrock_tunnel: ({ id }) => find(id).server.instance.internet,
    open_playit: () => void window.open("https://playit.gg", "_blank", "noopener"),
  };

  mockWindows("main");
  mockIPC(
    async (name, args) => {
      const command = commands[name];
      if (!command) throw new Error(`The demo does not know the command ${name}`);
      // A copy, so that the interface never holds what is kept here.
      const { onProgress, ...rest } = (args ?? {}) as Record<string, unknown>;
      return (await command({ ...structuredClone(rest), onProgress })) ?? null;
    },
    { shouldMockEvents: true },
  );

  return {
    status: () => main.state.status,
    start: () => main.start(),
    stop: () => main.stop(),
    onChange: (callback) => void listeners.push(callback),
  };
}
