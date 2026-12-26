#!/usr/bin/env bash
# Package the existing combined offline APK and sign with its existing release key.
set -euo pipefail
if [[ $# != 5 ]]; then
  echo "Usage: $0 PREVIOUS_SIGNED_APK KEYSTORE NEW_VERSION_CODE NEW_VERSION_NAME OUTPUT_APK" >&2
  exit 2
fi
previous=$1
keystore=$2
code=$3
name=$4
output=$5
package=ru.zerkalopro.stavropolcalculator.v53
alias=ZerkaloProStavropolV53
[[ "$code" =~ ^[0-9]+$ && "$name" =~ ^[0-9]+(\.[0-9]+)+$ ]] || exit 2
for cmd in aapt zipalign apksigner python3; do command -v "$cmd" >/dev/null; done
[[ -f "$previous" && -f "$keystore" && ! -e "$output" ]]
repo="$(cd "$(dirname "${BASH_SOURCE[0]}")/../.." && pwd)"
badging="$(aapt dump badging "$previous")"
identity="$(printf '%s\n' "$badging" | head -n 1)"
[[ "$identity" == "package: name='$package'"* ]] || { echo "Wrong previous APK package" >&2; exit 1; }
old_code="$(sed -n "s/.*versionCode='\([^']*\)'.*/\1/p" <<< "$identity")"
old_name="$(sed -n "s/.*versionName='\([^']*\)'.*/\1/p" <<< "$identity")"
[[ "$old_code" =~ ^[0-9]+$ && "$code" -gt "$old_code" && -n "$old_name" ]]
[[ "$badging" == *"android.permission.INTERNET"* ]] || { echo "Template has no INTERNET permission" >&2; exit 1; }
working="$(mktemp -d)"
trap 'rm -rf "$working"' EXIT
apksigner verify --print-certs "$previous" > "$working/old-cert"
python3 "$repo/tools/android/build-offline-apk.py" --template "$previous" --overlay "$repo/app-android/combined-stavropol-v53/overrides" --package "$package" --source-package "$package" --source-version-name "$old_name" --version-code "$code" --version-name "$name" --label "Зеркало PRO Ставрополь" --output "$working/unsigned.apk"
zipalign -f 4 "$working/unsigned.apk" "$working/aligned.apk"
args=()
if [[ -n "${ZERKALO_KS_PASS:-}" ]]; then args+=(--ks-pass env:ZERKALO_KS_PASS); fi
if [[ -n "${ZERKALO_KEY_PASS:-}" ]]; then args+=(--key-pass env:ZERKALO_KEY_PASS); fi
apksigner sign --ks "$keystore" --ks-key-alias "$alias" "${args[@]}" --out "$working/signed.apk" "$working/aligned.apk"
apksigner verify --print-certs "$working/signed.apk" | tee "$working/new-cert"
! grep -Ei 'CN=Android Debug|androiddebugkey' "$working/new-cert"
old_digest="$(grep 'certificate SHA-256 digest:' "$working/old-cert")"
new_digest="$(grep 'certificate SHA-256 digest:' "$working/new-cert")"
[[ -n "$old_digest" && "$old_digest" == "$new_digest" ]] || { echo "Signing certificate changed" >&2; exit 1; }
zipalign -c 4 "$working/signed.apk"
python3 - "$previous" "$working/signed.apk" <<'PY'
import sys, zipfile
with zipfile.ZipFile(sys.argv[1]) as old, zipfile.ZipFile(sys.argv[2]) as new:
    shelf = 'assets/glass-shelves.html'
    assert old.read(shelf) == new.read(shelf), 'Glass shelf calculator changed'
    assert 'assets/js/cloud-tariffs.js' in new.namelist()
    assert new.testzip() is None
PY
mkdir -p "$(dirname "$output")"
cp "$working/signed.apk" "$output"
echo "Verified signed APK: $output"
