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
22bc7b4896607dfc0d69dab91db54416b94367b81646e77d12054f682866ec9a  blood-0.0.23-linux-x86_64.tar.gz
d91624e00ac7560d213b17b6e0e44bd147710971a15a4fbd6985bf6efb506d7e  blood-0.0.23-linux-arm64.tar.gz
f211878a859e2c230a952092a10b07979783afc18d68ab321f4ea927c3e34355  blood-0.0.23-macos-arm64.tar.gz
0c5e90877eda2a174500dbe02f37b35b0c5e771a7e60919b3eb42cb517fd7e84  blood-0.0.25-linux-x86_64.tar.gz
68a0dd09f4386ee8a39c4120857e015fc94afa1830ca98341bb7a0fb294b2249  blood-0.0.25-linux-arm64.tar.gz
d480f13c805a11a829297fd5dcc9cb0cef71fbcbbacae87725dd3edaabdbe566  blood-0.0.25-macos-arm64.tar.gz
6722f48ec0407017595c0539682077132385607710f1657e3766884a6483365b  blood-0.0.28-linux-x86_64.tar.gz
657610f36a2c0b04148a651f2f1308f58ef304e11f2991a4b7e0ad2207db1bce  blood-0.0.28-linux-arm64.tar.gz
67037f4b13d6e8eacfd9f320dac2a02f9f6fe393263bed06d02ba281db2d9ee1  blood-0.0.28-macos-arm64.tar.gz
634709a5df3dcea0b6922ad6d48c426cfe92987f1457c4a13e678ab4915cf1ab  blood-0.0.30-linux-x86_64.tar.gz
db755c912a1de54152ba1cb7bebcc0cf7266356416df4f29e650df3bae96a387  blood-0.0.30-linux-arm64.tar.gz
302e8fa1c7cdf15822870f8c4577eb7fd1f4796f06beedba6f545f2ac55007ed  blood-0.0.30-macos-arm64.tar.gz
'
want=${1:-$(sed -n 's/.*toolchain: *"\([0-9.]*\)".*/\1/p' workspace.blood)}
[ -n "$want" ] || { echo "workspace.blood names no toolchain." >&2; exit 1; }
case "$want" in *[!0-9.]*) echo "\"$want\" is not a version, like 0.0.25." >&2; exit 1 ;; esac
to="$HOME/.blood/toolchains/v$want"
[ ! -x "$to/blood" ] || { echo "Blood $want is there: $to"; exit 0; }
case "$(uname -sm)" in
  "Linux x86_64") host=linux-x86_64 ;;
  "Linux aarch64") host=linux-arm64 ;;
  "Darwin arm64") host=macos-arm64 ;;
  *) echo "Blood has no build for $(uname -sm)." >&2; exit 1 ;;
esac
file="blood-$want-$host.tar.gz"
line=$(printf '%s\n' "$hashes" | grep -F "  $file") || { echo "tools/blood-install.sh has no hash for $file. Add it from SHA256SUMS.txt of that release." >&2; exit 1; }
mkdir -p "$HOME/.blood/toolchains"
half=; trap '[ -z "$half" ] || rm -rf "$half"' EXIT; trap 'exit 130' INT; trap 'exit 143' TERM
half=$(mktemp -d "$HOME/.blood/toolchains/.half.XXXXXX")
curl --proto '=https' -fsSL --retry 3 -o "$half/$file" "https://github.com/anomalyco/blood/releases/download/v$want/$file"
if command -v sha256sum >/dev/null; then sum=sha256sum; else sum="shasum -a 256"; fi
(cd "$half" && printf '%s\n' "$line" | $sum -c - >/dev/null) || { echo "$file is not the file this script expects. Nothing was installed." >&2; exit 1; }
mkdir "$half/new"; tar -xzf "$half/$file" -C "$half/new"
[ -x "$half/new/blood" ] || { echo "$file has no blood in it." >&2; exit 1; }
echo anomalyco/blood > "$half/new/.source-repo"  # Blood's own installer looks for it.
# Not mv, which puts it inside a folder that is there. This takes the place of an empty one, and leaves any other as it is: one that another run has
# installed meanwhile is as good.
perl -e 'rename $ARGV[0], $ARGV[1]' "$half/new" "$to"
[ -x "$to/blood" ] || { echo "Nothing was installed: $to is there, without a blood that runs. Move it away and try again." >&2; exit 1; }
echo "Blood $want is installed: $to"
