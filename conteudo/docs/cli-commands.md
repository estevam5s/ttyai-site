
Todo comando aceita `--help` para ver a lista completa de flags, por exemplo `ttyai run --help`. Alguns comandos ligados ao servidor aceitam `--standalone` para rodar um servidor privado ou `--server <url>` para apontar para um servidor específico; consulte a ajuda do comando para ver as flags compatíveis.

## run

Envia uma mensagem e imprime a resposta sem abrir a interface interativa.

```bash
$ ttyai run "Explain this repository"
```

### CI

Em CI, passe uma chave de API do provedor como segredo e use o modo standalone para que o servidor privado a receba.
Por exemplo, este job do GitHub Actions revisa o checkout do repositório:

```yaml
name: ttyai review
on: [pull_request]

jobs:
  review:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - run: curl -fsSL https://ttyai.77-216-203-35.sslip.io/instalar.sh | bash && echo "$HOME/.ttyai/bin" >> "$GITHUB_PATH"
      - run: ttyai run --standalone --model anthropic/claude-sonnet-5-5 "Review this repository for correctness and summarize any issues."
        env:
          ANTHROPIC_API_KEY: ${{ secrets.ANTHROPIC_API_KEY }}
```

Escolha um modelo.

```bash
$ ttyai run --model anthropic/claude-sonnet-5-5 "Refactor parseToken"
```

Continue a última sessão.

```bash
$ ttyai run --continue "Now handle the expired case"
```

Para usar a saída em scripts, gere um objeto JSON por linha.

```bash
$ ttyai run --format json "List the TODO comments"
```

Anexe arquivos à mensagem.

```bash
$ ttyai run --file src/server.ts --file src/client.ts "Review these for bugs"
```

Execute com um agente específico.

```bash
$ ttyai run --agent build "Fix the failing test"
```

Continue uma sessão específica.

```bash
$ ttyai run --session ses_4f2a1c "Check edge cases"
```

Aprove automaticamente permissões que não são explicitamente negadas.

```bash
$ ttyai run --auto "Fix the failing test"
```

Crie a sessão como arquivada, para que execuções de script ou de CI fiquem fora das listas de sessões e da caixa de entrada. A sessão continua existindo: `ttyai session list` a inclui, e você pode abri-la pelo ID.

```bash
$ ttyai run --archived "Review this diff"
```

Veja todos os subcomandos e flags.

```bash
$ ttyai run --help
```

## mini

Inicia a interface interativa mínima em vez da TUI em tela cheia.

```bash
$ ttyai mini
```

Continue a última sessão.

```bash
$ ttyai mini --continue
```

Comece com um modelo e um prompt inicial.

```bash
$ ttyai mini --model anthropic/claude-sonnet-5-5 --prompt "Summarize this repository"
```

Continue uma sessão específica.

```bash
$ ttyai mini --session ses_4f2a1c
```

Veja todos os subcomandos e flags.

```bash
$ ttyai mini --help
```

## session

Gerencia sessões.

```bash
$ ttyai session list
```

Limite a lista e imprima JSON.

```bash
$ ttyai session list --max-count 20 --format json
```

Exclua uma sessão e as sessões filhas dela.

```bash
$ ttyai session delete ses_9c1b08
```

Exporte os dados da sessão como JSON.

```bash
$ ttyai session export ses_4f2a1c
```

Oculte dados sensíveis de transcrição e de arquivos ao exportar.

```bash
$ ttyai session export ses_4f2a1c --sanitize
```

Importe dados de sessão de um arquivo JSON ou URL.

```bash
$ ttyai session import session.json
```

Importe para um diretório específico.

```bash
$ ttyai session import session.json --directory ~/code/project
```

Veja todos os subcomandos e flags.

```bash
$ ttyai session --help
```

## auth

Gerencia provedores de IA e credenciais.

```bash
$ ttyai auth list
```

Liste-os como JSON.

```bash
$ ttyai auth list --format json
```

Entre em um provedor.

```bash
$ ttyai auth login anthropic
```

Entre com um método de autenticação específico.

```bash
$ ttyai auth login anthropic --method key
```

Saia de uma conta salva.

```bash
$ ttyai auth logout anthropic work
```

Troque a conta ativa de uma integração.

```bash
$ ttyai auth switch anthropic work
```

Exporte as credenciais salvas e importe-as em outra máquina. O arquivo contém segredos.

```bash
$ ttyai auth export anthropic > credentials.json
$ ttyai auth import credentials.json
```

Veja todos os subcomandos e flags.

```bash
$ ttyai auth --help
```

## models

Lista todos os modelos disponíveis.

```bash
$ ttyai models
```

Veja todos os subcomandos e flags.

```bash
$ ttyai models --help
```

## mcp

Gerencia servidores MCP (Model Context Protocol).

```bash
$ ttyai mcp list
```

Adicione um servidor remoto.

```bash
$ ttyai mcp add context7 --url https://mcp.context7.com/mcp
```

Adicione um servidor local à configuração global.

```bash
$ ttyai mcp add everything --global -- npx -y @modelcontextprotocol/server-everything
```

Adicione um servidor local com uma variável de ambiente.

```bash
$ ttyai mcp add everything --env LOG_LEVEL=debug -- npx -y @modelcontextprotocol/server-everything
```

Adicione um servidor remoto com um cabeçalho.

```bash
$ ttyai mcp add context7 --url https://mcp.context7.com/mcp --header CONTEXT7_API_KEY=secret
```

Autentique-se em um servidor remoto compatível com OAuth.

```bash
$ ttyai mcp auth sentry
```

Remova as credenciais OAuth armazenadas de um servidor.

```bash
$ ttyai mcp logout sentry
```

Veja todos os subcomandos e flags.

```bash
$ ttyai mcp --help
```

## plugin

Gerencia plugins.

```bash
$ ttyai plugin list
```

Inclua plugins de servidor integrados.

```bash
$ ttyai plugin list --builtin
```

Instale um plugin e adicione-o à configuração global.

```bash
$ ttyai plugin add @example/ttyai-tui
```

Procure atualizações de plugins distribuídos como pacotes.

```bash
$ ttyai plugin check
```

Atualize plugins distribuídos como pacotes.

```bash
$ ttyai plugin update
```

Remova um plugin da configuração global.

```bash
$ ttyai plugin remove @example/ttyai-tui
```

Veja todos os subcomandos e flags.

```bash
$ ttyai plugin --help
```

## stats

Mostra estatísticas de uso compartilháveis.

```bash
$ ttyai stats
```

Mostre os últimos 7 dias.

```bash
$ ttyai stats --days 7
```

Mostre o uso por modelo.

```bash
$ ttyai stats --models
```

Mostre detalhes de custo e tokens.

```bash
$ ttyai stats --cost
```

Imprima JSON em vez de um relatório.

```bash
$ ttyai stats --json
```

Mostre apenas o projeto atual.

```bash
$ ttyai stats --project .
```

Veja todos os subcomandos e flags.

```bash
$ ttyai stats --help
```

## serve

Inicia a API e o servidor web. Consulte [Web](https://opencode.ai/docs/cli/web).

```bash
$ ttyai serve
```

Escute em todas as interfaces em uma porta fixa.

```bash
$ ttyai serve --hostname 0.0.0.0 --port 4096
```

Permita um cliente de navegador de outra origem.

```bash
$ ttyai serve --cors https://app.example.com
```

Veja todos os subcomandos e flags.

```bash
$ ttyai serve --help
```

## pair

Imprime links de uso único, além de um QR code do primeiro, que conectam um navegador ou
app ao servidor. Os links expiram após 5 minutos e funcionam uma vez.

```bash
$ ttyai pair
```

Use uma URL externa nos links.

```bash
$ ttyai pair --url https://dev.example.com
```

Faça o pareamento de qualquer lugar por um endereço remoto do OpenTunnel. Isso expõe
o servidor à internet, então na primeira vez que ativa o acesso remoto ele explica
isso e pede que você aceite. Consulte [Acesso remoto](https://opencode.ai/docs/cli/web#remote-access).

```bash
$ ttyai pair --remote
```

Aceite sem prompt, por exemplo em um script sem terminal.

```bash
$ ttyai pair --remote --yes
```

Veja todos os subcomandos e flags.

```bash
$ ttyai pair --help
```

## service

Gerencia o servidor em segundo plano. Consulte [Web](https://opencode.ai/docs/cli/web).

```bash
$ ttyai service start
```

Reinicie-o.

```bash
$ ttyai service restart
```

Mostre o status dele.

```bash
$ ttyai service status
```

Pare-o.

```bash
$ ttyai service stop
```

Leia uma configuração.

```bash
$ ttyai service get hostname
```

Defina uma configuração.

```bash
$ ttyai service set hostname 0.0.0.0
```

Permita uma origem CORS extra.

```bash
$ ttyai service set cors https://app.example.com
```

Passe uma variável de ambiente ao processo do servidor.

```bash
$ ttyai service set env TTYAI_LOG_LEVEL DEBUG
```

Redefina uma configuração para o padrão.

```bash
$ ttyai service unset hostname
```

Veja todos os subcomandos e flags.

```bash
$ ttyai service --help
```

## reload

Recarrega a configuração sem reiniciar o servidor. As sessões em execução passam a usar os serviços atualizados na transição para a próxima etapa.

```bash
$ ttyai reload
```

## api

Faz uma requisição ao servidor em execução.

```bash
$ ttyai api GET /api/session
```

Chame um ID de operação com um parâmetro de consulta.

```bash
$ ttyai api session.list --param limit=10
```

Envie um corpo JSON.

```bash
$ ttyai api session.create --data '{"title": "New session"}'
```

Adicione um cabeçalho de requisição.

```bash
$ ttyai api GET /api/session -H "accept: application/json"
```

Veja todos os subcomandos e flags.

```bash
$ ttyai api --help
```

## acp

Inicia um servidor Agent Client Protocol por stdin e stdout para integrações com editores. Ele roda até o cliente fechar a conexão.

```bash
$ ttyai acp
```

Veja todos os subcomandos e flags.

```bash
$ ttyai acp --help
```

## debug

Oferece ferramentas de depuração e solução de problemas.

```bash
$ ttyai debug agents
```

Liste as fontes de configuração.

```bash
$ ttyai debug config
```

Grave um snapshot de heap do servidor em segundo plano em execução e imprima o caminho dele.

```bash
$ ttyai debug heap-dump
```

Grave o snapshot em um diretório à sua escolha.

```bash
$ ttyai debug heap-dump --directory ./snapshots
```

Mostre os caminhos globais.

```bash
$ ttyai debug paths
```

Imprima um único caminho.

```bash
$ ttyai debug paths db
```

Veja todos os subcomandos e flags.

```bash
$ ttyai debug --help
```

## upgrade

Atualiza a ttyai, sem precisar instalar de novo. `ttyai update` e `ttyai atualizar` fazem o mesmo.

```bash
$ ttyai upgrade
```

Quem instalou pelo site vê o download com barra, velocidade e tempo que falta. O pacote é conferido com o código SHA-256, o programa novo é testado antes de o comando terminar, e a tela mostra o que mudou. Se algo falhar, a versão que você usava continua no lugar.

Só saber se há versão nova:

```bash
$ ttyai upgrade --check
```

Ir para uma versão escolhida, também para voltar atrás:

```bash
$ ttyai upgrade 1.4.0
```

Quem instalou por um gerenciador de pacotes pode dizer qual:

```bash
$ ttyai upgrade --method bun
```

## saude

Examina o que costuma dar problema e diz o que fazer em cada caso: cópias repetidas no PATH, versão, terminal, Git, disco, memória, modelos locais, chaves e o serviço. Só lê, e nunca mostra o valor de uma chave. `ttyai doctor` faz o mesmo.

```bash
$ ttyai saude
$ ttyai saude --json
```

## novidades

Mostra o que mudou na versão instalada. `--todas` mostra as anteriores.

```bash
$ ttyai novidades --todas
```

## efeitos

Troca o desenho de fundo da tela inicial: `chuva`, `estrelas`, `brasas`, `ondas` ou `nenhum`. Dentro da ttyai, `/efeito` passa para o próximo e `/animacoes` desliga todo movimento.

```bash
$ ttyai efeitos
$ ttyai efeitos estrelas
$ ttyai efeitos ver
```

## uninstall

Interrompe os serviços em segundo plano, remove o cache global e desinstala o ttyai. Preserva os dados de sessão, a configuração e o estado.

```bash
$ ttyai uninstall
```

Veja o que seria removido.

```bash
$ ttyai uninstall --dry-run
```

Veja todos os subcomandos e flags.

```bash
$ ttyai uninstall --help
```
