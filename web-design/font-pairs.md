# Типографика · наблюдения и 10 пар для старта

Семейство, объявленное через `@font-face`, может не применяться к интересующему элементу. Computed styles всех сайтов не получены. Неопознанный шрифт оставлен неопознанным, а не автоматически назван Inter.

## Что подтверждено прочитанным кодом

| Сайт | Найдено | Роли / оговорка |
|---|---|---|
| Garcy | Restart Soft 400–700; ABC Diatype Mono 400 | Фирменная мягкость + служебная точность; лицензии не переносились |
| Raycast | Inter variable; GeistMono; JetBrains Mono | Наличие нескольких mono не означает их одновременное использование в hero |
| Kinfolk | Kinfolk Sans; Serif Deck / Text / Italic | Разделение display, чтения и интерфейса; фирменные шрифты |
| Content Architecture | Geist Sans / Mono | Гротеск для обещания, mono для приборных подписей |
| Things | system stack | Body 18/1.4; внешний вид зависит от ОС |
| Oxide | GT America Mono; SuisseIntl 300/400/500 | Технические метаданные и спокойное объяснение |
| Panda | Onest; Geist Mono | Документация и code blocks |
| Stripe | Sohne variable; SourceCodePro 500 | Диапазон face 1–1000 не равен реальному набору начертаний |
| Niall | Times New Roman / Times / Baskerville / Georgia | Системный serif-стек; первый доступный шрифт меняет рисунок |
| Доп. проверка: Spline | Spline Sans; Spline Sans Mono; Brockmann | Дополнительный источник, не отдельный полный кейс |
| Доп. проверка: Tailwind | Inter Variable; IBM Plex Mono; Source Sans Pro; Ubuntu Mono | Разные разделы/области, не готовая четырёхшрифтовая пара |

Источники — первичные URL в соответствующих [кейсах](casebook.md); дополнительные: [Spline](https://spline.design/), [Tailwind](https://tailwindcss.com/). Внешний визуальный образ не является разрешением скачивать или распространять их коммерческие font files.

## 10 рекомендуемых направлений

Это **авторские замены и комбинации**, не утверждение «так сделан референс». В наборе нет скачанных шрифтов; ссылки ведут к публичным проектам. Перед релизом проверить LICENSE конкретной версии, web embedding, поддержку языков и фактические glyphs. Даже у открытого семейства конкретный файл может быть только latin-subset.

| № | Display / body + служебный | Характер и применение | Стартовая настройка | Кириллица |
|---|---|---|---|---|
| 1 | Inter + JetBrains Mono | Продуктовый SaaS, data UI | H1 56/1.02 600; body 17/1.5; mono 13/1.5 | Проверить оба cyrillic-файла |
| 2 | Golos Text + JetBrains Mono | Русскоязычный сервис, каталог | H1 48/1.08 600; body 16/1.5; цены 18/1.2 600 | Хорошее направление для RU; проверить subset |
| 3 | Onest + IBM Plex Mono | Дружелюбный developer tool | H1 52/1.05 600; body 17/1.55; code 14/1.6 | Проверить нужные начертания обоих |
| 4 | Manrope + PT Serif | Студия, редакционный сервис | Sans H1 56/1.0; serif lead 22/1.4 | Проверить обе гарнитуры на Ё/й/₽ |
| 5 | Playfair Display + Golos Text | Выразительное editorial-портфолио | Serif H1 64/1.0; body 17/1.6 | Тонкие штрихи проверить на реальном экране |
| 6 | PT Serif + PT Sans | Журнал, культура, длинное чтение | Title 44/1.1; body 18/1.6; nav 15/1.3 | Проверить все используемые стили |
| 7 | Sofia Sans Extra Condensed + Golos Text | Плакатный food/retail, короткий оффер | Display 80/0.95; body 17/1.5 | Длинные русские слова — отдельный тест |
| 8 | IBM Plex Sans + IBM Plex Mono | Инженерная система, документация | H1 52/1.05 500; body 17/1.5; code 14/1.65 | Не заменить отсутствующий subset fallback незаметно |
| 9 | Georgia + system-ui | Тихая фотографическая галерея без webfont | H1 48/1.1; captions 14/1.4; body 18/1.55 | Зависит от ОС и установленного файла |
| 10 | Arial / system-ui + ui-monospace | Функциональное ретро без микротекста | UI 16/1.4; heading 32/1.1; mono 14/1.5 | Fallback различается, проверить Windows/macOS/Linux |

Числа — desktop baseline, а не жёсткие значения mobile. Начинать с `clamp`, ограничивать ширину абзаца, не уменьшать пояснения ниже удобного уровня ради сохранения одной строки.

### Публичные проекты шрифтов

- [Inter](https://github.com/rsms/inter), [JetBrains Mono](https://github.com/JetBrains/JetBrainsMono)
- [Golos Text](https://github.com/google/fonts/tree/main/ofl/golostext), [Onest](https://github.com/google/fonts/tree/main/ofl/onest)
- [Manrope](https://github.com/google/fonts/tree/main/ofl/manrope), [IBM Plex](https://github.com/IBM/plex)
- [Playfair Display](https://github.com/google/fonts/tree/main/ofl/playfairdisplay)
- [PT Serif](https://github.com/google/fonts/tree/main/ofl/ptserif), [PT Sans](https://github.com/google/fonts/tree/main/ofl/ptsans)
- [Sofia Sans Extra Condensed](https://github.com/google/fonts/tree/main/ofl/sofiasansextracondensed)

Это ссылки для самостоятельной проверки файлов и лицензий; полный правовой аудит не проводился. Georgia и Arial — системные fallback, не предложение перераспространять проприетарные файлы.

## Тестовая строка для русской версии

> Съешь ещё этих мягких французских булок, да выпей чаю. Йога, объём, щука, № 73. 1 290 ₽ · 25/30 см · 45–60 минут. «Кавычки», тире — и короткий дефис. 0123456789 Il1 O0.

Проверить normal, medium, bold и italic, не только красивый uppercase. Если проект содержит реальные цены, включить tabular figures только там, где они помогают сравнению. Для логотипа это не обязательно.

## Правила сочетания

1. **Два семейства достаточно.** Display + body; code/metadata может использовать системный mono как третий технический слой только при необходимости.
2. **Одинаковая роль — одинаковые параметры.** Не назначать случайный font size каждой карточке.
3. **Сначала читабельность.** Body 16–18px/1.45–1.65, 55–75ch — старт, не закон. Для русского текста проверить реальные абзацы.
4. **Tracking не исправляет плохой шрифт.** Отрицательный у крупного латинского display не переносить автоматически на кириллицу и малый кегль.
5. **Не раздувать веса.** Загрузить необходимые 2–3 начертания или осмысленную variable-ось. `font-display: swap` и близкий fallback; при необходимости согласовать metrics, чтобы не было сдвига.
6. **Self-host только с разрешением.** Сохранить лицензию рядом с файлами; не копировать WOFF2 с чужого сайта ради сходства.
7. **Проверять zoom и смену шрифта.** Кнопка не должна ломаться, если webfont ещё не загрузился или не загрузится вовсе.
