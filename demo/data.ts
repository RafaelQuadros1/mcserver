import type { Backup } from "@app/api/backups";
import type { Instance } from "@app/api/instances";
import type { JobSettings } from "@app/api/jobs";
import type { Item, Player, PlayerBackup, PlayerData } from "@app/api/players";
import type { Settings } from "@app/api/settings";
import type { World } from "@app/api/worlds";

// Everybody and everything in this file is made up.

const MINUTE = 60_000;
const HOUR = 60 * MINUTE;
const DAY = 24 * HOUR;
const KB = 1024;
const MB = 1024 * KB;
const ago = (time: number) => Date.now() - time;

export interface File {
  name: string;
  size: number;
  modified: number;
  enabled: boolean;
  text?: string;
}
/** Files by folder. A folder is here even when it is empty. */
export type Folders = Map<string, File[]>;

export interface Person extends Player {
  uuid: string;
  data: PlayerData | null;
  backups: (PlayerBackup & { data: PlayerData })[];
}

/** A server and everything the app keeps about it. */
export interface Server {
  instance: Instance;
  settings: Settings;
  jobs: JobSettings;
  worlds: World[];
  backups: Backup[];
  people: Person[];
  folders: Folders;
  icon: number[] | null;
}

const item = (id: string, name: string, count = 1, block = false): Item => ({ id: `minecraft:${id}`, name, count, block });
const fill = (size: number, items: Record<number, Item>) => Array.from({ length: size }, (_, index) => items[index] ?? null);

const file = (name: string, size: number, time: number, text?: string): File => ({ name, size, modified: ago(time), enabled: true, text });

function newFolders(kind: Instance["kind"]): Folders {
  const jar = kind === "fabric" ? "fabric-server-launch.jar" : "server.jar";
  const folders: Folders = new Map([
    ["", [
      file("eula.txt", 158, 9 * DAY, "eula=true\n"),
      file("ops.json", 142, 2 * DAY, "[]\n"),
      file("banned-players.json", 2, 9 * DAY, "[]\n"),
      file(jar, 50.1 * MB, 9 * DAY),
      file("server.properties", 1.4 * KB, DAY),
    ]],
    ["logs", [file("latest.log", 14 * KB, 20 * HOUR, "[20:14:02 INFO]: Starting minecraft server version 1.21.4\n[20:14:11 INFO]: Done (8.214s)! For help, type \"help\"\n")]],
    ["world", [file("level.dat", 2.9 * KB, 20 * HOUR)]],
    ["world/datapacks", []],
    ["world/region", [file("r.0.0.mca", 9.4 * MB, 20 * HOUR), file("r.-1.0.mca", 7.8 * MB, 20 * HOUR)]],
  ]);
  if (kind === "paper") folders.set("plugins", []);
  else if (kind !== "vanilla") folders.set("mods", []);
  return folders;
}

export function newServer(instance: Instance, settings: Partial<Settings> = {}): Server {
  return {
    instance,
    settings: {
      name: instance.name,
      motd: "Um servidor de Minecraft",
      mode: "survival",
      difficulty: "normal",
      maxPlayers: 20,
      port: instance.port,
      memoryMb: instance.memoryMb,
      viewDistance: 10,
      simulationDistance: 10,
      onlineMode: true,
      bedrock: false,
      bedrockPort: 19132,
      ...settings,
    },
    jobs: { onStop: true, worldEvery: null, playersEvery: 30 },
    worlds: [{ name: "world", active: true, seed: null, savedAt: null }],
    backups: [],
    people: [],
    folders: newFolders(instance.kind),
    icon: null,
  };
}

const bia: PlayerData = {
  savedAt: ago(20 * HOUR),
  health: 20,
  food: 17,
  level: 31,
  mode: "survival",
  dimension: "minecraft:overworld",
  position: [128.4, 71, -342.7],
  playSeconds: 42 * 3600 + 600,
  deaths: 6,
  equipment: [item("diamond_helmet", "Capacete de diamante"), item("diamond_chestplate", "Peitoral de diamante"), item("iron_leggings", "Calças de ferro"), item("diamond_boots", "Botas de diamante"), item("shield", "Escudo")],
  inventory: fill(27, {
    0: item("oak_log", "Tronco de carvalho", 48, true),
    1: item("cobblestone", "Pedregulho", 64, true),
    2: item("cobblestone", "Pedregulho", 64, true),
    4: item("iron_ingot", "Barra de ferro", 23),
    5: item("redstone", "Pó de redstone", 37),
    9: item("glass", "Vidro", 16, true),
    12: item("diamond", "Diamante", 7),
    17: item("arrow", "Flecha", 52),
  }),
  hotbar: fill(9, { 0: item("diamond_sword", "Espada de diamante"), 1: item("diamond_pickaxe", "Picareta de diamante"), 2: item("bow", "Arco"), 3: item("torch", "Tocha", 41), 7: item("cooked_beef", "Bife assado", 28), 8: item("water_bucket", "Balde de água") }),
};

const caio: PlayerData = {
  savedAt: ago(20 * HOUR),
  health: 14,
  food: 9,
  level: 12,
  mode: "survival",
  dimension: "minecraft:the_nether",
  position: [16.2, 64, -42.9],
  playSeconds: 18 * 3600 + 35 * 60,
  deaths: 23,
  equipment: [item("golden_helmet", "Capacete de ouro"), item("iron_chestplate", "Peitoral de ferro"), item("iron_leggings", "Calças de ferro"), item("iron_boots", "Botas de ferro"), null],
  inventory: fill(27, { 0: item("netherrack", "Netherrack", 64, true), 1: item("quartz", "Quartzo do Nether", 31), 3: item("gold_nugget", "Pepita de ouro", 18), 10: item("obsidian", "Obsidiana", 10, true) }),
  hotbar: fill(9, { 0: item("iron_sword", "Espada de ferro"), 1: item("iron_pickaxe", "Picareta de ferro"), 2: item("cobblestone", "Pedregulho", 64, true), 8: item("bread", "Pão", 12) }),
};

const person = (name: string, uuid: string, operator: boolean, bedrock: boolean, data: PlayerData): Person => ({
  name, uuid, operator, banned: false, online: false, bedrock, data,
  backups: [{ id: `${name}-1`, createdAt: data.savedAt, reason: "auto", data: structuredClone({ ...data, playSeconds: null, deaths: null }) }],
});

/** The server that the demo opens with. */
export function firstServer(): Server {
  const server = newServer(
    { id: "sobrevivencia", name: "Sobrevivência", kind: "paper", minecraftVersion: "1.21.4", memoryMb: 2048, port: 25565, build: { id: "232", beta: false }, java: 21, launchArgs: [], internet: false },
    { bedrock: true },
  );
  server.worlds = [{ name: "world", active: true, seed: "-4172144997902289642", savedAt: ago(20 * HOUR) }];
  server.people = [
    person("Bia", "5f1c0c1e-8d0b-4c62-9a55-0d7f3b1a2c01", true, false, bia),
    person("Caio", "00000000-0000-0000-0009-01f3a7c2b4d2", false, true, caio),
  ];
  server.backups = [
    { id: "b2", createdAt: ago(20 * HOUR), reason: "stop", size: 148.2 * MB, world: "world" },
    { id: "b1", createdAt: ago(3 * DAY + 2 * HOUR), reason: "manual", size: 141.7 * MB, world: "world" },
  ];
  server.folders.set("plugins", [file("EssentialsX.jar", 3.1 * MB, 6 * DAY), file("LuckPerms.jar", 1.5 * MB, 6 * DAY), file("Geyser-Spigot.jar", 17.6 * MB, 9 * DAY), file("floodgate-spigot.jar", 10.9 * MB, 9 * DAY)]);
  return server;
}

export const versions: Record<Instance["kind"], string[]> = {
  vanilla: ["1.21.4", "1.21.3", "1.21.1", "1.20.6", "1.20.4", "1.20.1", "1.19.4", "1.18.2", "1.16.5", "1.12.2"],
  paper: ["1.21.4", "1.21.3", "1.21.1", "1.20.6", "1.20.4", "1.20.1", "1.19.4", "1.18.2", "1.16.5", "1.12.2"],
  fabric: ["1.21.4", "1.21.3", "1.21.1", "1.20.6", "1.20.4", "1.20.1", "1.19.4", "1.18.2", "1.16.5"],
  neoforge: ["1.21.4", "1.21.3", "1.21.1", "1.20.6", "1.20.4"],
  forge: ["1.21.4", "1.21.3", "1.21.1", "1.20.6", "1.20.4", "1.20.1", "1.19.4", "1.18.2", "1.16.5", "1.12.2"],
};

export const startingLines = (version: string, port: number, world: string) => [
  `Starting minecraft server version ${version}`,
  "Loading properties",
  "Default game type: SURVIVAL",
  `Starting Minecraft server on *:${port}`,
  `Preparing level "${world}"`,
  "Preparing start region for dimension minecraft:overworld",
  "Preparing spawn area: 0%",
  "Preparing spawn area: 84%",
  "Preparing start region for dimension minecraft:the_nether",
  "Preparing start region for dimension minecraft:the_end",
  "Running delayed init tasks",
];
export const stoppingLines = ["Stopping the server", "Stopping server", "Saving players", "Saving worlds", "ThreadedAnvilChunkStorage: All dimensions are saved"];
