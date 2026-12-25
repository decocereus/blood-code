#!/bin/sh
# Installs the version of Blood that workspace.blood names, next to the ones that are there: ./tools/blood-install.sh [another version]
# It takes the archive of Blood's release from GitHub and checks it against the hash below. The default version of the machine stays what it is.
set -e
cd "$(dirname "$0")/.."
# From SHA256SUMS.txt of https://github.com/anomalyco/blood/releases. For a new version add its lines, and leave the old ones: the merge base still needs them.
hashes='
1ed9c1a22f26a5de04901a0cd2ac4e5dc86fc74dc1151231d30cc01f88a1b9c8  blood-0.0.19-linux-x86_64.tar.gz
248d179c4d42c238a05ab8508b5de2c9ee32782290532274e8056393e46d1e90  blood-0.0.19-linux-arm64.tar.gz
7cbb55dae59d7224e2d1fb1c6a204a4d360105c258f7a8a0e463637ced922128  blood-0.0.19-macos-arm64.tar.gz
'
want=${1:-$(sed -n 's/.*toolchain: *"\([0-9.]*\)".*/\1/p' workspace.blood)}
[ -n "$want" ] || { echo "workspace.blood names no toolchain." >&2; exit 1; }
to="$HOME/.blood/toolchains/v$want"
[ ! -x "$to/blood" ] || { echo "Blood $want is there: $to"; exit 0; }
case "$(uname -sm)" in
  "Linux x86_64") host=linux-x86_64 ;;
  "Linux aarch64") host=linux-arm64 ;;
  "Darwin arm64") host=macos-arm64 ;;
  *) echo "Blood has no build for $(uname -sm)." >&2; exit 1 ;;
esac
file="blood-$want-$host.tar.gz"
line=$(printf '%s\n' "$hashes" | grep "  $file\$") || { echo "tools/blood-install.sh has no hash for $file. Add it from SHA256SUMS.txt of that release." >&2; exit 1; }
mkdir -p "$HOME/.blood/toolchains"
half=$(mktemp -d "$HOME/.blood/toolchains/.half.XXXXXX"); trap 'rm -rf "$half"' EXIT
curl --proto '=https' -fsSL --retry 3 -o "$half/$file" "https://github.com/anomalyco/blood/releases/download/v$want/$file"
if command -v sha256sum >/dev/null; then sum=sha256sum; else sum="shasum -a 256"; fi
(cd "$half" && printf '%s\n' "$line" | $sum -c - >/dev/null) || { echo "$file is not the file this script expects. Nothing was installed." >&2; exit 1; }
mkdir "$half/new"; tar -xzf "$half/$file" -C "$half/new"
[ -x "$half/new/blood" ] || { echo "$file has no blood in it." >&2; exit 1; }
echo anomalyco/blood > "$half/new/.source-repo"  # Blood's own installer looks for it.
mv "$half/new" "$to"
echo "Blood $want is installed: $to"
