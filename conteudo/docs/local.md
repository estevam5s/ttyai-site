
A ttyai baixa modelos abertos e roda no seu computador. Não precisa de chave, de conta nem de internet depois de baixar.

## Comece com um comando

```bash
ttyai local baixar
```

Ela mede a memória livre e sugere um modelo que cabe com folga. Depois de baixar, o modelo aparece em `/modelos`, no grupo **Neste computador**.

Para ver o que já está aqui e o que caberia:

```bash
ttyai local
```

## Os comandos

| Comando | O que faz |
|---|---|
| `ttyai local` | Lista os modelos baixados e os que cabem neste computador |
| `ttyai local baixar [modelo]` | Baixa. Sem nome, sugere pelo tamanho da memória |
| `ttyai local buscar <texto>` | Procura modelos no Hugging Face |
| `ttyai local testar [modelo]` | Faz uma pergunta e mede a velocidade |
| `ttyai local apagar <modelo>` | Apaga do disco |
| `ttyai local motor` | Instala ou atualiza o motor, o llama.cpp |

## Que tamanho escolher

Um modelo precisa caber na memória junto com o resto do que está aberto. Como regra, o arquivo deve ter no máximo metade da memória do computador.

| Memória | Arquivo do modelo | Serve para |
|---|---|---|
| 8 GB | até 3 GB | Perguntas, resumos e textos curtos |
| 16 GB | até 8 GB | Explicar código e mudanças pequenas |
| 32 GB ou mais | até 18 GB | Trabalhar no projeto com ferramentas |

Modelos menores que 4 GB erram com frequência ao usar ferramentas. Para editar um projeto inteiro, um modelo maior ou da nuvem dá resultado melhor.

## Junto com a Batuta

A [Batuta](https://batuta.77-216-203-35.sslip.io) também baixa modelos. Os dois programas usam a mesma pasta: o que um baixa, o outro encontra, sem baixar de novo.

## Com o Ollama

Se o Ollama estiver aberto, os modelos dele entram na lista sozinhos. Nada precisa ser configurado.

## Onde ficam os arquivos

Os modelos ficam na pasta de dados da ttyai ou, quando a Batuta já tem uma, na dela. Para usar outro lugar, como um disco externo, defina a variável antes de abrir:

```bash
export TTYAI_LOCAIS=/caminho/da/pasta
```

## Segurança

O motor só atende no próprio computador, em `127.0.0.1`, com uma senha criada a cada vez que ele liga. Todo arquivo vem por HTTPS e tem o SHA-256 conferido antes de ser usado.

## Se algo der errado

- **Demora na primeira resposta.** O modelo está sendo carregado na memória. As próximas são mais rápidas.
- **O computador ficou lento.** O modelo é grande demais. Escolha um menor em `ttyai local`.
- **O modelo não edita arquivos.** Ele não sabe usar ferramentas. Procure outro com `ttyai local buscar`.
