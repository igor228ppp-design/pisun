export type CategoryId =
  | "sets"
  | "rolls"
  | "baked"
  | "tempura"
  | "pizza"
  | "wok"
  | "rolldog"
  | "shawarma"
  | "soups"
  | "snacks"
  | "tyahon"
  | "drinks"
  | "small"
  | "lean"
  | "novinki"
  | "roman"
  | "gunkan";

export type Tag = "hit" | "new" | "spicy" | "veg";

export interface Category {
  id: CategoryId;
  name: string;
  short: string;
  blurb: string;
  image: string;
  bg: string;
  kanji: string;
}

export interface ProductOption {
  label: string;
  price: number;
}

export interface Product {
  id: string;
  name: string;
  category: CategoryId;
  categories?: CategoryId[];
  price: number;
  oldPrice?: number;
  image: string;
  weight?: string;
  desc: string;
  comp?: string;
  tags?: Tag[];
  available?: boolean;
  pizza?: boolean;
  options?: ProductOption[];
}

export interface CartItem {
  key: string;
  id: string;
  name: string;
  image: string;
  price: number;
  qty: number;
  unavailable?: boolean;
  size?: string;
}

export let DELIVERY_FROM = 700;
export let DELIVERY_PRICE = 149;
export let PHONE = "+7 (951) 097-38-73";
export let PHONE_RAW = "+79510973873";
export let ADDRESS = "Ульяновск, ул. Водопроводная, 4";
export let WORK_HOURS = "Ежедневно 10:00–22:50";
export const YANDEX_RATING = 3.9;
export const YANDEX_RATING_LABEL = "3,9";

import { CATEGORIES, PRODUCTS } from "./catalog";
export { CATEGORIES, PRODUCTS };

export const getProduct = (id: string) => PRODUCTS.find((p) => p.id === id);

export const getSizes = (product: Product) =>
  product.options?.length
    ? product.options
    : product.pizza
      ? [
          { label: "25 см", price: product.price },
          { label: "30 см", price: product.price + 400 },
        ]
      : [];

export const categoryById = (id: CategoryId) =>
  CATEGORIES.find((c) => c.id === id)!;

export const menuProducts = (category: CategoryId | "all") =>
  category === "all"
    ? PRODUCTS
    : PRODUCTS.filter((p) => p.category === category || p.categories?.includes(category));

export const minPrice = (category: CategoryId) => {
  const items = PRODUCTS.filter(
    (p) => p.category === category || p.categories?.includes(category),
  );
  return items.length ? Math.min(...items.map((p) => p.price)) : 0;
};

export interface Promo {
  code: string;
  title: string;
  note: string;
  type: "percent" | "fixed";
  value: number;
  minOrder: number;
  maxDiscount?: number;
}

export const PROMOS: Record<string, Promo> = {
  MEGA20: {
    code: "MEGA20",
    title: "−20% на первый заказ",
    note: "При заказе от 900 ₽. Скидка до 400 ₽.",
    type: "percent",
    value: 20,
    minOrder: 900,
    maxDiscount: 400,
  },
  SET500: {
    code: "SET500",
    title: "−500 ₽ на большой стол",
    note: "При заказе от 2 000 ₽.",
    type: "fixed",
    value: 500,
    minOrder: 2000,
  },
};

export const REVIEWS = [
  {
    name: "Анна К.",
    initials: "АК",
    date: "12 июня",
    source: "Яндекс Карты",
    rating: 5,
    text: "Заказывали Королевский сет на день рождения. Всё приехало вовремя, роллы свежие, а соусы отдельно упакованы. Гости попросили контакты — это лучший отзыв, который бывает.",
    bg: "#dde4cf",
    item: "Королевский сет",
  },
  {
    name: "Дмитрий С.",
    initials: "ДС",
    date: "3 июня",
    source: "2ГИС",
    rating: 5,
    text: "Пицца «Деревенская» — теперь наша пятничная традиция. Тесто тонкое, начинки реально много, при доставке ничего не остыло. Курьер вежливый, позвонил заранее.",
    bg: "#f6d8c6",
    item: "Пицца «Деревенская»",
  },
  {
    name: "Мария Л.",
    initials: "МЛ",
    date: "28 мая",
    source: "Яндекс Карты",
    rating: 5,
    text: "Беру обед в офис через сайт: удобно, что видно состав и вес. Тяхон с курицей — отдельная любовь. Порция такая, что хватает на двоих, если никто не признается, что уже поел.",
    bg: "#e5dded",
    item: "Тяхон с курицей",
  },
  {
    name: "Илья Р.",
    initials: "ИР",
    date: "19 мая",
    source: "2ГИС",
    rating: 4,
    text: "Филадельфия стабильно хорошая, и это главное. Приехало на десять минут позже, но предупредили заранее. За вкус и честное отношение — твёрдая пятёрка с небольшим плюсом.",
    bg: "#f3e2b4",
    item: "Филадельфия с огурцом",
  },
  {
    name: "Ольга В.",
    initials: "ОВ",
    date: "8 мая",
    source: "ВКонтакте",
    rating: 5,
    text: "Собрали стол на дачу: сет, пицца, лапша и морс. Дети в восторге от ролл-догов, взрослые — от запечённого краба. Упаковано аккуратно, ничего не раскатилось по пакету.",
    bg: "#d7e5e4",
    item: "Сет «Всё включено»",
  },
  {
    name: "Артём Ж.",
    initials: "АЖ",
    date: "1 мая",
    source: "Яндекс Карты",
    rating: 5,
    text: "Впервые заказал в 11 вечера, успели принять и привезти до закрытия. Отдельный респект за васаби в маленькой баночке, а не в пакетике. Мелочи, а приятно.",
    bg: "#f0dca9",
    item: "Запечённый краб",
  },
];

export const FAQ_ITEMS = [
  {
    q: "Как быстро вы доставляете заказ?",
    a: "Среднее время доставки по Ульяновску — 45–60 минут. В часы высокого спроса может понадобиться чуть больше времени: мы сразу позвоним и предупредим. Заказы принимаем ежедневно с 10:00 до 22:50.",
  },
  {
    q: "Сколько стоит доставка?",
    a: `По Ульяновску доставка бесплатна при заказе от ${DELIVERY_FROM} ₽. Если сумма меньше — стоимость составит ${DELIVERY_PRICE} ₽. Самовывоз с ул. Водопроводной, 4 — всегда бесплатно.`,
  },
  {
    q: "Можно ли оплатить при получении?",
    a: "Оплата только при получении: наличными, картой или переводом курьеру / при самовывозе. Доступность способа подтвердит оператор.",
  },
  {
    q: "Есть ли постное меню?",
    a: "Да, в меню есть овощные роллы, удон с овощами, овощи темпура и салаты. Если при заказе важны ограничения по составу, напишите в комментарии или позвоните — поможем выбрать.",
  },
  {
    q: "Как хранить заказ, если не съели сразу?",
    a: "Роллы лучше съесть в течение нескольких часов. Если решили оставить до утра, уберите их в холодильник и накройте пищевой плёнкой. Запечённые роллы и пиццу можно разогреть в духовке при 160 °C 5–7 минут.",
  },
  {
    q: "Принимаете заказы на большой стол или праздник?",
    a: "Конечно. Позвоните по телефону +7 (951) 097-38-73 хотя бы за пару часов — подскажем, сколько сета или пиццы хватит на вашу компанию, и согласуем удобное время. Для больших заказов лучше предупредить заранее.",
  },
];

export const formatPrice = (value: number) =>
  `${Math.round(value).toLocaleString("ru-RU").replace(/\u00A0/g, " ")} ₽`;

export function applySiteSettings(s: {phone:string;pickupAddress:string;deliveryFrom:string;deliveryPrice:string;deliveryTime:string}) {
 PHONE=s.phone||"+7 (951) 097-38-73";PHONE_RAW=PHONE.replace(/[^+0-9]/g,"");
 ADDRESS=s.pickupAddress||"Ульяновск, ул. Водопроводная, 4";WORK_HOURS="Ежедневно 10:00–22:50";
 DELIVERY_FROM=Number(s.deliveryFrom);DELIVERY_PRICE=Number(s.deliveryPrice);
 if(!Number.isFinite(DELIVERY_FROM))DELIVERY_FROM=700;if(!Number.isFinite(DELIVERY_PRICE))DELIVERY_PRICE=149;
 FAQ_ITEMS[0].a=`${WORK_HOURS}. ${s.deliveryTime}; при задержке свяжемся с вами.`;
 FAQ_ITEMS[2].a='Оплата только при получении — наличными, картой или переводом курьеру / при самовывозе. Возможность выбранного способа подтвердит оператор.';
 FAQ_ITEMS[5].a=`Позвоните ${PHONE}, чтобы заранее согласовать большой заказ, состав и время получения.`;
 FAQ_ITEMS[1].a=`Доставка бесплатна от ${DELIVERY_FROM} ₽ товаров до скидки. Ниже — ${DELIVERY_PRICE} ₽. Самовывоз: ${ADDRESS}, бесплатно.`;
}
