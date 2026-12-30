# Arab · mojam

Arabcha ↔ o‘zbekcha arabcha ↔ o‘zbekcha lug‘at bo‘yicha tezkor va to‘liq oflayn (PWA) qidiruv ilovasi.

Live: https://abuyahyo.github.io/mojam/

## Imkoniyatlari

- Arabcha → o‘zbekcha qidiruv (harakatlar, hamza/alif va ta-marbuta farqlarini e’tiborsiz qoldiradi, o‘zak/prefiks bo‘yicha ham topadi).
- O‘zbekcha → arabcha qidiruv — lotin va kirill alifbosida yozish mumkin (kirill avtomatik lotinga o‘giriladi).
- Qulay o‘qish — ma’no raqamlari ajratiladi, qisqartmalar to‘liq yoziladi, morfologik shakllar (masdar, ko‘plik, ikkilik, muannas, qarang) tartibli chiqadi.
- Oflayn PWA — ilova va bushro.json / bushro_uz.json keshlanib, internetsiz ishlaydi.

## Lokal ishga tushirish

python3 -m http.server 8000

## Testlar

node --test tests/data-integrity.test.mjs
