@echo off
set SERVER=your-server-host
set USER=your-user
set LOCAL_PORT=3000
set REMOTE_PORT=3000

echo Opening ARCANA tunnel: http://127.0.0.1:%LOCAL_PORT% -> %USER%@%SERVER%:%REMOTE_PORT%
ssh -N -L %LOCAL_PORT%:127.0.0.1:%REMOTE_PORT% %USER%@%SERVER%
