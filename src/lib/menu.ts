import { Blocks, CalendarClock, ChartColumn, Cpu, Download, Folder, FolderGit2, History, Inbox, LayoutGrid, MessagesSquare, Plug, Settings, ShieldCheck, ShieldQuestion, SquareSlash, SquareTerminal, type LucideIcon } from "lucide-react";
export type ItemMenu = { href: string; label: string; icon: LucideIcon };
const i = (href: string, label: string, icon: LucideIcon): ItemMenu => ({ href: `/painel${href}`, label, icon });
export const MENU: { t: string | null; itens: ItemMenu[] }[] = [
  { t: null, itens: [i("", "Visão geral", LayoutGrid), i("/terminal", "Terminal", SquareTerminal), i("/conversas", "Conversas", MessagesSquare), i("/projetos", "Projetos", FolderGit2), i("/arquivos", "Arquivos", Folder)] },
  { t: "Acompanhar", itens: [i("/aprovacoes", "Aprovações", ShieldQuestion), i("/automacoes", "Automações", CalendarClock), i("/uso", "Uso", ChartColumn)] },
  { t: "Configurar", itens: [i("/modelos", "Modelos", Cpu), i("/comandos", "Comandos", SquareSlash), i("/skills", "Skills", Blocks), i("/mcp", "Servidores MCP", Plug)] },
  { t: "Site", itens: [i("/mensagens", "Mensagens", Inbox), i("/downloads", "Downloads", Download)] },
  { t: "Conta", itens: [i("/historico", "Histórico", History), i("/seguranca", "Segurança", ShieldCheck), i("/ajustes", "Ajustes", Settings)] },
];
export const menuDe = () => MENU;
