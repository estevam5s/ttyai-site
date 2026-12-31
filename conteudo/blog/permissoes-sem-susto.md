---
titulo: Deixe o agente trabalhar sem perder o controle
data: 2026-12-31
arte: Você decide o que ela pode fazer
cor: areia
cmd: git push
resumo: Quatro linhas de configuração para ela perguntar só o que importa.
---
Um agente que roda comandos precisa de limite. Na ttyai, cada ação passa por uma lista de regras: permitir, perguntar ou bloquear. A última regra que combina é a que vale. Desde a 1.1 ela já vem perguntando antes de editar um arquivo e antes de rodar um comando. Ler e procurar no projeto continua livre, menos os arquivos `.env`. As regras servem para liberar o que é rotina e bloquear o que nunca deve acontecer.

```jsonc title="ttyai.jsonc"
{
  "permissions": [
    { "action": "shell", "resource": "*", "effect": "ask" },
    { "action": "shell", "resource": "git status *", "effect": "allow" },
    { "action": "shell", "resource": "npm test *", "effect": "allow" },
    { "action": "shell", "resource": "git push *", "effect": "deny" }
  ]
}
```

Com isso ela consulta o Git e roda os testes sozinha, pergunta antes de qualquer outro comando ou edição e nunca envia nada ao servidor.

## Três hábitos que ajudam

- Trabalhe com o Git limpo. Se não gostar do resultado, `/desfazer` volta a conversa e os arquivos.
- Peça `/planejar` antes de mudança grande. O plano sai sem tocar em nada.
- Não use `--auto` em pasta que tenha segredo ou acesso à produção. Ele aprova tudo o que você não bloqueou.

A lista completa de ações está em [Permissões](/docs/permissions).
