@echo off
setlocal enabledelayedexpansion

REM Auto push script for GitHub repo
REM Run this inside your local repository folder

echo ==============================
echo  Auto Push to GitHub
echo ==============================

REM Check if this is a git repository
git rev-parse --is-inside-work-tree >nul 2>&1
if errorlevel 1 (
    echo Error: This folder is not a Git repository.
    pause
    exit /b 1
)

REM Ask for commit message
set /p COMMIT_MSG=Enter commit message: 

if "%COMMIT_MSG%"=="" (
    echo Error: Commit message cannot be empty.
    pause
    exit /b 1
)

echo.
echo Adding changes...
git add .

echo Committing changes...
git commit -m "%COMMIT_MSG%"

if errorlevel 1 (
    echo.
    echo Nothing to commit or commit failed.
    pause
    exit /b 1
)

echo Pushing to remote...
git push

if errorlevel 1 (
    echo.
    echo Push failed. Check your remote, branch, or Git auth.
    pause
    exit /b 1
)

echo.
echo Done. Changes pushed successfully.
pause
endlocal