import n from "@/dados/numeros.json";
export const NUM = n;
export const TOPO = [["/comecar", "Começar"], ["/comandos", "Comandos", String(n.comandos + n.barra)], ["/modelos", "Modelos", String(n.provedores)], ["/skills", "Skills"]] as const;
export const RECURSOS: [string, [string, string, string][]][] = [
  ["Usar", [["/instalar", "Instalar", "macOS, Windows, Linux e contêiner."], ["/docs", "Documentação", "Configuração, permissões, agentes e mais."], ["/atalhos", "Atalhos", "Tudo o que dá para fazer sem mouse."], ["/ferramentas", "Ferramentas", "O que o agente pode usar no seu projeto."]]],
  ["Ampliar", [["/mcp", "Servidores MCP", "Ligue GitHub, banco, navegador e outros."], ["/temas", "Temas", "Troque as cores do terminal."], ["/remoto", "Usar de longe", "O terminal da ttyai pelo navegador."], ["/contribuir", "Contribuir", "Aponte erros e melhore a tradução."]]],
  ["Ler", [["/blog", "Blog", "Guias curtos e notícias da ttyai."], ["/novidades", "Novidades", "O que mudou em cada versão."], ["/perguntas", "Perguntas", "Preço, dados, origem do código."], ["/suporte", "Suporte", "Fale com quem faz."]]],
];
export const RODAPE: [string, [string, string][]][] = [
  ["Navegação", [["/comandos", "Comandos"], ["/modelos", "Modelos"], ["/skills", "Skills"], ["/mcp", "Servidores MCP"], ["/temas", "Temas"], ["/instalar", "Instalar"], ["/blog", "Blog"]]],
  ["Sobre", [["/sobre", "Sobre a ttyai"], ["/origem", "De onde vem o código"], ["/perguntas", "Perguntas frequentes"], ["/suporte", "Fale com a gente"], ["/novidades", "Novidades"], ["/contribuir", "Contribuir"]]],
  ["Recursos", [["/docs", "Documentação"], ["/atalhos", "Atalhos"], ["/ferramentas", "Ferramentas"], ["/remoto", "Usar de longe"], ["/docs/permissions", "Permissões"], ["/docs/config", "Configuração"]]],
];
