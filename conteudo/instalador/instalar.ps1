# Instalador da ttyai para Windows (PowerShell 5.1 ou mais novo).
# Uso: irm @SITE@/instalar.ps1 | iex
# Versão certa: $env:TTYAI_VERSAO = "1.0.0"; irm @SITE@/instalar.ps1 | iex
& {
  $ErrorActionPreference = "Stop"
  $ProgressPreference = "SilentlyContinue"
  [Net.ServicePointManager]::SecurityProtocol = [Net.ServicePointManager]::SecurityProtocol -bor [Net.SecurityProtocolType]::Tls12
  $site = if ($env:TTYAI_SITE) { $env:TTYAI_SITE } else { "@SITE@" }
  $destino = if ($env:TTYAI_PASTA) { $env:TTYAI_PASTA } else { Join-Path $HOME ".ttyai\bin" }
  function Diz($t) { Write-Host ">_ " -ForegroundColor Red -NoNewline; Write-Host $t }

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
    Diz "ttyai $versao para $alvo"
    $disco = Get-PSDrive -Name ([IO.Path]::GetPathRoot($tmp).Substring(0, 1)) -ErrorAction SilentlyContinue
    if ($disco -and $disco.Free -and $disco.Free -lt 600MB) { throw "Há só $([int]($disco.Free / 1MB)) MB livres no disco $($disco.Name). A instalação pede uns 600 MB. Libere espaço e rode de novo." }
    $pacote = Join-Path $tmp $arquivo
    Invoke-WebRequest -UseBasicParsing "$site/baixar/$versao/$arquivo" -OutFile $pacote
    $somas = [string](Invoke-RestMethod "$site/baixar/$versao/SOMAS.txt")
    $linha = $somas -split "`n" | Where-Object { $_.Trim().EndsWith("  $arquivo") } | Select-Object -First 1
    $tem = (Get-FileHash $pacote -Algorithm SHA256).Hash.ToLower()
    if (-not $linha -or ($linha -split "\s+")[0] -ne $tem) { throw "O código SHA-256 não bate. Nada foi instalado." }
    Diz "Pacote conferido"

    tar -xzf $pacote -C $tmp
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
    Write-Host "`nEntre na pasta de um projeto e rode:`n`n  ttyai`n"
  } finally { Remove-Item $tmp -Recurse -Force -ErrorAction SilentlyContinue }
}
