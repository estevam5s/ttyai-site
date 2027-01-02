# Instalador da ttyai para Windows (PowerShell 5.1 ou mais novo).
# Uso: irm @SITE@/instalar.ps1 | iex
# Versão certa: $env:TTYAI_VERSAO = "1.0.0"; irm @SITE@/instalar.ps1 | iex
& {
  $ErrorActionPreference = "Stop"
  $ProgressPreference = "SilentlyContinue"
  [Net.ServicePointManager]::SecurityProtocol = [Net.ServicePointManager]::SecurityProtocol -bor [Net.SecurityProtocolType]::Tls12
  $site = if ($env:TTYAI_SITE) { $env:TTYAI_SITE } else { "@SITE@" }
  $destino = if ($env:TTYAI_PASTA) { $env:TTYAI_PASTA } else { Join-Path $HOME ".ttyai\bin" }
  $bonito = -not [Console]::IsOutputRedirected -and -not $env:NO_COLOR
  function Diz($t) { if ($bonito) { Write-Host ("`r" + (" " * 100) + "`r") -NoNewline }; Write-Host ([char]0x2713 + " ") -ForegroundColor Red -NoNewline; Write-Host $t }
  function Abertura($v, $a) {
    if (-not $bonito) { Diz "ttyai $v para $a"; return }
    $m = @("  ▄▄▄▄▄▄▄▄   ", " ██████████▄▄", " █ ▀▄  ▒▒ █▀▄", "  ▀██████▀   ")
    $t = @("  ▄   ▄           ▄ ", " ▀█▀▀▀█▀▀█  █ ▀▀▀█ ▄", "  █   █  █▄▄█ █▀▀█ █", "  ▀▀  ▀▀ ▀▀▀█ ▀▀▀▀ ▀")
    Write-Host ""
    for ($i = 0; $i -lt 4; $i++) { Write-Host $m[$i] -ForegroundColor Red -NoNewline; Write-Host (" " + $t[$i]) -ForegroundColor White; Start-Sleep -Milliseconds 70 }
    Write-Host "`n  versão $v para $a`n" -ForegroundColor DarkGray
  }
  # Baixa em pedaços para desenhar a barra com o que já chegou.
  function Baixa($url, $para) {
    if (-not $bonito) { Invoke-WebRequest -UseBasicParsing $url -OutFile $para; return }
    $r = [Net.HttpWebRequest]::Create($url).GetResponse()
    $total = $r.ContentLength; $le = $r.GetResponseStream(); $grava = [IO.File]::Create($para)
    try {
      $b = New-Object byte[] 262144; $feito = 0; $rel = [Diagnostics.Stopwatch]::StartNew(); $ult = -200
      while (($n = $le.Read($b, 0, $b.Length)) -gt 0) {
        $grava.Write($b, 0, $n); $feito += $n
        if ($rel.ElapsedMilliseconds - $ult -lt 100 -and $feito -lt $total) { continue }
        $ult = $rel.ElapsedMilliseconds
        $p = if ($total -gt 0) { [int][Math]::Floor($feito * 100 / $total) } else { 0 }
        $c = [int][Math]::Floor($p * 30 / 100); $vel = $feito / [Math]::Max(0.1, $rel.Elapsed.TotalSeconds)
        Write-Host "`r  " -NoNewline; Write-Host ([string][char]0x2501 * $c) -ForegroundColor Red -NoNewline; Write-Host ([string][char]0x2500 * (30 - $c)) -ForegroundColor DarkGray -NoNewline
        Write-Host (" {0,3}%  {1:N1} de {2:N1} MB, {3:N1} MB/s   " -f $p, ($feito / 1MB), ($total / 1MB), ($vel / 1MB)) -NoNewline
      }
      if ($total -gt 0 -and $feito -ne $total) { throw "O download veio incompleto. Rode de novo." }
    } finally { $grava.Dispose(); $le.Dispose(); $r.Dispose() }
    Diz ("Baixado: {0:N1} MB" -f ($feito / 1MB))
  }

  $arq = if ($env:PROCESSOR_ARCHITEW6432) { $env:PROCESSOR_ARCHITEW6432 } else { $env:PROCESSOR_ARCHITECTURE }
  switch ($arq) {
    "ARM64" { $alvo = "windows-arm64" }
    "AMD64" {
      $alvo = "windows-x64"
      try {
        $k = Add-Type -Name Cpu -Namespace Ttyai -PassThru -MemberDefinition '[DllImport("kernel32.dll")] public static extern bool IsProcessorFeaturePresent(int f);'
        if (-not $k::IsProcessorFeaturePresent(40)) { $alvo = "windows-x64-baseline" }
      } catch { $alvo = "windows-x64-baseline" }
    }
    default { throw "Processador não atendido: $arq" }
  }

  $versao = $env:TTYAI_VERSAO
  if (-not $versao) { $versao = (Invoke-RestMethod "$site/api/versao/latest/cli/npm").version }
  $versao = $versao.TrimStart("v")
  $arquivo = "ttyai-$alvo.tar.gz"
  $tmp = Join-Path ([IO.Path]::GetTempPath()) ("ttyai-" + [Guid]::NewGuid().ToString("N"))
  New-Item -ItemType Directory -Path $tmp | Out-Null
  try {
    Abertura $versao $alvo
    $disco = Get-PSDrive -Name ([IO.Path]::GetPathRoot($tmp).Substring(0, 1)) -ErrorAction SilentlyContinue
    if ($disco -and $disco.Free -and $disco.Free -lt 600MB) { throw "Há só $([int]($disco.Free / 1MB)) MB livres no disco $($disco.Name). A instalação pede uns 600 MB. Libere espaço e rode de novo." }
    $pacote = Join-Path $tmp $arquivo
    Baixa "$site/baixar/$versao/$arquivo" $pacote
    $somas = [string](Invoke-RestMethod "$site/baixar/$versao/SOMAS.txt")
    $linha = $somas -split "`n" | Where-Object { $_.Trim().EndsWith("  $arquivo") } | Select-Object -First 1
    $tem = (Get-FileHash $pacote -Algorithm SHA256).Hash.ToLower()
    if (-not $linha -or ($linha -split "\s+")[0] -ne $tem) { throw "O código SHA-256 não bate. Nada foi instalado." }
    Diz "Pacote conferido com o código SHA-256"

    # O tar do proprio Windows: o do Git, quando vem antes no PATH, le C: como nome de maquina.
    $tar = Join-Path $env:SystemRoot "System32\tar.exe"; if (-not (Test-Path -LiteralPath $tar)) { $tar = "tar" }
    & $tar -xzf $pacote -C $tmp
    if ($LASTEXITCODE -ne 0) { throw "Não consegui abrir o pacote. O tar vem no Windows 10 (1803) ou mais novo." }
    New-Item -ItemType Directory -Force -Path $destino | Out-Null
    $exe = Join-Path $destino "ttyai.exe"
    $velho = Join-Path $destino "ttyai-anterior.exe"
    if (Test-Path $velho) { Remove-Item $velho -Force -ErrorAction SilentlyContinue }
    if (Test-Path $exe) { Move-Item $exe $velho -Force }
    Move-Item (Join-Path $tmp "ttyai.exe") $exe -Force
    & $exe --version | Out-Null
    if ($LASTEXITCODE -ne 0) { throw "Instalei em $destino, mas o programa não abriu. Tente outro pacote em $site/instalar" }
    Diz "Instalada em $exe"

    $caminho = [Environment]::GetEnvironmentVariable("Path", "User")
    if (($caminho -split ";") -notcontains $destino) {
      [Environment]::SetEnvironmentVariable("Path", (@($caminho, $destino) | Where-Object { $_ }) -join ";", "User")
      Diz "Acrescentei a pasta ao PATH do seu usuário"
    }
    if (($env:Path -split ";") -notcontains $destino) { $env:Path = "$env:Path;$destino" }
    Write-Host "`n  Pronto. Entre na pasta de um projeto e rode:`n`n    ttyai                abre o agente`n    ttyai local baixar   baixa um modelo que roda aqui, sem chave`n    ttyai upgrade        atualiza, sem instalar de novo`n"
  } finally { Remove-Item $tmp -Recurse -Force -ErrorAction SilentlyContinue }
}
