-- ttyai: site e painel. Idempotente.
alter table admins add column if not exists suspenso boolean not null default false;
create table if not exists mensagens (id bigserial primary key, nome text not null, email text not null, assunto text not null, texto text not null, lida boolean not null default false, em timestamptz not null default now());
create table if not exists baixadas (dia date not null, versao text not null, alvo text not null, n int not null default 1, primary key (dia, versao, alvo));
-- atalhos de pedido guardados no painel
create table if not exists modelos_pedido (id bigserial primary key, titulo text not null, texto text not null, usado int not null default 0, em timestamptz not null default now());
