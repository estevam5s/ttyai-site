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

Ao abrir pela primeira vez, aparecem modelos gratuitos do serviço OpenCode Zen, mantido pela equipe do opencode, não por nós. Servem para experimentar. A lista muda, tem limite, e o que você escreve passa pelos servidores deles. Leia as regras do serviço antes de usar em código de trabalho.

## Com a chave da NVIDIA

A NVIDIA dá acesso de teste a dezenas de modelos abertos, com limite de pedidos.

1. Crie a chave em [build.nvidia.com](https://build.nvidia.com).
2. Rode `ttyai auth login`, escolha NVIDIA e cole a chave.
3. Dentro da ttyai, use `/modelos` para escolher.

Foi assim que fizemos o primeiro teste da versão 1.0: um arquivo com `a - b` onde deveria ser `a + b`. O Nemotron 3.5 Lightning achou, corrigiu e explicou em cerca de dez segundos.

## No seu computador

Com LM Studio, Ollama ou llama.cpp nada sai da máquina. Modelos pequenos erram mais ao usar ferramentas: prefira os que declaram suporte a isso. Em [Provedores](/docs/providers) há um exemplo de configuração.

## Quanto custa o resto

Cada provedor tem o próprio preço. Em [Modelos](/modelos) você compara os valores por milhão de tokens, e `ttyai stats` soma o que já foi gasto.
