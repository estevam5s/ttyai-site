
A CLI carrega automaticamente os plugins configurados em `ttyai.json(c)` que disponibilizam um componente para a TUI. Para saber como
criar plugins, consulte [Criar plugins](/docs/build/plugins). Você não precisa adicionar o mesmo pacote a `cli.json`. A CLI
obtém a lista de plugins ativos do servidor ttyai conectado, então isso também funciona quando o servidor é remoto.

Use `cli.json` para plugins exclusivos da CLI. Esses plugins rodam localmente no terminal e continuam ativos quando a CLI se conecta
a um servidor remoto:

```json title="cli.json"
{
  "plugins": [
    "ttyai.example",
    "ttyai.example@1.0.0",
    "@example/ttyai-tui",
    "@example/ttyai-tui@1.0.0",
    "./plugins/status",
    "../plugins/status",
    "/home/user/plugins/status",
    "file:///home/user/plugins/status"
  ]
}
```

As entradas são processadas em ordem. Prefixe um ID ou curinga com `-` para desativar os plugins correspondentes:

```json title="cli.json"
{
  "plugins": ["*", "-ttyai.notifications", "-team.*"]
}
```

Para definir as opções de um plugin, use um objeto:

```json title="cli.json"
{
  "plugins": [
    {
      "package": "@example/ttyai-tui",
      "options": {
        "compact": true
      }
    }
  ]
}
```

O ttyai também descobre plugins no diretório de configuração global e nos diretórios `.ttyai` do projeto. Cada plugin usa
a mesma estrutura de um pacote publicado, com os pontos de entrada do servidor e da TUI juntos.

```text title="Plugin discovery paths"
<global-config>/plugins/status/index.ts
<global-config>/plugins/status/tui.ts
<project>/.ttyai/plugins/status/index.ts
<project>/.ttyai/plugins/status/tui.ts
```

Os plugins descobertos podem importar `@opencode/plugin/tui` diretamente; o ttyai resolve o pacote em tempo de execução. Consulte
[Criar plugins de TUI](/docs/build/plugins/cli) para ver exemplos.
