@echo off
rem Entry point for setup on Windows: uses the computer's Python 3.10-3.14, or installs a private
rem copy (no admin rights), then runs setup.py with the same options (--yes, --upgrade, --check).
setlocal
set "SCRIPTS=%~dp0"
set "DEST=%USERPROFILE%\.style-copy"
if defined STYLE_COPY_HOME set "DEST=%STYLE_COPY_HOME%"
set "UV_VERSION=0.13.12"
set "SUM=12c4aa5774d2924cbc8b9b7a6b351951f9dfc5d7f11995742ed558434114bd1d"

set "MODE=preview"
for %%A in (%*) do (
  if /i "%%~A"=="--yes" set "MODE=install"
  if /i "%%~A"=="--upgrade" set "MODE=install"
  if /i "%%~A"=="--check" set "MODE=check"
)

call :find && goto run
if "%MODE%"=="check" (
  echo python     MISSING
  exit /b 0
)
if "%MODE%"=="preview" (
  echo Python: not found. A private copy of Python 3.12, about 50 MB, no admin rights, goes into "%DEST%",
  echo followed by the video tools, models and Node packages. A few GB of free disk space are needed.
  echo Nothing installed. Run again with --yes to install.
  exit /b 1
)

if not exist "%DEST%\uv" mkdir "%DEST%\uv"
set "ZIP=%DEST%\uv\uv.zip"
echo Downloading the Python installer, uv %UV_VERSION%...
"%SystemRoot%\System32\curl.exe" -fsSL --retry 3 -o "%ZIP%" "https://github.com/astral-sh/uv/releases/download/%UV_VERSION%/uv-x86_64-pc-windows-msvc.zip"
if errorlevel 1 goto failed
"%SystemRoot%\System32\certutil.exe" -hashfile "%ZIP%" SHA256 | "%SystemRoot%\System32\findstr.exe" /i "%SUM%" >nul
if errorlevel 1 (
  del "%ZIP%"
  echo Download is damaged or altered: checksum mismatch.
  exit /b 1
)
"%SystemRoot%\System32\tar.exe" -xf "%ZIP%" -C "%DEST%\uv"
if errorlevel 1 goto failed
del "%ZIP%"
set "UV_PYTHON_INSTALL_DIR=%DEST%\python"
set "UV_CACHE_DIR=%DEST%\uv\cache"
set "UV_PYTHON_INSTALL_BIN=0"
set "UV_PYTHON_INSTALL_REGISTRY=0"
set "UV_NO_CONFIG=1"
echo Installing a private Python 3.12...
"%DEST%\uv\uv.exe" python install 3.12
if errorlevel 1 goto failed
call :find && goto run

:failed
echo Automatic Python setup failed. Install Python 3.12 from https://www.python.org/downloads/ and run again.
exit /b 1

:run
"%PY%" "%SCRIPTS%setup.py" %*
exit /b %errorlevel%

:find
call :try "%DEST%\venv\Scripts\python.exe" && exit /b 0
for /d %%D in ("%DEST%\python\cpython-3.12*") do call :try "%%D\python.exe" && exit /b 0
for /f "delims=" %%P in ('py -3 -c "import sys; print(sys.executable)" 2^>nul') do call :try "%%P" && exit /b 0
call :try python && exit /b 0
call :try python3 && exit /b 0
exit /b 1

:try
call %1 -c "import sys, venv, ensurepip; sys.exit(not (3, 10) <= sys.version_info[:2] < (3, 15))" >nul 2>&1
if errorlevel 1 exit /b 1
set "PY=%~1"
exit /b 0
