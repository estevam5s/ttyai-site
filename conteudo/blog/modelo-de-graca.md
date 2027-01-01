---
titulo: Usar a ttyai com um modelo sem pagar
data: 2026-12-31
arte: Uma chave gratuita e um minuto
cor: azul
cmd: ttyai models
resumo: O que é de graça, o que não é, e como ligar a chave da NVIDIA.
---
A ttyai não vende modelo. Ela conversa com o que você já tem: uma chave, uma assinatura que aceite login por fora ou um modelo rodando no seu computador.

## Sem configurar nada

Rode `ttyai local baixar`. A ttyai olha quanta memória o computador tem, sugere um modelo que cabe, baixa, confere o arquivo e liga. Não há chave, conta nem limite, e nada do que você escreve sai da máquina.

Até a versão 1.1 apareciam também os modelos gratuitos do OpenCode Zen. O serviço passou a recusar programas que não sejam o opencode, então eles saíram da lista na 1.2.

## Com a chave da NVIDIA

A NVIDIA dá acesso de teste a dezenas de modelos abertos, com limite de pedidos.

1. Crie a chave em [build.nvidia.com](https://build.nvidia.com).
2. Rode `ttyai auth login`, escolha NVIDIA e cole a chave.
3. Dentro da ttyai, use `/modelos` para escolher.

Foi assim que fizemos o primeiro teste da versão 1.0: um arquivo com `a - b` onde deveria ser `a + b`. O Nemotron 3.5 Lightning achou, corrigiu e explicou em cerca de dez segundos.

## No seu computador

Quem já usa o Ollama ou o LM Studio pode continuar com eles: a ttyai encontra o que está aberto. Modelos pequenos erram mais ao usar ferramentas, então prefira os que declaram suporte a isso. O guia completo está em [Modelos no seu computador](/docs/local).

## Quanto custa o resto

Cada provedor tem o próprio preço. Em [Modelos](/modelos) você compara os valores por milhão de tokens, e `ttyai stats` soma o que já foi gasto.
