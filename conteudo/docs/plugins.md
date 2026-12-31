
Adicione pacotes publicados, pacotes versionados, pacotes com escopo ou diretórios locais de plugins a `ttyai.json(c)`.

## Configurar

```jsonc title="ttyai.jsonc"
{
  "$schema": "https://opencode.ai/config.json",
  "plugins": [
    "ttyai-acme-plugin",
    "ttyai-acme-plugin@1.2.0",
    "@acme/ttyai-plugin",
    "./plugins/local",
    "../shared/plugin",
    "/absolute/path/plugin",
    "file:///home/me/plugins/local",
    {
      "package": "@acme/ttyai-plugin",
      "options": {
        "agent": "reviewer",
        "strict": true,
      },
    },
  ],
}
```

Caminhos relativos são resolvidos a partir do arquivo de configuração que contém a entrada.

Os caminhos locais configurados precisam ser diretórios. Um caminho para um único arquivo é ignorado. Consulte [Carregamento](/docs/build/plugins#load) para
saber como o ttyai encontra cada parte em um diretório.

Os arrays de plugins dos arquivos de configuração aplicáveis são processados da menor para a maior precedência, sem que um substitua o outro.

```text
~/.config/ttyai/ttyai.jsonc
./ttyai.jsonc
./.ttyai/ttyai.jsonc
```

## Descoberta

O ttyai também carrega os arquivos `.ts` e `.js` e os diretórios de pacotes de plugins que estão diretamente dentro de
cada diretório `.ttyai/plugins/` encontrado.

```text
.ttyai/
└── plugins/
    ├── concise.ts
    ├── reviewer.js
    └── acme-package/
```

Plugins globais usam o mesmo layout de descoberta no diretório de configuração do ttyai.

```text
~/.config/ttyai/plugins/
```

Um diretório `plugins/` ao lado de um `ttyai.json(c)` na raiz do projeto não é descoberto automaticamente; configure os diretórios de plugin
dele explicitamente ou mova-o para `.ttyai/`.

```jsonc title="ttyai.jsonc"
{
  "plugins": ["./plugins/local"]
}
```

## Controle

As entradas de plugin são processadas em ordem. Prefixe um ID ou curinga com `-` para desativá-lo, use `*` para todos os plugins e
use `.*` para corresponder a um prefixo de ID. Um ID posterior reativa um plugin.

```jsonc title="ttyai.jsonc"
{
  "plugins": ["*", "-ttyai.provider.*", "ttyai.provider.openai", "-acme.reviewer"]
}
```

Para desativar o aviso adicionado a novos forks, adicione `"-ttyai.fork-notice"` a `plugins`.

Dois plugins integrados ignoram remoções para que um repositório não consiga desligar a
aplicação de [políticas](/docs/policies): `ttyai.config.policy` e
`ttyai.provider.ttyai`, a conexão do Console que entrega a política da
organização.

## Gerenciar

Use a CLI para instalar, listar, verificar, atualizar ou remover plugins distribuídos como pacotes e instalados globalmente.

```sh
ttyai plugin add ttyai-acme-plugin@1.2.0
ttyai plugin list
ttyai plugin list --builtin
ttyai plugin check
ttyai plugin update
ttyai plugin update ttyai-acme-plugin
ttyai plugin remove ttyai-acme-plugin@1.2.0
```

`plugin check` procura atualizações de plugins distribuídos como pacotes, sejam eles de servidor, exclusivos da GUI ou exclusivos da TUI.
`plugin update` atualiza todos os pacotes desatualizados. Indique um pacote configurado para verificar ou atualizar só aquele pacote.
Plugins locais e pacotes fixados em uma revisão exata são ignorados.

Um pacote é atualizado automaticamente quando a configuração indica o que acompanhar: `name@latest`, um intervalo de versões como `name@^1.2.0`,
`name@~1.2.0`, `name@1.x` ou `name@>=1.2.0 <2`, um branch Git como `github:acme/plugin#main`, ou uma faixa `semver:` do Git.
O ttyai verifica na inicialização e a cada 24 horas, instala uma versão mais nova e a recarrega. Uma faixa só avança para versões
dentro dela. Se a nova versão falhar ao carregar, a anterior continua rodando e permanece instalada.

Um nome simples (`name`) ou repositório (`github:acme/plugin`) permanece na versão instalada. Isso também vale para outras tags npm como
`name@next` e tags Git. `plugin check` ainda relata as atualizações deles e `plugin update` as instala. Versões exatas e
hashes de commit ficam fixos.

A instalação de pacotes aceita nomes npm com versões, tags ou faixas, além de especificações de pacote Git compatíveis com npm.
Repositórios Git podem usar atalhos de hospedagem, HTTPS ou SSH, incluindo repositórios privados disponíveis pelas suas credenciais
Git existentes.

```sh
ttyai plugin add @acme/ttyai-plugin@latest
ttyai plugin add github:acme/ttyai-plugin
ttyai plugin add git+ssh://git@github.com/acme/ttyai-plugin.git#main
ttyai plugin add 'github:acme/plugins#main::path:packages/ttyai-plugin'
```

Branches, tags, hashes de commit completos e os seletores `::path:` de subdiretório de repositório do npm são compatíveis. Configure
caminhos locais diretamente; alvos de tarball e alias npm não são aceitos por `plugin add`.

## Recarregar

O ttyai recarrega automaticamente as alterações nos diretórios de configuração monitorados. Ao iniciar, o servidor carrega de imediato os plugins de pacotes em cache,
instala pacotes ausentes em segundo plano e verifica plugins npm e Git não fixados em busca de atualizações. Versões npm exatas e
hashes completos de commit Git ficam fixos. Mudanças em dependências locais não monitoradas
ainda podem exigir reiniciar o ttyai.

```sh
touch .ttyai/plugins/concise/index.ts
ttyai service restart
```

## Desktop

Um plugin que exporta `./gui-experimental` também adiciona painéis, comandos ou configurações ao ttyai Desktop. O app carrega
plugins do servidor em que roda, então configure o plugin no seu `ttyai.json(c)` global para usá-lo em todas as janelas.

```jsonc title="~/.config/ttyai/ttyai.jsonc"
{
  "plugins": ["ttyai-acme-plugin"],
}
```

**Settings > Extensions > Plugins** os lista quando o servidor do próprio app está selecionado. O botão de um plugin desliga apenas
a interface dele no desktop, e **Reload** o carrega de novo depois de uma falha. Para desligar o plugin inteiro, adicione `-` e o ID dele a
`plugins`, por exemplo `"-acme"`.

## Terminal

Plugins exclusivos da TUI têm configuração separada e continuam ativos mesmo que você se conecte a um servidor remoto.

```json title="cli.json"
{
  "plugins": ["ttyai-acme-cli"]
}
```

<Card title="Build a plugin" href="/build/plugins">
  Crie plugins que adicionam ferramentas, hooks, integrações, comandos, agentes e outros comportamentos.
</Card>
