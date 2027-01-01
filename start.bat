@echo off
rem Porneste BiblioWeb v2.0 in Docker si deschide aplicatia in browser
cd /d "%~dp0"
title BiblioWeb

docker info >nul 2>&1
if errorlevel 1 (
  echo Docker Desktop nu ruleaza. Porneste-l, asteapta sa se incarce si ruleaza din nou start.bat.
  pause
  exit /b 1
)

if not exist .env (
  copy .env.example .env >nul
  echo Am creat fisierul .env dupa .env.example.
  echo Completeaza parolele si JWT_SECRET, salveaza, apoi ruleaza din nou start.bat.
  notepad .env
  exit /b 1
)

set PORT=8080
for /f "usebackq tokens=1,* delims==" %%a in (".env") do if "%%a"=="CLIENT_PORT" set PORT=%%b

echo Pornesc BiblioWeb (prima data dureaza cateva minute)...
docker compose up -d --build
if errorlevel 1 (
  echo Pornirea a esuat. Detalii: docker compose logs server
  pause
  exit /b 1
)

echo Astept sa raspunda serverul...
set /a INCERCARI=0
:asteapta
set /a INCERCARI+=1
curl -s -f -o nul http://localhost:%PORT%/api/health
if not errorlevel 1 goto gata
if %INCERCARI% geq 40 (
  echo Serverul nu raspunde dupa 2 minute. Detalii: docker compose logs server
  pause
  exit /b 1
)
timeout /t 3 /nobreak >nul
goto asteapta

:gata
echo BiblioWeb ruleaza la http://localhost:%PORT%
echo Swagger: http://localhost:3000/api/docs   Oprire: stop.bat
start "" http://localhost:%PORT%
