import { BookOpen, Bot, CalendarClock, CheckSquare, Clapperboard, Eye, FilePen, FilePlus2, FolderGit2, Globe, HelpCircle, Image, ListTree, Network, Puzzle, Replace, Search, SquareTerminal, Undo2, Workflow, type LucideIcon } from "lucide-react";
export type Fer = { n: string; t: string; d: string; i: LucideIcon; p: string; doc: string };
/** `p` é o nome usado nas permissões. */
export const FERRAMENTAS: Fer[] = [
  { n: "read", t: "Ler", d: "Arquivos, pastas, imagens e PDF", i: Eye, p: "read", doc: "tools" }, { n: "edit", t: "Editar", d: "Troca um trecho exato do arquivo", i: FilePen, p: "edit", doc: "tools" },
  { n: "write", t: "Criar", d: "Escreve arquivos novos", i: FilePlus2, p: "edit", doc: "tools" }, { n: "patch", t: "Aplicar patch", d: "Várias mudanças de uma vez", i: Replace, p: "edit", doc: "tools" },
  { n: "shell", t: "Terminal", d: "Roda comandos e testes", i: SquareTerminal, p: "shell", doc: "tools" }, { n: "grep", t: "Buscar no texto", d: "Expressões em todo o projeto", i: Search, p: "grep", doc: "tools" },
  { n: "glob", t: "Achar arquivos", d: "Pelo nome ou pelo tipo", i: ListTree, p: "glob", doc: "tools" }, { n: "websearch", t: "Pesquisar na web", d: "Com o buscador que você ligar", i: Globe, p: "websearch", doc: "websearch" },
  { n: "todowrite", t: "Lista de tarefas", d: "Mostra o que falta no trabalho", i: CheckSquare, p: "todowrite", doc: "tools" }, { n: "question", t: "Perguntar", d: "Tira a dúvida com você antes", i: HelpCircle, p: "question", doc: "tools" },
  { n: "subagent", t: "Outros agentes", d: "Divide o trabalho em paralelo", i: Bot, p: "subagent", doc: "agents" }, { n: "skill", t: "Skills", d: "Carrega instruções sob medida", i: Puzzle, p: "skill", doc: "skills" },
  { n: "mcp", t: "MCP", d: "Fala com serviços de fora", i: Network, p: "mcp", doc: "mcp-servers" }, { n: "generate_image", t: "Gerar imagem", d: "Com um modelo de imagem", i: Image, p: "generate_image", doc: "tools" },
  { n: "automation", t: "Automações", d: "Tarefas com hora marcada", i: CalendarClock, p: "automation", doc: "tools" }, { n: "worktree", t: "Worktrees", d: "Mudanças em cópias separadas", i: FolderGit2, p: "shell", doc: "cli-tui" },
  { n: "undo", t: "Desfazer", d: "Volta os arquivos ao ponto anterior", i: Undo2, p: "", doc: "snapshots" }, { n: "references", t: "Referências", d: "Outras pastas e repositórios", i: BookOpen, p: "read", doc: "references" },
  { n: "acp", t: "No editor", d: "Zed e outros, pelo protocolo ACP", i: Workflow, p: "", doc: "cli-acp" }, { n: "generate_video", t: "Gerar vídeo", d: "Com um modelo de vídeo", i: Clapperboard, p: "generate_video", doc: "models" },
];
