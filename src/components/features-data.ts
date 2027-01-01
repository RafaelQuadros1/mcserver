/** The pictures are pixel art: one path for each color, in a grid 12 tiles high. */
export const features: { title: string; text: string; width: number; art: Record<string, string> }[] = [
  {
    "title": "Escolher o tipo de servidor",
    "text": "Vanilla, Paper para plugins, ou Fabric, NeoForge e Forge para mods.",
    "width": 12,
    "art": {
      "#6fa04a": "M4 0h6v1h-6zM3 1h7v1h-7z",
      "#3f7338": "M2 2h7v1h-7z",
      "#8a5a34": "M9 2h1v1h-1zM2 3h8v1h-8zM2 4h8v1h-8zM2 5h8v1h-8z",
      "#3f86b5": "M0 6h5v1h-5zM0 7h5v1h-5zM2 8h3v1h-3zM0 9h3v1h-3zM0 10h5v1h-5zM0 11h5v1h-5z",
      "#8c9299": "M6 6h6v1h-6zM6 7h2v1h-2zM9 7h3v1h-3zM6 8h6v1h-6zM6 9h4v1h-4zM11 9h1v1h-1zM6 10h1v1h-1zM8 10h4v1h-4zM6 11h6v1h-6z",
      "#23282e": "M8 7h1v1h-1zM10 9h1v1h-1zM7 10h1v1h-1z",
      "#2c5f8a": "M0 8h2v1h-2zM3 9h2v1h-2z"
    }
  },
  {
    "title": "Jogar com quem está no Bedrock",
    "text": "Quem usa a edição Bedrock, como no celular, entra no mesmo mundo. Só em servidores Paper, a partir do Minecraft 1.20.5.",
    "width": 45,
    "art": {
      "#23282e": "M28 0h4v1h-4zM28 1h1v1h-1zM30 1h2v1h-2zM13 2h13v1h-13zM28 2h1v1h-1zM30 2h2v1h-2zM13 3h1v1h-1zM25 3h1v1h-1zM28 3h1v1h-1zM30 3h2v1h-2zM13 4h1v1h-1zM25 4h1v1h-1zM28 4h1v1h-1zM30 4h2v1h-2zM13 5h1v1h-1zM25 5h1v1h-1zM28 5h1v1h-1zM30 5h2v1h-2zM0 6h11v1h-11zM13 6h1v1h-1zM25 6h1v1h-1zM28 6h4v1h-4zM36 6h1v1h-1zM0 7h2v1h-2zM9 7h2v1h-2zM13 7h1v1h-1zM25 7h1v1h-1zM28 7h4v1h-4zM35 7h3v1h-3zM0 8h1v1h-1zM9 8h2v1h-2zM13 8h1v1h-1zM25 8h1v1h-1zM28 8h2v1h-2zM31 8h1v1h-1zM36 8h1v1h-1zM42 8h1v1h-1zM0 9h2v1h-2zM9 9h2v1h-2zM13 9h1v1h-1zM25 9h1v1h-1zM28 9h4v1h-4zM0 10h2v1h-2zM9 10h2v1h-2zM13 10h1v1h-1zM25 10h1v1h-1zM28 10h4v1h-4zM0 11h11v1h-11zM13 11h13v1h-13zM28 11h4v1h-4z",
      "#8c9299": "M29 1h1v1h-1zM29 2h1v1h-1zM29 3h1v1h-1zM29 4h1v1h-1zM29 5h1v1h-1zM35 5h9v1h-9zM34 6h2v1h-2zM37 6h5v1h-5zM43 6h2v1h-2zM34 7h1v1h-1zM38 7h3v1h-3zM42 7h1v1h-1zM44 7h1v1h-1zM1 8h1v1h-1zM34 8h2v1h-2zM37 8h5v1h-5zM43 8h2v1h-2zM34 9h11v1h-11zM34 10h4v1h-4zM41 10h4v1h-4zM35 11h2v1h-2zM42 11h2v1h-2z",
      "#3f86b5": "M14 3h11v1h-11zM14 4h7v1h-7zM23 4h2v1h-2zM14 5h7v1h-7zM23 5h2v1h-2zM16 6h9v1h-9zM2 7h4v1h-4zM7 7h2v1h-2zM18 7h5v1h-5zM3 8h5v1h-5zM20 8h2v1h-2zM5 9h2v1h-2z",
      "#eef2f4": "M21 4h2v1h-2zM21 5h2v1h-2zM6 7h1v1h-1z",
      "#6fa04a": "M14 6h2v1h-2zM14 7h4v1h-4zM2 8h1v1h-1zM16 8h4v1h-4zM30 8h1v1h-1zM3 9h2v1h-2zM18 9h3v1h-3zM5 10h2v1h-2z",
      "#d9c58b": "M42 6h1v1h-1zM23 7h2v1h-2zM8 8h1v1h-1zM22 8h3v1h-3zM7 9h2v1h-2z",
      "#2b4fa8": "M41 7h1v1h-1z",
      "#1f6f5f": "M43 7h1v1h-1z",
      "#3f7338": "M14 8h2v1h-2zM2 9h1v1h-1zM14 9h4v1h-4zM2 10h3v1h-3zM7 10h2v1h-2zM16 10h4v1h-4z",
      "#2c5f8a": "M21 9h4v1h-4zM20 10h5v1h-5z",
      "#8a5a34": "M14 10h2v1h-2z"
    }
  },
  {
    "title": "Cuidar dos jogadores",
    "text": "Dar operador, banir, e ver a vida, o inventário e o lugar de cada um.",
    "width": 12,
    "art": {
      "#8a5a34": "M1 1h4v1h-4zM1 2h1v1h-1zM4 2h1v1h-1z",
      "#d9c58b": "M2 2h2v1h-2zM1 3h4v1h-4zM8 3h2v1h-2zM2 4h1v1h-1zM4 4h1v1h-1zM7 4h4v1h-4zM1 5h4v1h-4zM8 5h1v1h-1zM10 5h1v1h-1zM2 6h2v1h-2zM7 6h4v1h-4zM8 7h2v1h-2z",
      "#23282e": "M7 2h4v1h-4zM7 3h1v1h-1zM10 3h1v1h-1z",
      "#3f86b5": "M1 4h1v1h-1zM3 4h1v1h-1z",
      "#2b4fa8": "M7 5h1v1h-1zM9 5h1v1h-1zM7 8h5v1h-5zM7 9h5v1h-5zM7 10h5v1h-5zM7 11h5v1h-5z",
      "#1f6f5f": "M0 7h6v1h-6zM0 8h6v1h-6zM0 9h6v1h-6zM0 10h6v1h-6zM0 11h6v1h-6z"
    }
  },
  {
    "title": "Mexer nos arquivos",
    "text": "Envie plugins, mods e datapacks e edite as configurações dentro do app.",
    "width": 12,
    "art": {
      "#d9c58b": "M1 1h4v1h-4zM1 2h5v1h-5zM0 6h12v1h-12zM0 7h12v1h-12zM0 8h5v1h-5zM7 8h5v1h-5zM0 9h12v1h-12zM0 10h12v1h-12zM1 11h10v1h-10z",
      "#eef2f4": "M1 3h10v1h-10zM1 4h1v1h-1zM8 4h3v1h-3zM1 5h10v1h-10z",
      "#8c9299": "M2 4h6v1h-6z",
      "#8a5a34": "M5 8h2v1h-2z"
    }
  },
  {
    "title": "Voltar no tempo",
    "text": "Faça backup do mundo quando quiser, ou deixe o app fazer sozinho, e restaure com um clique.",
    "width": 12,
    "art": {
      "#8a5a34": "M1 1h10v1h-10zM0 2h2v1h-2zM10 2h2v1h-2zM0 3h1v1h-1zM2 3h8v1h-8zM11 3h1v1h-1zM0 4h1v1h-1zM2 4h8v1h-8zM11 4h1v1h-1zM0 6h1v1h-1zM2 6h3v1h-3zM7 6h3v1h-3zM11 6h1v1h-1zM0 7h1v1h-1zM2 7h8v1h-8zM11 7h1v1h-1zM0 8h1v1h-1zM2 8h8v1h-8zM11 8h1v1h-1zM0 9h1v1h-1zM2 9h8v1h-8zM11 9h1v1h-1zM0 10h2v1h-2zM10 10h2v1h-2zM1 11h10v1h-10z",
      "#d9c58b": "M2 2h8v1h-8zM1 3h1v1h-1zM10 3h1v1h-1zM1 4h1v1h-1zM10 4h1v1h-1zM1 6h1v1h-1zM10 6h1v1h-1zM1 7h1v1h-1zM10 7h1v1h-1zM1 8h1v1h-1zM10 8h1v1h-1zM1 9h1v1h-1zM10 9h1v1h-1zM2 10h8v1h-8z",
      "#23282e": "M0 5h5v1h-5zM7 5h5v1h-5z",
      "#8c9299": "M5 5h2v1h-2zM5 6h2v1h-2z"
    }
  },
  {
    "title": "Fechar a janela",
    "text": "O servidor continua ligado, com o app ao lado do relógio. Ao sair, os mundos são salvos antes.",
    "width": 12,
    "art": {
      "#152742": "M0 0h12v1h-12zM0 1h2v1h-2zM3 1h9v1h-9zM0 2h7v1h-7zM9 2h3v1h-3zM0 3h6v1h-6zM8 3h4v1h-4zM0 4h1v1h-1zM2 4h4v1h-4zM8 4h3v1h-3zM0 5h7v1h-7zM9 5h3v1h-3zM0 6h12v1h-12zM0 7h4v1h-4zM5 7h7v1h-7zM0 8h9v1h-9zM10 8h2v1h-2z",
      "#eef2f4": "M2 1h1v1h-1zM7 2h2v1h-2zM6 3h2v1h-2zM1 4h1v1h-1zM6 4h2v1h-2zM11 4h1v1h-1zM7 5h2v1h-2zM4 7h1v1h-1zM9 8h1v1h-1z",
      "#8c9299": "M0 9h12v1h-12zM0 10h9v1h-9zM11 10h1v1h-1zM0 11h12v1h-12z",
      "#6fa04a": "M9 10h2v1h-2z"
    }
  }
];
