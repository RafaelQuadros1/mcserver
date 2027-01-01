<img src="public/assets/icon.svg" alt="" width="72">

# MCServer

App para Windows que cria, liga e cuida de servidores de Minecraft no seu computador.

**[Baixar para Windows](https://github.com/RafaelQuadros1/mcserver/releases/latest/download/MCServer-setup.exe)** · [Página do app](https://mcserverapp.vercel.app/) · [Versões](https://github.com/RafaelQuadros1/mcserver/releases)

![Painel de um servidor ligado](public/assets/painel.png)

- Vanilla, Paper, Fabric, NeoForge e Forge, com o Java certo instalado pelo app
- Jogadores do Bedrock no mesmo mundo, em servidores Paper a partir do Minecraft 1.20.5
- Jogadores, arquivos, plugins, mods, datapacks e backups dentro do app
- Servidor aberto para a internet pelo playit.gg, que precisa de uma conta própria
- O app avisa quando sai uma versão nova

O instalador ainda não tem assinatura digital, então o Windows pode mostrar o aviso do SmartScreen.

## Problemas e ideias

As mudanças saem das [issues](https://github.com/RafaelQuadros1/mcserver/issues/new/choose): conte um problema ou sugira uma ideia. Este repositório não recebe pull requests.

## A página

React, TypeScript, Vite e shadcn/ui. `npm install` e `npm run dev` abrem ela no seu computador.

O painel da página é a interface do próprio app, com um servidor de mentira por trás (pasta `demo`). Depois de mudar as telas do app, `npm run demo` atualiza `public/demo`. Esse comando precisa do repositório do app, que é privado, em `../MCSever`.

## Aviso

O MCServer não é um produto oficial do Minecraft. Não é aprovado pela Mojang ou pela Microsoft, nem associado a elas.
