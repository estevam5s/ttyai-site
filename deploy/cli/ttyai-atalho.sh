#!/bin/bash
# No contêiner já existe um serviço da ttyai no ar. Abrir a tela ou usar "run" se liga a ele, para as conversas aparecerem também no painel.
R=/usr/local/lib/ttyai/ttyai; S=http://127.0.0.1:4096
case " $* " in *" --server "*|*" --server="*|*" --standalone "*|*" --help "*|*" -h "*|*" --version "*|*" -v "*) exec "$R" "$@" ;; esac
case "${1:-}" in
  run) shift; exec "$R" run --server "$S" "$@" ;;
  ""|-*|/*|.*) exec "$R" --server "$S" "$@" ;;
  *) exec "$R" "$@" ;;
esac
