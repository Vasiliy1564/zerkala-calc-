# Stavropol combined calculator APK 5.3

This overlay updates the 5.2 offline app that contains both the mirror calculator and the glass-shelf calculator. The 5.2 template APK retains the native WebView shell and `assets/glass-shelves.html`; no shelf-calculator source is changed here.

Changes in 5.3:
- Front lighting is selectable in the mirror calculator and adds 2,000 ₽/m².
- A faceted mirror gets one hidden 700 ₽ travel surcharge when an individual pane no longer fits a 250 × 160 cm blank (including rotation). The surcharge is folded into the mirror price and is not shown as a separate line.
- The copied quote names the selected lighting type.

Build the unsigned APK from the 5.2 template:

```sh
python3 tools/android/build-offline-apk.py \
  --template Zerkalo-Pro-Stavropol-5.2.apk \
  --overlay app-android/combined-stavropol-v53/overrides \
  --package ru.zerkalopro.stavropolcalculator.v53 \
  --source-package ru.zerkalopro.stavropolcalculator.v52 \
  --source-version-name 5.2 \
  --version-code 503 --version-name 5.3 \
  --label 'Зеркало Про Ставрополь 5.3' \
  --output unsigned-5.3.apk
```

The previous 5.2 private signing key was unavailable, so 5.3 uses package ID `ru.zerkalopro.stavropolcalculator.v53` and alias `ZerkaloProStavropolV53`. The release-key backup is kept outside this repository. Use that same key for later updates to package `.v53`.

## Cloud tariff updates (next APK)

The mirror calculator loads the public tariff configuration from `https://zerkalo-pro-stavropol.ru/app-update/tariffs.js` over HTTPS. The file is the cloud tariff source for the combined app: set `sheet` (RUB/m²), `edge` (RUB/m), `curvedSheetMultiplier`, `lightMultiplier` and `unlitMultiplier` and increment the integer `version` for every price change. Keep the two websites' pricing in sync when changing tariffs. The app uses the last validated tariff from localStorage offline, otherwise its built-in default, and rejects invalid or older versions.

This changes only mirror pricing; the glass-shelf page remains untouched. The APK must be rebuilt once from the existing combined template and signed with its original release key. Verify Android INTERNET permission and online/offline behavior on the installed APK before release. Earlier installed copies cannot acquire this new update mechanism without that one APK update.

## Next release: offline + cloud updates

The bundled mirror calculator, glass-shelf page and existing assets remain available offline. The mirror app checks HTTPS tariffs on startup, when back online, and once a minute while visible. It retains the last valid mirror and frame rates on the device. `app-update/tariffs.js` now also includes all 14 face-frame rates (RUB/m).

The optional `release` object must stay null until a signed, tested APK is actually published. For a release, set its packageName to ru.zerkalopro.stavropolcalculator.v53, versionCode to the real APK version code, versionName to the real version name, and url to the actual HTTPS APK under https://zerkalo-pro-stavropol.ru/app-update/releases/. Increment the tariff version. The app offers a download only if that APK version is newer. Android will still require user confirmation to install.

Build from the latest verified installed-package APK, NOT the old .v52 APK, so the existing signing identity and installed data are preserved:

```sh
bash tools/android/release-combined-stavropol.sh PREVIOUS_SIGNED.apk /private/path/release.jks NEW_VERSION_CODE NEW_VERSION_NAME OUTPUT.apk
```

The script verifies the previous certificate, signs with the existing alias ZerkaloProStavropolV53, rejects a changed certificate or a debug key, and verifies the unchanged shelf page. Keep the existing private key backup outside GitHub; never publish the password or keystore. Future releases use the same package and certificate and increasing version codes. Publish the APK only after verifying the Android installation, offline calculations, reconnection, and the download link on a real device.

The glass-shelf tariff source remains within the old APK template, so independent cloud tariff updates for the shelf calculator are not implemented yet. Changes to shelf pricing and other app features can be distributed as a new verified APK via the release channel once the Android build is available.
