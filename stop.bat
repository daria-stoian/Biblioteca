@echo off
rem Opreste containerele BiblioWeb. Datele si fisierele incarcate raman in volumele Docker.
cd /d "%~dp0"
docker compose stop
echo BiblioWeb a fost oprit. Pornire din nou: start.bat
pause
