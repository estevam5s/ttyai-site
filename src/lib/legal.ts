/** Documentos legais da ttyai. [nome](endereço) vira link e `isto` vira código.
 *  Só descreve o que existe hoje: mudou o sistema, mude aqui. Não é parecer jurídico. */
export type Secao = { h: string; p?: string[]; l?: string[] };
export type DocLegal = { slug: string; titulo: string; resumo: string; secoes: Secao[] };
export const LEGAL_DATA = "31 de dezembro de 2026";
export const LEGAL_ISO = "2026-12-31";
const CONTATO = "[página de suporte](/suporte)";
export const LEGAL: DocLegal[] = [
  { slug: "termos", titulo: "Termos de Uso", resumo: "O que esperar do programa e do site, e o que não fazer.", secoes: [
    { h: "1. O que é", p: ["A ttyai é um programa de terminal que conversa com modelos de inteligência artificial e age no seu computador conforme as regras de permissão que você definir. De fábrica, ela pergunta antes de editar arquivos e de rodar comandos. Você pode liberar ou bloquear ações. É mantida por Estevam Souza, pessoa física, no Brasil. É feita sobre o opencode, sem vínculo com quem o mantém."] },
    { h: "2. O programa", p: ["O uso é gratuito e segue a [licença MIT](/legal/licenca). Você decide o que ela pode fazer, em [Permissões](/docs/permissions), e responde pelo uso. Tenha cópia do que é importante antes de deixá-la trabalhar sozinha."] },
    { h: "3. Os modelos", p: ["As respostas vêm do provedor que você escolher, com termos, preço e limites próprios. Modelos erram, inclusive com segurança na voz. Confira antes de usar em produção, em decisão jurídica, médica ou financeira."] },
    { h: "4. O site e o painel", p: ["O site é aberto. O painel é de uso particular e não tem cadastro. Quem recebeu acesso responde pela própria senha e pelos comandos que rodar."] },
    { h: "5. O que não pode", l: ["Usar a ttyai para invadir, derrubar ou enganar.", "Tentar entrar no painel sem autorização ou procurar falhas nele sem combinar antes.", "Baixar os pacotes em massa a ponto de atrapalhar os outros."] },
    { h: "6. Garantia e responsabilidade", p: ["O programa é entregue como está, sem garantia, como diz a licença. Isso não afasta a responsabilidade por dolo ou culpa nem os direitos que a lei brasileira não permite retirar, inclusive os do Código de Defesa do Consumidor, quando se aplicar."] },
    { h: "7. Mudanças, lei e foro", p: ["Mudou o texto, muda a data no topo. Vale a lei brasileira. O foro é o de Florianópolis, Santa Catarina, sem tirar do consumidor o direito de usar o da própria cidade."] } ] },
  { slug: "privacidade", titulo: "Política de Privacidade", resumo: "O que o programa, o site e o painel fazem com dados.", secoes: [
    { h: "1. Quem é responsável", p: [`Estevam Souza, desenvolvedor, pessoa física, no Brasil. Fale pela ${CONTATO}.`] },
    { h: "2. O programa no seu computador", p: ["Conversas, chaves e configuração ficam no seu computador. O que você pede, e os trechos de arquivo que o agente lê, vão direto para o provedor do modelo escolhido, sem passar por nós. A política que vale para esse envio é a do provedor.", "O programa consulta este site para saber se há versão nova. O pedido leva a versão atual e, como em qualquer acesso, o IP. Dá para desligar em [Configuração](/docs/config).", "Os modelos gratuitos que aparecem sem configuração são do OpenCode Zen. Ao usá-los, o pedido passa pelos servidores desse serviço."] },
    { h: "3. Quem visita o site", p: ["O site conta páginas vistas com um medidor próprio, sem cookie e sem identificar a pessoa. O servidor registra IP, horário e endereço pedido, para segurança e para resolver defeitos. Os downloads são somados por dia, sem ligar a ninguém. Base legal: legítimo interesse (LGPD, art. 7º, IX)."] },
    { h: "4. Quem escreve", p: ["Formulário: nome, e-mail, assunto e mensagem, para responder.", "Chat: o que você escrever, os arquivos que mandar e o e-mail, se deixar. Fica no servidor de atendimento do responsável (Chatwoot, na Contabo). Não mande senha, chave nem documento."] },
    { h: "5. Quem usa o painel", l: ["Nome, e-mail e o resumo da senha.", "Sessões e tentativas de login: IP, navegador, data e hora (Marco Civil da Internet, art. 15).", "Registro do que foi feito no painel.", "Conversas e arquivos criados no contêiner da ttyai. Os pedidos seguem para o provedor do modelo em uso; hoje, a NVIDIA."] },
    { h: "6. Com quem os dados passam", p: ["Nada é vendido, usado para anúncio ou para treinar modelo por nós."], l: ["Contabo, empresa alemã: servidor do site e do painel, na Europa.", "Provedor de modelo escolhido por quem usa."] },
    { h: "7. Fora do Brasil", p: ["O servidor fica na Europa e provedores de modelo podem estar em outros países. A transferência segue os arts. 33 a 36 da LGPD."] },
    { h: "8. Por quanto tempo", p: ["Os prazos estão em [Retenção e Descarte](/legal/retencao)."] },
    { h: "9. Seus direitos", p: [`Confirmação, acesso, correção, exclusão e oposição pela ${CONTATO}, com resposta em até 15 dias. Se não ficar satisfeito, procure a [ANPD](https://www.gov.br/anpd).`] } ] },
  { slug: "cookies", titulo: "Política de Cookies", resumo: "O que fica guardado no seu navegador.", secoes: [
    { h: "1. No site", p: ["As páginas públicas não gravam cookie. O tema claro ou escuro e o aviso de que a abertura já tocou ficam no armazenamento do próprio navegador e não são enviados.", "Se você mandar mensagem no chat, o navegador guarda o código da conversa, para continuar de onde parou."] },
    { h: "2. No painel", p: ["São necessários para manter você conectado. Nenhum é de publicidade."], l: ["`ttyai_sessao`: 12 horas.", "`ttyai_sessao_etapa`: a segunda etapa do login, por 10 minutos.", "`ttyai-lateral`: se o menu fica fixo ou solto."] },
    { h: "3. Como apagar", p: ["Limpe os dados do site nas configurações do navegador."] } ] },
  { slug: "lgpd", titulo: "LGPD: como cumprimos", resumo: "Como a Lei Geral de Proteção de Dados é seguida na prática.", secoes: [
    { h: "1. Papéis", p: ["Estevam Souza é o controlador dos dados de contato, de acesso ao painel e dos registros do site. Sobre o que você processa com o programa no seu computador, o controlador é você ou a sua empresa."] },
    { h: "2. Na prática", l: ["Necessidade: baixar e usar não pede conta nem e-mail.", "Transparência: estas páginas dizem o que é tratado e onde fica.", "Segurança: medidas na [Política de Segurança](/legal/seguranca-informacao).", "Prevenção: o pedido `/lgpd` ajuda a mapear dados pessoais no seu projeto. É apoio, não parecer."] },
    { h: "3. Bases legais", l: ["Legítimo interesse: segurança e contagem de audiência.", "Execução de contrato ou procedimentos a pedido da pessoa: responder mensagens e dar acesso ao painel.", "Obrigação legal: guarda dos registros de acesso."] },
    { h: "4. Cuidado com dado de terceiro", p: ["Se o seu projeto tem dado pessoal, mandar um trecho ao modelo é compartilhar esse dado com o provedor. Bloqueie as pastas sensíveis em [Permissões](/docs/permissions) ou use um modelo local."] },
    { h: "5. Encarregado", p: [`Estevam Souza recebe os pedidos pela ${CONTATO} e responde em até 15 dias.`] },
    { h: "6. Incidente", p: ["Se houver risco ou dano relevante, a ANPD e as pessoas afetadas são avisadas em até 3 dias úteis (Resolução CD/ANPD nº 15/2024)."] } ] },
  { slug: "licenca", titulo: "Licença de Uso do Software", resumo: "Licença MIT: o que ela permite e o aviso que precisa ir junto.", secoes: [
    { h: "1. O programa", p: ["A ttyai é distribuída sob a licença MIT. Você pode usar, copiar, mudar e distribuir, inclusive em trabalho pago, desde que mantenha o aviso de autoria. O texto completo está em [De onde vem o código](/origem)."] },
    { h: "2. De quem é o quê", p: ["O motor é do opencode (copyright 2025 opencode). A tradução, os pedidos prontos, o instalador, o site e o painel são de Estevam Souza."] },
    { h: "3. Nome e símbolo", p: ["O nome ttyai e a máscara identificam esta versão. Se publicar uma versão mudada, use outro nome, para ninguém confundir."] },
    { h: "4. Terceiros", p: ["Os nomes de provedores, modelos e serviços citados são dos seus donos e aparecem só para identificar. As skills e os servidores MCP têm licença própria."] } ] },
  { slug: "dados", titulo: "Acordo de Tratamento de Dados", resumo: "Quando o painel trata dados em nome de quem usa.", secoes: [
    { h: "1. Quando vale", p: ["Só para quem tem acesso ao painel e coloca nele um projeto com dados pessoais. No programa instalado no seu computador nós não tratamos nada."] },
    { h: "2. Papéis", p: ["Quem usa é o controlador. Estevam Souza é o operador e guarda os arquivos só para o painel funcionar (LGPD, art. 39)."] },
    { h: "3. Obrigações do operador", l: ["Usar os dados só para essa finalidade.", "Manter sigilo.", "Avisar em até 48 horas depois de confirmar um incidente.", "Ajudar a responder titulares e a ANPD."] },
    { h: "4. Suboperadores", l: ["Contabo: servidor, na Europa.", "NVIDIA: modelo em uso no painel. Quem trocar o modelo troca o fornecedor."] },
    { h: "5. Fim", p: ["Apagado o projeto, ele sai do contêiner na hora e das cópias de segurança em até 14 dias."] } ] },
  { slug: "retencao", titulo: "Política de Retenção e Descarte de Dados", resumo: "Por quanto tempo cada dado fica.", secoes: [
    { h: "1. Prazos", l: ["Mensagens do formulário: 12 meses.", "Conversas do chat: até serem apagadas pelo responsável ou a pedido.", "Sessões e tentativas de login do painel: 6 meses.", "Registro de ações do painel: 12 meses.", "Downloads por dia: sem prazo, porque não têm dado pessoal.", "Conversas e arquivos do painel: até serem apagados por quem usa."] },
    { h: "2. Como é apagado", p: ["Uma limpeza automática roda de hora em hora no banco do site."] },
    { h: "3. Cópias de segurança", p: ["O banco é copiado toda noite e cada cópia dura 14 dias."] },
    { h: "4. No seu computador", p: ["Quem decide é você. `ttyai session delete` apaga uma conversa."] } ] },
  { slug: "sla", titulo: "Acordo de Nível de Serviço (SLA)", resumo: "Disponibilidade e atendimento, sem promessa que não dá para cumprir.", secoes: [
    { h: "1. O que cobre", p: ["O site, os downloads e as respostas do suporte. Como é gratuito, não há porcentagem garantida nem crédito por parada."] },
    { h: "2. Objetivos", l: ["Site e downloads no ar o dia todo.", "Site fora do ar: correção no mesmo dia, sempre que possível.", "Mensagem de suporte: resposta em até 5 dias úteis.", "Pedido sobre dados pessoais: até 15 dias.", "Falha de segurança confirmada: tratada antes de tudo."] },
    { h: "3. Se o site cair", p: ["O programa instalado continua funcionando. Só a instalação e a atualização dependem daqui."] },
    { h: "4. Fora deste acordo", p: ["Provedores de modelo, servidores MCP, a sua internet e parada do fornecedor de servidor."] } ] },
  { slug: "seguranca-informacao", titulo: "Política de Segurança da Informação", resumo: "Como o programa, os downloads e o painel são protegidos.", secoes: [
    { h: "1. No programa", l: ["Ação que altera arquivo ou roda comando passa pelas regras de [permissão](/docs/permissions). De fábrica, editar e rodar comando pedem a sua confirmação; ler o projeto é livre.", "Chaves ficam no seu computador.", "O serviço local só atende na própria máquina, a menos que você mude."] },
    { h: "2. Nos downloads", l: ["Entrega só por HTTPS.", "Código SHA-256 de cada pacote, conferido pelo instalador antes de abrir.", "Os pacotes ainda não têm assinatura da Apple nem da Microsoft. O SHA-256 prova que o arquivo chegou inteiro deste site, não substitui assinatura."] },
    { h: "3. No painel", l: ["Sem cadastro aberto. Senha guardada como resumo (scrypt), com bloqueio depois de 5 erros por e-mail ou 20 por IP em 15 minutos.", "Segunda etapa com chave de segurança, biometria, autenticador ou código de recuperação, para quem ligar.", "A ttyai roda num contêiner separado: sem privilégio de administrador, sem acesso ao Docker, ao banco do site ou aos outros sistemas, e com limite de memória e processador.", "O navegador nunca recebe a senha interna da ttyai: o site confere a sessão e repassa o pedido."] },
    { h: "4. No servidor", l: ["HTTPS, HSTS e política de conteúdo (CSP).", "Entrada no servidor só por chave.", "Cópia de segurança todas as noites."] },
    { h: "5. Achou uma falha?", p: [`Avise pela ${CONTATO} antes de publicar. Você recebe resposta e crédito, se quiser.`] } ] },
];
export const docLegal = (slug: string) => LEGAL.find((d) => d.slug === slug);
