
A ttyai já vem sabendo programar em [Aft](https://aft-lang.com.br), a linguagem de arquivos `.aft`. Não há nada para configurar: pergunte, ou abra um projeto e peça.

## O que vem dentro

O manual da linguagem está no próprio programa e funciona sem internet: a sintaxe, dezenove assuntos (da concorrência aos agentes de IA), a lista de módulos com assinatura e catorze exemplos que rodam. A ttyai lê o assunto antes de escrever, porque a Aft não é Python com outras palavras.

```bash
ttyai run "explique o laço cycle da Aft com um exemplo"
```

## A documentação inteira

Quando a pasta aberta tem um `aft.toml` ou algum arquivo `.aft`, a ttyai liga sozinha o servidor `aft-docs`, com a [documentação completa](https://aft-lang.com.br/docs/). Ele só lê:

| Ferramenta | Serve para |
|---|---|
| `buscar_docs` e `ler_pagina` | achar e ler qualquer página |
| `modulo` e `buscar_simbolo` | a assinatura e o que faz cada função |
| `palavra`, `comando`, `explicar_erro` | uma palavra da linguagem, um comando, um erro `AFT0000` |
| `exemplos` | programas prontos por assunto |
| `verificar` e `analisar` | conferir um trecho com o compilador de verdade |

Confira com:

```bash
ttyai mcp list
```

Nas pastas sem Aft ele não é ligado, e a ttyai não fala com o site da linguagem.

## Desligar ou trocar

```bash
TTYAI_AFT_DOCS=0 ttyai
```

Para usar outro endereço, ponha o endereço no lugar do `0`. Um servidor chamado `aft-docs` na sua configuração também vale no lugar deste.

## Com a Aft instalada

Se o comando `aft` existe no computador, a ttyai usa o que está instalado: `aft guia` para consultar, `aft check` para conferir, `aft test` para testar. Para instalar:

```bash
pip install aft-language
```

O código conferido por `verificar` vai para aft-lang.com.br. Com a Aft instalada, `aft check` faz o mesmo sem sair do seu computador.
