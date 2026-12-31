---
titulo: A ttyai chegou, em português
data: 2026-12-31
arte: A ttyai 1.0 está no ar
cor: laca
cmd: ttyai
resumo: Um agente de IA para o terminal com a interface, os comandos e a documentação em português do Brasil.
---
A ttyai é um agente de IA que roda no terminal. Você abre a pasta do projeto, escreve o que precisa e ela lê os arquivos, edita, roda os testes e mostra o que mudou. De fábrica ela trabalha sem parar para perguntar; se preferir confirmar cada passo, [duas regras](/blog/permissoes-sem-susto) resolvem.

## O que veio na 1.0

- Interface, ajuda e mensagens em português. São mais de 1.600 textos traduzidos.
- Os comandos com barra aceitam os dois idiomas: `/sessoes` e `/sessions`, `/desfazer` e `/undo`.
- 29 pedidos prontos, de `/revisar` a `/lgpd`. Eles já levam a instrução completa, para você não repetir o mesmo texto todo dia.
- Doze pacotes: macOS, Windows e Linux, em processadores Intel, AMD e ARM, com versões para máquina antiga e para Alpine.
- Terminal pelo navegador, para quem instala a ttyai no próprio servidor.

## Sobre o que ela foi feita

A base é o [opencode](https://github.com/anomalyco/opencode), projeto de código aberto com licença MIT. O motor, as ferramentas e a tela do terminal vêm de lá. O que fizemos está em [De onde vem o código](/origem), item por item.

## O que ainda falta

- As opções comuns do `--help`, como `--version`, ainda aparecem em inglês.
- Não há aplicativo de mesa nem pacote no Homebrew ou no winget. A instalação é pelo comando ou baixando o arquivo.
- Os pacotes não têm assinatura da Apple nem da Microsoft. O instalador confere o código SHA-256 de cada um, e o sistema pode pedir confirmação na primeira vez.

Para começar, [instale](/instalar) e rode `ttyai` na pasta de um projeto.
