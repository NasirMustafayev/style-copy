#!/bin/sh
# Entry point for setup on any system with "sh": uses the computer's Python 3.10-3.14, or installs a
# private copy (no admin password), then runs setup.py with the same options.
#   sh bootstrap.sh            show what would be installed
#   sh bootstrap.sh --yes      install
#   sh bootstrap.sh --check    report what is ready
set -eu
SCRIPTS=$(cd "$(dirname "$0")" && pwd)
case "$(uname -s)" in MINGW*|MSYS*|CYGWIN*) exec "$SCRIPTS/bootstrap.cmd" "$@" ;; esac
DEST=${STYLE_COPY_HOME:-$HOME/.style-copy}
UV_VERSION=0.13.12

find_python() {
  for c in "$DEST/venv/bin/python" "$DEST"/python/cpython-3.12*/bin/python3.12 \
      python3.13 python3.12 python3.11 python3.10 python3 python /opt/homebrew/bin/python3 /usr/local/bin/python3; do
    p=$(command -v "$c" 2>/dev/null) || continue
    # Apple's placeholder python3 opens an installer window when the developer tools are absent
    if [ "$p" = /usr/bin/python3 ] && [ "$(uname -s)" = Darwin ] && ! xcode-select -p >/dev/null 2>&1; then
      continue
    fi
    if "$p" -c 'import sys, venv, ensurepip; sys.exit(not (3, 10) <= sys.version_info[:2] < (3, 15))' >/dev/null 2>&1; then
      echo "$p"
      return 0
    fi
  done
  return 1
}

install_python() {
  case "$(uname -s)-$(uname -m)" in
    Darwin-arm64) target=aarch64-apple-darwin sum=d905e1a64548255c3ed1235fc933e5f7d0d5b7351d2b458c715d47577fe1412c ;;
    Darwin-x86_64) target=x86_64-apple-darwin sum=ed4e96c5b2c69dc1d3f0866ad5e3b659eeb6bd3e0f2dcf60b7c7d8fa39e77e72 ;;
    Linux-x86_64) target=x86_64-unknown-linux-gnu sum=0bc2e0afabc7791518b20545e54bc5dec8c401b4063ce4b5060133a73210f8ee ;;
    Linux-aarch64) target=aarch64-unknown-linux-gnu sum=33566e9a9736a658745e843cae59e9d749c46b370ec1a96394a1bbae4cfc64bc ;;
    *) echo "No automatic Python for this system. Install Python 3.12 from https://www.python.org/downloads/"; exit 1 ;;
  esac
  mkdir -p "$DEST/uv"
  file="$DEST/uv/uv.tar.gz"
  url="https://github.com/astral-sh/uv/releases/download/$UV_VERSION/uv-$target.tar.gz"
  echo "Downloading the Python installer (uv $UV_VERSION)..."
  if command -v curl >/dev/null 2>&1; then curl -fsSL --retry 3 -o "$file" "$url"; else wget -q -O "$file" "$url"; fi
  if command -v shasum >/dev/null 2>&1; then got=$(shasum -a 256 "$file"); else got=$(sha256sum "$file"); fi
  if [ "${got%% *}" != "$sum" ]; then rm -f "$file"; echo "Download is damaged or altered (checksum mismatch)."; exit 1; fi
  tar -xzf "$file" -C "$DEST/uv" --strip-components 1
  rm -f "$file"
  echo "Installing a private Python 3.12..."
  UV_PYTHON_INSTALL_DIR="$DEST/python" UV_CACHE_DIR="$DEST/uv/cache" UV_PYTHON_INSTALL_BIN=0 \
    UV_PYTHON_INSTALL_REGISTRY=0 UV_NO_CONFIG=1 "$DEST/uv/uv" python install 3.12
}

if ! PY=$(find_python); then
  case " $* " in
    *" --check "*) echo "python     MISSING"; exit 0 ;;
    *" --yes "*|*" --upgrade "*)
      install_python
      PY=$(find_python) || { echo "The private Python did not start."; exit 1; } ;;
    *)
      echo "Python: not found. A private copy of Python 3.12 (about 50 MB, no admin password) goes into $DEST,"
      echo "followed by the video tools, models and Node packages (a few GB of free disk space)."
      echo "Nothing installed. Run again with --yes to install."
      exit 1 ;;
  esac
fi
exec "$PY" "$SCRIPTS/setup.py" "$@"
