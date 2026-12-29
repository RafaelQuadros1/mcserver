// A pretend copy of the app's panel. Nothing runs: the server, the players and
// the files are made up here. Without this script the page shows a picture.
{
  const root = document.querySelector(".demo");
  const h = (tag, props = {}, ...children) => {
    const element = document.createElement(tag);
    for (const [name, value] of Object.entries(props)) {
      if (name in element) element[name] = value;
      else element.setAttribute(name, value);
    }
    element.append(...children.filter((child) => child !== null && child !== false));
    return element;
  };
  const on = () => server.status === "running";
  const active = () => server.status !== "stopped";
  const time = (date) => date.toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" });
  const daysAgo = (days, hour, minute) => {
    const date = new Date();
    date.setDate(date.getDate() - days);
    date.setHours(hour, minute);
    return date;
  };
  const when = (date) => {
    const same = (days) => date.toDateString() === daysAgo(days, 0, 0).toDateString();
    const day = same(0) ? "Hoje" : same(1) ? "Ontem" : date.toLocaleDateString("pt-BR", { day: "numeric", month: "long" });
    return `${day}, ${time(date)}`;
  };
  const link = (text, onclick, more = {}) => h("button", { type: "button", className: "link", onclick, ...more }, text);
  const check = (title, hint, checked, onchange) => {
    const input = h("input", { type: "checkbox", checked, onchange: () => onchange(input.checked) });
    const note = h("span", { className: "quiet" }, hint);
    return { input, note, element: h("label", { className: "check" }, input, h("span", {}, h("strong", {}, title), note)) };
  };
  /** Redraws, and gives the focus back to the button with the same name. */
  const redraw = (box, ...children) => {
    const focused = box.contains(document.activeElement) && document.activeElement.dataset.key;
    box.replaceChildren(...children);
    if (focused) box.querySelector(`[data-key="${CSS.escape(focused)}"]`)?.focus({ preventScroll: true });
    return box;
  };
  const keyed = (button, key) => ((button.dataset.key = key), button);

  const settings = { motd: "Um servidor de Minecraft", mode: "Sobrevivência", difficulty: "Normal", max: 20, original: true };
  const players = [
    { name: "Bia", listed: true, operator: true, facts: { Vida: "20 de 20", Fome: "17 de 20", Nível: "31", Modo: "Sobrevivência", "Onde está": "Mundo normal", "Tempo de jogo": "42 h 10 min", Mortes: "6" } },
    { name: "Caio", listed: true, operator: false, facts: { Vida: "14 de 20", Fome: "9 de 20", Nível: "12", Modo: "Sobrevivência", "Onde está": "Nether", "Tempo de jogo": "18 h 35 min", Mortes: "23" } },
  ];
  let backups = [
    { date: daysAgo(1, 23, 8), text: "Ao desligar, 148,2 MB" },
    { date: daysAgo(3, 19, 40), text: "Manual, 141,7 MB" },
  ];
  const folders = {
    "": [["logs", 0], ["plugins", 0], ["world", 0], ["ops.json", "1 KB"], ["server.jar", "50,1 MB"], ["server.properties", "2 KB"], ["whitelist.json", "1 KB"]],
    logs: [["latest.log", "14 KB"]],
    plugins: [["EssentialsX.jar", "3,1 MB"], ["LuckPerms.jar", "1,5 MB"]],
    world: [["datapacks", 0], ["level.dat", "3 KB"]],
    "world/datapacks": [],
  };
  const disabled = new Set();
  let online = [];
  let since = 0;
  let autoBackup = true;
  let notices = {};
  let timers = [];
  const later = (seconds, action) => timers.push(setTimeout(action, seconds * 1000));

  // Top of the server
  const map = document.createElementNS("http://www.w3.org/2000/svg", "svg");
  const thumb = map.cloneNode();
  map.setAttribute("class", "land");
  for (const svg of [map, thumb]) svg.setAttribute("aria-hidden", "true");
  drawMap(map, 104, 14, 71);
  drawMap(thumb, 11, 11, 71);
  const railStatus = h("span", { className: "quiet" });
  const status = h("strong");
  const playing = link("", () => open("players"));
  const power = h("button", { type: "button", className: "toggle" });
  bindPower(power);
  const notice = h("div", { className: "notice", "aria-live": "polite" });

  // Panel
  const facts = h("dl", { className: "facts" });
  const log = h("div", { className: "log", tabIndex: 0, role: "log", "aria-label": "Saída do servidor", "aria-live": "off" });
  const command = h("input", { type: "text", autocomplete: "off", spellcheck: false, maxLength: 120, "aria-label": "Comando" });
  const send = h("button", { className: "line" }, "Enviar");
  const address = (label, value) => {
    const copy = link("Copiar", async () => {
      try {
        await navigator.clipboard.writeText(value);
        copy.textContent = "Copiado";
      } catch {
        copy.textContent = "Não copiou";
      }
      setTimeout(() => (copy.textContent = "Copiar"), 1800);
    }, { "aria-label": `Copiar: ${label}` });
    return h("li", {}, h("span", {}, h("span", { className: "quiet" }, label), h("strong", {}, value)), copy);
  };

  function write(text, kind = "") {
    const following = log.scrollHeight - log.scrollTop - log.clientHeight < 40;
    log.append(h("div", { className: kind }, text));
    while (log.childElementCount > 200) log.firstElementChild.remove();
    if (following) log.scrollTop = log.scrollHeight;
  }
  const say = (text, level = "INFO") => write(`[${new Date().toLocaleTimeString("pt-BR")} ${level}]: ${text}`, level === "INFO" ? "" : "alert");

  function showUsage() {
    const seconds = (Date.now() - since) / 1000;
    const minutes = Math.floor(seconds / 60);
    const live = active() && server.status !== "starting";
    const memory = Math.min(1.5, 0.93 + seconds / 400 + online.length * 0.06);
    const cpu = 2 + online.length * 2 + Math.floor(Math.random() * 3);
    const rows = [
      ["Memória", live && (memory < 1 ? `${Math.round(memory * 1024)} MB` : `${memory.toFixed(1).replace(".", ",")} GB`), "O jogo usa até 2 GB. O Java soma um pouco a mais."],
      ["Processador", live && `${cpu}%`, "De toda a capacidade do computador."],
      ["Ligado há", live && (minutes < 60 ? `${minutes} min` : `${Math.floor(minutes / 60)} h ${minutes % 60} min`), "Desde a última vez que ligou."],
    ];
    facts.replaceChildren(...rows.map(([name, value, hint]) => h("div", {}, h("dt", {}, name), h("dd", {}, value || "Desligado"), h("dd", { className: "quiet" }, hint))));
  }

  const starting = [
    "Starting minecraft server version 1.21.4",
    "Loading properties",
    "Default game type: SURVIVAL",
    "Starting Minecraft server on *:25565",
    'Preparing level "world"',
    "Preparing start region for dimension minecraft:overworld",
    "Preparing spawn area: 0%",
    "Preparing spawn area: 84%",
    "Preparing start region for dimension minecraft:the_nether",
    "Preparing start region for dimension minecraft:the_end",
    "Running delayed init tasks",
  ];
  const stopping = ["Stopping the server", "Stopping server", "Saving players", "Saving worlds", "ThreadedAnvilChunkStorage: All dimensions are saved"];

  function join(name) {
    if (!on() || online.includes(name) || !players.some((player) => player.name === name)) return;
    online.push(name);
    say(`${name} joined the game`);
    show();
  }

  function leave(name) {
    online = online.filter((other) => other !== name);
    say(`${name} left the game`);
    show();
  }

  function run(text) {
    const [name, ...rest] = text.split(/\s+/);
    const said = rest.join(" ");
    const target = players.find((player) => player.name.toLowerCase() === rest[0]?.toLowerCase());
    write(`> ${text}`, "typed");
    if (name === "list") return say(`There are ${online.length} of a max of ${settings.max} players online: ${online.join(", ")}`);
    if (name === "say" && said) {
      say(`[Not Secure] [Server] ${said}`);
      const friend = online[0];
      if (friend) later(1.6, () => online.includes(friend) && say(`<${friend}> oi!`));
      return;
    }
    const hours = { day: 1000, noon: 6000, night: 13000, midnight: 18000 };
    if (name === "time" && rest[0] === "set" && hours[rest[1]]) return say(`Set the time to ${hours[rest[1]]}`);
    const skies = { clear: "clear", rain: "rain", thunder: "rain & thunder" };
    if (name === "weather" && skies[rest[0]]) return say(`Set the weather to ${skies[rest[0]]}`);
    if (name === "op" || name === "deop") {
      if (!target) return say("That player does not exist", "ERROR");
      if (target.operator === (name === "op")) return say(`Nothing changed. The player ${name === "op" ? "already is" : "is not"} an operator`, "ERROR");
      target.operator = name === "op";
      say(target.operator ? `Made ${target.name} a server operator` : `Made ${target.name} no longer a server operator`);
      return show();
    }
    if (name === "kick") {
      if (!target || !online.includes(target.name)) return say("No player was found", "ERROR");
      say(`Kicked ${target.name}: Kicked by an operator`);
      return leave(target.name);
    }
    if (name === "stop") return server.stop();
    if (name === "help") return write("Nesta simulação funcionam: list, say, time set day, weather rain, op, deop, kick e stop.", "typed");
    say("Unknown or incomplete command, see below for error", "ERROR");
    say(`${text}<--[HERE]`, "ERROR");
  }

  const form = h("form", {
    className: "command",
    onsubmit: (event) => {
      event.preventDefault();
      const text = command.value.trim().replace(/^\//, "");
      if (!text || !on()) return;
      command.value = "";
      run(text);
    },
  }, command, send);

  // Players
  let selected = "Bia";
  let whitelist = true;
  const people = h("ul", { className: "people" });
  const sheet = h("div", { className: "sheet" });
  const closed = check("Só entra quem está na lista", "", true, (checked) => ((whitelist = checked), show()));
  const newName = h("input", { type: "text", maxLength: 16, placeholder: "Nome", required: true, pattern: "[A-Za-z0-9_]{3,16}", title: "De 3 a 16 letras, números ou _", autocomplete: "off", "aria-label": "Nome do jogador" });
  const add = h("form", {
    className: "command",
    onsubmit: (event) => {
      event.preventDefault();
      const known = players.find((player) => player.name.toLowerCase() === newName.value.toLowerCase());
      if (known) known.listed = true;
      else players.push({ name: newName.value, listed: true, operator: false, facts: null });
      selected = known?.name ?? newName.value;
      newName.value = "";
      show();
    },
  }, newName, h("button", { className: "line" }, "Adicionar"));

  function showPlayers() {
    closed.note.textContent = whitelist ? "Os outros recebem um aviso e não entram." : "Qualquer pessoa com o endereço consegue entrar.";
    redraw(people, ...players.map((player) => {
      const here = online.includes(player.name);
      const details = [here ? "Jogando agora" : "Fora do servidor", player.operator && "operador", !player.listed && !player.operator && "fora da lista"];
      const button = h("button", { type: "button", onclick: () => ((selected = player.name), show()) },
        h("strong", {}, player.name), h("span", { className: here ? "here" : "quiet" }, details.filter(Boolean).join(", ")));
      if (player.name === selected) button.setAttribute("aria-current", "true");
      return h("li", {}, keyed(button, player.name));
    }));
    const player = players.find(({ name }) => name === selected);
    const operator = h("input", { type: "checkbox", checked: player.operator, onchange: () => ((player.operator = operator.checked), show()) });
    redraw(sheet,
      h("div", { className: "head" },
        h("h4", {}, player.name),
        h("label", { className: "check" }, keyed(operator, "operator"), "Operador"),
        (player.listed || player.operator) && link("Remover da lista", () => {
          player.listed = player.operator = false;
          if (!player.facts) players.splice(players.indexOf(player), 1);
          selected = players.includes(player) ? player.name : players[0].name;
          show();
          people.querySelector("[aria-current]").focus({ preventScroll: true });
        }, { className: "link red" })),
      player.facts
        ? h("dl", {}, ...Object.entries(player.facts).map(([name, value]) => h("div", {}, h("dt", {}, name), h("dd", {}, value))))
        : h("p", {}, "Ainda não entrou neste mundo. Vida, inventário e posição aparecem aqui depois da primeira visita."));
  }

  // Files
  let folder = "";
  const files = h("div");
  function showFiles() {
    const go = (path) => () => {
      folder = path;
      showFiles();
      files.querySelector(".crumbs [aria-current]").focus({ preventScroll: true });
    };
    const parts = folder ? folder.split("/") : [];
    const crumbs = ["", ...parts.map((_, index) => parts.slice(0, index + 1).join("/"))].map((path, index, all) => {
      const button = link(index ? `/ ${parts[index - 1]}` : "Pasta do servidor", go(path));
      if (index === all.length - 1) button.setAttribute("aria-current", "page");
      return button;
    });
    const places = { "server.properties": ["Abrir em Configurações", "settings"], "whitelist.json": ["Abrir em Jogadores", "players"], "ops.json": ["Abrir em Jogadores", "players"] };
    const rows = folders[folder].map(([name, size]) => {
      const off = disabled.has(name);
      const place = folder === "" && places[name];
      const action = place
        ? link(place[0], () => open(place[1]))
        : folder === "plugins" && keyed(link(off ? "Ativar" : "Desativar", () => {
            off ? disabled.delete(name) : disabled.add(name);
            if (active()) notices.files = "restart";
            showFiles();
            showNotice();
          }, { "aria-label": `${off ? "Ativar" : "Desativar"} ${name}` }), name);
      return h("li", {},
        size === 0
          ? h("span", { className: "name folder" }, link(name, go(folder ? `${folder}/${name}` : name)))
          : h("span", { className: off ? "name quiet" : "name" }, off ? `${name} (inativo)` : name),
        h("span", { className: "quiet size" }, size || ""), h("span", { className: "action" }, action || ""));
    });
    redraw(files, h("nav", { className: "crumbs", "aria-label": "Pasta aberta" }, ...crumbs),
      rows.length ? h("ul", { className: "files" }, ...rows) : h("p", { className: "quiet" }, "Esta pasta está vazia."));
  }

  // Settings
  const saved = h("span", { className: "quiet", role: "status" });
  const field = (name, input) => h("label", { className: "field" }, h("span", {}, name), input);
  const choose = (options, value) => {
    const select = h("select", {}, ...options.map((option) => h("option", {}, option)));
    select.value = value;
    return select;
  };
  const motd = h("input", { type: "text", maxLength: 200, value: settings.motd });
  const mode = choose(["Sobrevivência", "Criativo", "Aventura", "Espectador"], settings.mode);
  const difficulty = choose(["Pacífico", "Fácil", "Normal", "Difícil"], settings.difficulty);
  const max = h("input", { type: "number", min: 1, max: 1000, required: true, value: settings.max });
  const original = check("Exigir conta original", "", true, () => {});
  const save = h("button", { className: "main" }, "Salvar alterações");
  const draft = () => ({ motd: motd.value, mode: mode.value, difficulty: difficulty.value, max: Number(max.value), original: original.input.checked });
  function showSettings() {
    const dirty = JSON.stringify(draft()) !== JSON.stringify(settings);
    save.disabled = !dirty;
    saved.textContent = dirty ? "Há alterações não salvas." : notices.saved ? "Alterações salvas." : "";
    original.note.className = original.input.checked ? "quiet" : "warn";
    original.note.textContent = original.input.checked
      ? "A Mojang confirma a identidade de quem entra."
      : "Atenção: qualquer pessoa pode entrar usando o nome de outro jogador, até de um operador.";
  }
  const settingsForm = h("form", {
    oninput: showSettings,
    onsubmit: (event) => {
      event.preventDefault();
      Object.assign(settings, draft());
      notices.saved = true;
      if (on()) notices.settings = "restart";
      showSettings();
      showNotice();
      saved.tabIndex = -1;
      saved.focus({ preventScroll: true });
    },
  },
    field("Mensagem na lista de servidores", motd),
    h("div", { className: "grid" }, field("Modo de jogo", mode), field("Dificuldade", difficulty), field("Máximo de jogadores", max)),
    original.element,
    h("div", { className: "head" }, save, saved));

  // Backups
  const list = h("ul", { className: "backups" });
  const now = h("button", { type: "button", className: "main", onclick: () => {
    if (now.getAttribute("aria-disabled") === "true") return;
    now.setAttribute("aria-disabled", "true");
    now.textContent = "Copiando o mundo…";
    setTimeout(() => {
      backups.unshift({ date: new Date(), text: "Manual, 148,6 MB" });
      now.setAttribute("aria-disabled", "false");
      now.textContent = "Fazer backup agora";
      showBackups();
    }, 1400);
  } }, "Fazer backup agora");
  const auto = check("Fazer backup ao desligar", "Guarda os 10 mais recentes. O app nunca apaga os manuais.", true, (checked) => (autoBackup = checked));
  function showBackups() {
    list.replaceChildren(...backups.map((backup) => h("li", {},
      h("span", {}, h("strong", {}, when(backup.date)), h("span", { className: "quiet" }, backup.text)),
      link("Restaurar", () => restore(backup), { disabled: active(), "aria-label": `Restaurar: ${when(backup.date)}` }))));
  }
  function restore(backup) {
    const dialog = h("dialog", { "aria-labelledby": "restore-title" },
      h("h4", { id: "restore-title" }, "Restaurar este backup?"),
      h("p", {}, `O mundo atual será trocado pelo de ${when(backup.date).toLowerCase()}. Antes disso, o app guarda um backup do mundo atual.`),
      h("form", { method: "dialog", className: "head" },
        h("button", { value: "yes", className: "main danger" }, "Restaurar"),
        h("button", { value: "", className: "link", autofocus: true }, "Cancelar")));
    dialog.addEventListener("close", () => {
      dialog.remove();
      if (dialog.returnValue === "yes") {
        backups.unshift({ date: new Date(), text: "Antes de restaurar, 148,6 MB" });
        notices.backups = "restored";
        showBackups();
        showNotice();
      }
      tabs.backups.button.focus({ preventScroll: true });
    });
    root.append(dialog);
    dialog.showModal();
  }

  // Tabs
  const tabs = {
    panel: { name: "Painel", body: [
      h("div", { className: "overview" },
        h("section", {}, h("h4", {}, "Uso do computador"), facts),
        h("section", {}, h("h4", {}, "Endereços"),
          h("ul", { className: "addresses" }, address("Neste computador", "localhost:25565"), address("Na sua rede", "192.168.0.12:25565")),
          h("p", { className: "quiet" }, "Só funcionam para quem está na mesma rede que você."),
          link("Abrir para a internet", () => open("settings"), { className: "link flush" }))),
      h("section", {}, h("h4", {}, "Console"), log, form)] },
    players: { name: "Jogadores", body: [h("div", { className: "players" }, h("div", {}, closed.element, people, add), sheet)] },
    files: { name: "Arquivos", body: [files] },
    settings: { name: "Configurações", body: [settingsForm, h("section", { className: "outside" }, h("h4", {}, "Jogar pela internet"),
      h("p", {}, "Seus amigos entram de qualquer lugar, sem abrir porta no roteador. Isso usa o playit.gg, um serviço de outra empresa: os jogadores passam por ele, e você precisa de uma conta lá com o e-mail confirmado."))] },
    backups: { name: "Backups", body: [h("div", { className: "head between" }, auto.element, now), list] },
  };
  let current = "panel";
  const names = Object.keys(tabs);
  for (const [key, tab] of Object.entries(tabs)) {
    tab.button = h("button", { type: "button", role: "tab", id: `tab-${key}`, "aria-controls": `area-${key}`, onclick: () => open(key) }, tab.name);
    tab.area = h("div", { className: "area", role: "tabpanel", id: `area-${key}`, "aria-labelledby": `tab-${key}` }, ...tab.body);
  }
  const bar = h("div", { className: "tabs", role: "tablist", "aria-label": "Seções do servidor" }, ...names.map((key) => tabs[key].button));
  bar.addEventListener("keydown", (event) => {
    const at = names.indexOf(current);
    const next = { ArrowRight: at + 1, ArrowLeft: at - 1 + names.length, Home: 0, End: names.length - 1 }[event.key];
    if (next === undefined) return;
    event.preventDefault();
    open(names[next % names.length]);
  });

  function open(key, focus = true) {
    current = key;
    for (const [name, { button, area }] of Object.entries(tabs)) {
      const chosen = name === key;
      button.setAttribute("aria-selected", chosen);
      button.tabIndex = chosen ? 0 : -1;
      area.hidden = !chosen;
    }
    if (focus) {
      const { button } = tabs[key];
      button.focus({ preventScroll: true });
      bar.scrollLeft = button.offsetLeft - bar.clientWidth / 2 + button.offsetWidth / 2;
    }
    show();
    if (key === "panel") log.scrollTop = log.scrollHeight;
  }

  /** Off and then on again, as soon as the world is saved. */
  function restart() {
    document.addEventListener("server", function again() {
      if (server.status !== "stopped") return;
      document.removeEventListener("server", again);
      setTimeout(server.start, 300);
    });
    open("panel");
    server.stop();
  }

  function showNotice() {
    let content = null;
    if (current === "panel" && !active() && notices.saved_world) content = ["Mundo salvo e guardado em um backup.", "Ver backups", () => open("backups")];
    if (current === "files" && on() && notices.files) content = ["Plugins só mudam quando o servidor liga de novo.", "Reiniciar agora", restart];
    if (current === "settings" && on() && notices.settings) content = ["As alterações valem quando o servidor ligar de novo.", "Reiniciar agora", restart];
    if (current === "backups" && on()) content = ["Para restaurar um backup, o servidor precisa estar desligado.", "Desligar agora", () => (tabs.backups.button.focus({ preventScroll: true }), server.stop())];
    if (current === "backups" && !active() && notices.backups) content = ["Mundo restaurado.", "Ligar e conferir", () => (open("panel"), server.start())];
    notice.replaceChildren(...(content ? [h("span", {}, content[0]), h("button", { type: "button", className: "line", onclick: content[2] }, content[1])] : []));
  }

  function show() {
    railStatus.textContent = server.labels[server.status] + (online.length ? `, ${online.length} jogando` : "");
    status.textContent = server.labels[server.status];
    status.className = server.status;
    playing.hidden = !on();
    playing.textContent = online.length ? `${online.length} jogando` : "Ninguém jogando";
    command.disabled = send.disabled = !on();
    command.placeholder = on() ? "Digite um comando, como list ou say Olá" : "Ligue o servidor para enviar comandos";
    showUsage();
    showPlayers();
    showFiles();
    showSettings();
    showBackups();
    showNotice();
  }

  document.addEventListener("server", () => {
    timers.forEach(clearTimeout);
    timers = [];
    log.setAttribute("aria-live", on() ? "polite" : "off");
    if (server.status === "starting") {
      log.replaceChildren();
      notices = {};
      starting.forEach((line, index) => later(0.15 + index * 0.21, () => say(line)));
    }
    if (server.status === "running") {
      since = Date.now();
      say('Done (2.574s)! For help, type "help"');
      later(3, () => join("Bia"));
      later(9, () => join("Caio"));
    }
    if (server.status === "stopping") {
      online = [];
      stopping.forEach((line, index) => later(index * 0.28, () => say(line)));
    }
    if (server.status === "stopped" && autoBackup) {
      backups.unshift({ date: new Date(), text: "Ao desligar, 148,6 MB" });
      notices.saved_world = true;
    }
    show();
  });

  log.append(h("p", {}, "O servidor está desligado. Clique em Ligar para ver a saída aqui."));
  root.replaceChildren(
    h("div", { className: "rail" }, h("p", { className: "name" }, "MCServer"), h("div", { className: "one" }, thumb, h("span", {}, h("strong", {}, "Sobrevivência"), railStatus))),
    h("div", { className: "page" }, map,
      h("div", { className: "top" }, h("div", {}, h("h3", {}, "Sobrevivência"), h("p", { className: "quiet" }, status, ", Paper 1.21.4, 2 GB de memória")), playing, power),
      bar, notice, ...names.map((key) => tabs[key].area)));
  root.classList.add("live");
  open("panel", false);
  setInterval(() => on() && !document.hidden && showUsage(), 2000);
}
