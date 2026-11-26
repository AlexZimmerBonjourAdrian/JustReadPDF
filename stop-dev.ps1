# Detiene instancias de 'next dev' de ESTE proyecto que ocupan el puerto o el lock de .next
# Útil cuando dev.ps1/run.ps1 fallan con "Unable to acquire lock"
# Uso: .\stop-dev.ps1 [-Quiet]
param(
    [switch]$Quiet
)

$ErrorActionPreference = 'SilentlyContinue'

# Path del proyecto escapado para usarlo en regex contra CommandLine
$projectPath = [regex]::Escape($PSScriptRoot)

# Devuelve $true si el proceso pertenece a este proyecto (next dev en este path)
function Test-IsProjectDevProcess {
    param([int]$ProcessId)
    $proc = Get-CimInstance Win32_Process -Filter "ProcessId=$ProcessId" -ErrorAction SilentlyContinue
    if (-not $proc -or -not $proc.CommandLine) { return $false }
    return ($proc.CommandLine -match $projectPath) -and ($proc.CommandLine -match 'next.*\bdev\b')
}

$killed = @{}

# 1) Procesos escuchando en puertos de desarrollo (3000-3010) que sean de este proyecto
foreach ($port in 3000..3010) {
    Get-NetTCPConnection -LocalPort $port -State Listen -ErrorAction SilentlyContinue | ForEach-Object {
        $procId = $_.OwningProcess
        if ($procId -and -not $killed.ContainsKey($procId) -and (Test-IsProjectDevProcess -ProcessId $procId)) {
            $p = Get-Process -Id $procId -ErrorAction SilentlyContinue
            if (-not $Quiet) {
                Write-Host "Deteniendo $($p.ProcessName) (PID $procId) escuchando en puerto $port" -ForegroundColor Yellow
            }
            Stop-Process -Id $procId -Force -ErrorAction SilentlyContinue
            $killed[$procId] = $true
        }
    }
}

# 2) Cualquier node.exe con 'next dev' del proyecto aunque no esté escuchando aún
Get-CimInstance Win32_Process -Filter "Name='node.exe'" | Where-Object {
    $_.CommandLine -match $projectPath -and $_.CommandLine -match 'next.*\bdev\b'
} | ForEach-Object {
    if (-not $killed.ContainsKey($_.ProcessId)) {
        if (-not $Quiet) {
            Write-Host "Deteniendo next dev (PID $($_.ProcessId))" -ForegroundColor Yellow
        }
        Stop-Process -Id $_.ProcessId -Force -ErrorAction SilentlyContinue
        $killed[$_.ProcessId] = $true
    }
}

# 3) Limpiar lock residual por si quedó de un cierre abrupto
$lock = Join-Path $PSScriptRoot '.next\dev\lock'
if (Test-Path $lock) {
    Remove-Item $lock -Force
    if (-not $Quiet) {
        Write-Host "Lock residual eliminado: $lock" -ForegroundColor Cyan
    }
}

if (-not $Quiet) {
    if ($killed.Count -eq 0) {
        Write-Host "No se encontraron instancias de dev corriendo" -ForegroundColor Green
    } else {
        Write-Host "Listo. Ya puedes ejecutar dev.ps1 o run.ps1" -ForegroundColor Green
    }
}
