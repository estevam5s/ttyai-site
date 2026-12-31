# A ttyai do servidor. Parte da imagem da Estação, que já tem git, node, python, gh e ripgrep, e só acrescenta o programa.
FROM estacao:1
USER root
COPY --chmod=755 ttyai /usr/local/lib/ttyai/ttyai
COPY --chmod=755 ttyai-atalho.sh /usr/local/bin/ttyai
COPY --chmod=755 entrada.sh /usr/local/bin/entrada-ttyai
ENV HOME=/dados/casa XDG_CONFIG_HOME=/dados/config XDG_DATA_HOME=/dados/share XDG_STATE_HOME=/dados/estado XDG_CACHE_HOME=/dados/cache NPM_CONFIG_PREFIX=/dados/casa/.npm-global TZ=America/Sao_Paulo TERM=xterm-256color
ENV PATH=/dados/casa/.npm-global/bin:/dados/casa/.local/bin:/usr/local/bin:/usr/bin:/bin
USER 1000:1000
WORKDIR /projetos
EXPOSE 4096
HEALTHCHECK --interval=30s --timeout=6s --start-period=30s CMD curl -s -o /dev/null -u "opencode:$TTYAI_PASSWORD" --fail http://127.0.0.1:4096/api/info || exit 1
ENTRYPOINT ["tini", "--", "entrada-ttyai"]
CMD []
