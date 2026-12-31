#!/usr/bin/env python3
"""Define a senha do administrador da ttyai. Abre uma janela do macOS; a senha não aparece na tela, no terminal nem em arquivo."""
import os, subprocess, sys
EMAIL = sys.argv[1] if len(sys.argv) > 1 else sys.exit("uso: python3 deploy/senha.py seu@email")
HOST = os.environ.get("VPS_HOST", "root@77.216.203.35")
def janela(texto):
    r = subprocess.run(["osascript", "-e", f'display dialog "{texto}" with title "ttyai" default answer "" with hidden answer buttons {{"Cancelar","Continuar"}} default button 2', "-e", "text returned of result"], capture_output=True, text=True)
    if r.returncode: sys.exit("cancelado")
    return r.stdout.rstrip("\n")
aviso = ""
while True:
    s = janela(aviso + f"Crie a senha da ttyai para {EMAIL} (12 caracteres ou mais, diferente das outras):")
    if len(s) < 12: aviso = "Ficou curta. "; continue
    if s != janela("Repita a senha:"): aviso = "As duas não eram iguais. "; continue
    break
# a senha vai pela entrada do comando, nunca como argumento (que apareceria na lista de processos)
r = subprocess.run(["ssh", "-i", os.path.expanduser("~/.ssh/nexodesk-vps"), "-o", "BatchMode=yes", HOST,
    f"docker exec -i -e ADMIN_EMAIL={EMAIL} -e ADMIN_NAME='Estevam Souza' ttyai sh -c 'read -r ADMIN_PASSWORD; export ADMIN_PASSWORD; node scripts/criar-admin.mjs'"],
    input=s + "\n", capture_output=True, text=True)
print("Senha gravada. Entre em https://ttyai.77-216-203-35.sslip.io/login" if "admin pronto" in r.stdout else "Falhou: " + r.stderr[-300:])
