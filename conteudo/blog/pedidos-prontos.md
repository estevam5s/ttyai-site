---
titulo: 29 pedidos prontos para não escrever a mesma coisa duas vezes
data: 2026-12-31
arte: Digite uma barra e escolha
cor: verde
cmd: /revisar
resumo: Como funcionam os comandos com barra da ttyai e como criar os seus.
---
Quem usa IA para programar acaba repetindo o mesmo texto: "revise, mas aponte só o que importa", "não mexa nos testes", "rode de novo no fim". Os pedidos com barra guardam isso.

## Como usar

Digite `/` e a lista aparece. Continue escrevendo para filtrar e aperte Enter.

```text
/revisar
/explicar src/pagamentos.ts
/corrigir o total fica errado quando há desconto
/lgpd
```

O que vem depois do nome entra no pedido. Sem nada, cada um tem um comportamento próprio: `/revisar` olha o que está sem commit, `/explicar` fala do projeto inteiro.

## O que há dentro de um pedido

Nada escondido. Este é o texto do `/testar`:

> Descubra como este projeto roda os testes e rode-os. Se algo falhar, ache a causa antes de mexer. Conserte o código, não o teste, a não ser que o teste esteja errado, e diga por quê. No fim, rode de novo e mostre o resultado.

O texto de cada um está na [página dele](/comandos).

## Criar o seu

Um arquivo Markdown em `.ttyai/commands/` vira um comando com o mesmo nome:

```markdown title=".ttyai/commands/nota.md"
---
description: escreve a nota da reunião
---

Transforme em ata, com decisões, donos e prazos: $ARGUMENTS
```

Agora `/nota` existe nesse projeto. Para valer em todos, use `~/.config/ttyai/commands/`. A página [Comandos](/docs/commands) mostra o resto.
