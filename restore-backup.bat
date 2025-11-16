@echo off
echo Starting MongoDB backup restoration...
node src/utils/db-backup/restore-backup.js
pause
