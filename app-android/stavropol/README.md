# Зеркало Про Ставрополь, APK 4.3 → 4.4

Установленная версия 4.3 (package `ru.zerkalopro.stavropolcalculator`, versionCode 403)
хранит калькулятор в `assets/` и не загружает его с сайта. Поэтому изменения
сайта и другого Android-проекта на неё не влияют.

`overrides/` содержит только изменения к APK 4.3: наценка прямоугольника без
подсветки 100%, с подсветкой 150%, выбор скидки и копирование расчёта со скидкой.
Остальные файлы и нативный DEX сохраняются из исходного APK. Команда для
сборки неподписанного пакета:

```sh
python3 tools/android/build-offline-apk.py \
  --template Zerkalo-Pro-Stavropol-4.3.apk \
  --overlay app-android/stavropol/overrides \
  --package ru.zerkalopro.stavropolcalculator \
  --source-package ru.zerkalopro.stavropolcalculator \
  --source-version-name 4.3 \
  --version-code 404 --version-name 4.4 \
  --label 'Зеркало Про Ставрополь' \
  --output unsigned-4.4.apk
```

Для обновления установленного APK нужна **та же приватная подпись**, что у
версии 4.3: сертификат `CN=ZerkaloProStavropolRelease`. Новая подпись с тем же
именем не заменит прежний ключ. Исходный release-keystore не входит в репозиторий
и не найден среди доступных файлов; неподписанный APK устанавливать нельзя.
После подписи обязательно выполнить `apksigner verify --print-certs` и проверить
отпечаток сертификата на совпадение с APK 4.3:
`6F:68:39:00:3E:41:3F:A1:10:73:09:CB:4C:91:B2:9E:28:AE:5A:63:5F:A5:9E:D3:20:37:D4:A1:61:A5:43:34` (SHA-256).
