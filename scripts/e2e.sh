#!/usr/bin/env bash
# Tarayıcı testleri tek komutla: scripts/e2e.sh [dosya adı ya da Playwright seçeneği…]
#   scripts/e2e.sh                 hepsi
#   scripts/e2e.sh sorf kemt       yalnız adı uyan dosyalar
#   scripts/e2e.sh sorf --trace on hata ararken iz kaydıyla
# Paket kurulu değilse sunucudaki hazır Playwright'a geçici bağlantı kurar, çıkışta kaldırır.
set -euo pipefail
cd "$(dirname "$0")/.."

if [ -x node_modules/.bin/playwright ]; then
  calistir=(node_modules/.bin/playwright)
else
  P=
  for aday in "$(npm root -g)/playwright" /opt/npm-tools/node_modules/playwright; do
    if [ -f "$aday/cli.js" ]; then P=$aday; break; fi
  done
  [ -n "$P" ] || { echo "Playwright bulunamadı: npm ci && npx playwright install chromium" >&2; exit 1; }
  [ ! -e node_modules ] || { echo "node_modules var ama Playwright yok; silmedim. npm ci çalıştırın ya da klasörü kaldırın." >&2; exit 1; }
  trap 'rm -rf node_modules' EXIT
  mkdir -p node_modules/@playwright/test
  ln -s "$P" node_modules/playwright
  printf "export * from 'playwright/test';\nexport { default } from 'playwright/test';\n" > node_modules/@playwright/test/index.mjs
  printf "module.exports = require('playwright/test');\n" > node_modules/@playwright/test/index.js
  printf '{"name":"@playwright/test","version":"0.0.0-kopru","exports":{".":{"import":"./index.mjs","require":"./index.js"}}}\n' > node_modules/@playwright/test/package.json
  calistir=(node "$P/cli.js")
fi

"${calistir[@]}" test --fully-parallel --trace off --reporter=dot "$@"
