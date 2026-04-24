param(
  [string]$Server = "your-server-host",
  [string]$User = "your-user",
  [int]$LocalPort = 3000,
  [int]$RemotePort = 3000
)

Write-Host "Opening ARCANA tunnel: http://127.0.0.1:$LocalPort -> $User@$Server:$RemotePort"
ssh -N -L "${LocalPort}:127.0.0.1:${RemotePort}" "$User@$Server"
