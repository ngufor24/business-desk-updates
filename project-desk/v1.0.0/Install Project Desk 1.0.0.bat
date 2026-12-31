@echo off
cd /d "%~dp0"
echo Joining the Project Desk installer...
for /l %%i in (0,1,9) do if not exist "ProjectDesk-Setup-1.0.0.exe.part0%%i" goto missing
for /l %%i in (10,1,15) do if not exist "ProjectDesk-Setup-1.0.0.exe.part%%i" goto missing
copy /b "ProjectDesk-Setup-1.0.0.exe.part00"+"ProjectDesk-Setup-1.0.0.exe.part01"+"ProjectDesk-Setup-1.0.0.exe.part02"+"ProjectDesk-Setup-1.0.0.exe.part03"+"ProjectDesk-Setup-1.0.0.exe.part04"+"ProjectDesk-Setup-1.0.0.exe.part05"+"ProjectDesk-Setup-1.0.0.exe.part06"+"ProjectDesk-Setup-1.0.0.exe.part07"+"ProjectDesk-Setup-1.0.0.exe.part08"+"ProjectDesk-Setup-1.0.0.exe.part09"+"ProjectDesk-Setup-1.0.0.exe.part10"+"ProjectDesk-Setup-1.0.0.exe.part11"+"ProjectDesk-Setup-1.0.0.exe.part12"+"ProjectDesk-Setup-1.0.0.exe.part13"+"ProjectDesk-Setup-1.0.0.exe.part14"+"ProjectDesk-Setup-1.0.0.exe.part15" "ProjectDesk-Setup-1.0.0.exe" >nul
if errorlevel 1 (echo Joining failed. & pause & exit /b 1)
del "ProjectDesk-Setup-1.0.0.exe.part*"
echo Starting the installer...
start "" "ProjectDesk-Setup-1.0.0.exe"
exit /b 0
:missing
echo A part of the installer is missing. & pause & exit /b 1
