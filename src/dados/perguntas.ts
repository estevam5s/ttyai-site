export const PERGUNTAS: [string, [string, string][]][] = [
  ["Preço e modelos", [
    ["A ttyai é paga?", "Não. O programa é gratuito e tem código aberto, com licença MIT. O que pode custar é o modelo, cobrado pelo provedor que você escolher."],
    ["Preciso de uma chave para experimentar?", "Não. O comando ttyai local baixar traz um modelo que roda no seu computador, sem chave e sem conta. Ele é mais fraco que os da nuvem: serve para perguntas, textos e tarefas pequenas."],
    ["Posso usar minha assinatura do ChatGPT, do Claude ou do Copilot?", "Depende de cada serviço. A tela de conexão mostra quais aceitam login. Alguns provedores restringem o uso da assinatura fora dos aplicativos deles: confira as regras antes."],
    ["Funciona sem internet?", "Funciona com modelo local. A ttyai baixa e liga um com ttyai local, e também conversa com o Ollama e o LM Studio. A qualidade depende do modelo e do computador."],
  ]],
  ["Seus dados", [
    ["O meu código passa pelo servidor de vocês?", "Não. O programa fala direto com o provedor do modelo. Este site só recebe o pedido de download e a pergunta se há versão nova."],
    ["Onde ficam as conversas e as chaves?", "No seu computador, em ~/.local/share/ttyai. Quem apaga é você."],
    ["Ela pode apagar meus arquivos?", "Só se você deixar. Ela pergunta antes de editar um arquivo e antes de rodar um comando, e também para ler arquivos .env. Em Permissões você define o que ela faz sozinha, o que pergunta e o que nunca faz. O /desfazer volta os arquivos alterados pela última mensagem."],
  ]],
  ["Origem", [
    ["Qual a diferença para o opencode?", "O motor é o mesmo. A ttyai acrescenta o português, os pedidos prontos, a marca, o instalador próprio e o terminal web. Se você prefere inglês e o aplicativo de mesa, use o opencode."],
    ["Quem mantém?", "Estevam Souza, desenvolvedor de Florianópolis. Não é uma empresa e não há equipe de plantão."],
    ["Posso ter as duas instaladas?", "Pode. Os programas, as pastas e as configurações têm nomes diferentes."],
  ]],
  ["Problemas", [
    ["O terminal diz que não conhece ttyai", "Abra uma janela nova do terminal. Se continuar, confira se ~/.ttyai/bin está no PATH."],
    ["O Windows ou o macOS bloqueou o programa", "Os pacotes ainda não têm assinatura paga. Em Instalar está o que fazer em cada sistema e como conferir o código SHA-256."],
    ["O modelo não edita os arquivos", "Nem todo modelo sabe usar ferramentas. Na página do provedor, marque \"Só os que usam ferramentas\"."],
  ]],
];
