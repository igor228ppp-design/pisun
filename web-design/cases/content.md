# 10. The Content Architecture

**10 · Instrument / technical editorial** · [Сайт / источник](https://www.contentarchitecture.dev/)



![The Content Architecture — Внешний screenshot](../assets/screenshots/content-desktop.webp)

*Внешний screenshot: Внешний desktop hero; сопоставлен с опубликованной страницей и CSS, не собственный захват.*



![The Content Architecture — Снимок каталога](../assets/screenshots/content-mobile.jpg)

*Снимок каталога: Mobile hero из One Page Love.*



## Основание и версия

Страница и CSS прочитаны; изображения внешние. One Page Love публикует desktop/mobile hero; Awwwards отмечает SOTD 15.12.2026. Изображения и код могут отражать разные итерации текста.



## Композиция и иерархия

Левая половина hero объясняет продукт, правая становится типографическим вихрем. Плавающая компактная навигация напоминает панель прибора. Ниже технический продукт раскрывается привычной последовательностью: features, примеры, клиенты, pricing, FAQ. Необычность сосредоточена в оболочке, а структура продажи остаётся узнаваемой.



## Типографика

Geist Sans / Mono. В CSS: body 14–18px, headline 32–48 и 40–80px, display 168–280px, weight 500, line-height .82 для display. Нельзя переносить .82 на основной текст: это отдельный плакатный режим.



## Цвет и геометрия

Первичный код содержит #000, #232323, #191919, #fff, #f1eee7, #5b5a56, #dedede, #cbcbcb, #ff9100. Тёплая бумага и чёрный прибор дают инженерное, но не холодное настроение.



## Desktop → mobile

На mobile изображение показывает текст и действие первыми, вихрь ниже. Меню сокращено до компактного блока. Это сильный пример изменения композиции, а не пропорционального уменьшения двух колонок.



## Motion и взаимодействие

В CSS найдены 400ms, cursor 900ms steps(1,end), 1.8s cubic-bezier(0,0,.2,1), hero 1.44s steps(8,end). Области применения различаются; не складывать их в обязательную задержку.



## Что перенести

Брать сочетание понятного оффера и одного необычного технического образа. На mobile отдавать первенство смыслу и доступу, сложную сцену опускать ниже.



## Что не копировать

Кнопка из двух визуальных половин должна оставаться одним понятным действием для assistive technology. Повторяющаяся декоративная типографика не должна засорять accessible name.



## Источники

- [Сайт / CSS](https://www.contentarchitecture.dev/)
- [Desktop/mobile](https://onepagelove.com/the-content-architecture)
- [Каталог](https://www.awwwards.com/sites/the-content-architecture)



[К атласу](../index.html) · [Методика](../methodology.md)
