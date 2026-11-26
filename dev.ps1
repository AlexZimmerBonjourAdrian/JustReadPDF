# Script para iniciar el servidor de desarrollo
# Detiene instancias previas de 'next dev' para evitar el lock de .next/dev
& "$PSScriptRoot\stop-dev.ps1" -Quiet
npm run dev
