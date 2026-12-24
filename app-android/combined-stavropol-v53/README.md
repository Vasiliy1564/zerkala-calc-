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
