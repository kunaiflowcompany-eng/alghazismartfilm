import { contact } from "@/content/site";
import type { Locale } from "@/i18n/config";

export const whatsappLink = (text: string) =>
  `https://wa.me/${contact.whatsapp.number}?text=${encodeURIComponent(text)}`;

type EstimateInfo = { sqm: number; colour: string; installed: boolean; total: string };

type Messages = {
  home: string;
  page: (page: string) => string;
  product: (name: string) => string;
  space: (name: string) => string;
  estimate: (e: EstimateInfo) => string;
  part: (name: string) => string;
  guide: string;
  visit: (product: string) => string;
  tint: (t: { car: string; shade: string; area?: string }) => string;
  quoteSent: (ref: string, product: string) => string;
  orderSent: (ref: string, product: string) => string;
  quoteFallback: (product: string) => string;
};

/** Written the way a customer would say it. The customer only has to press send. */
export const whatsappText: Record<Locale, Messages> = {
  en: {
    home: "Hello Al Ghazi Smart Film, I found you on your website and would like to know more.",
    page: (p) =>
      `Hello Al Ghazi Smart Film, I was on the ${p} page of your website and would like to know more.`,
    product: (n) =>
      `Hello Al Ghazi Smart Film, I'm interested in ${n}. Please send me the details and a quote.`,
    space: (n) =>
      `Hello Al Ghazi Smart Film, I need a solution for this type of space: ${n}. Please send me the details and a quote.`,
    estimate: (e) =>
      `Hello Al Ghazi Smart Film, I need ${e.sqm} sq.m of Smart Film (colour: ${e.colour}, ${
        e.installed ? "with installation" : "film only"
      }). Your website estimates ${e.total}. Please confirm the price.`,
    part: (n) => `Hello Al Ghazi Smart Film, I have a question about the ${n} for Smart Film.`,
    guide:
      "Hello Al Ghazi Smart Film, please send me the Smart Film installation guide.",
    visit: (p) => `Hello Al Ghazi Smart Film, I would like to book a site visit for ${p}.`,
    tint: ({ car, shade, area }) =>
      ["Hello Al Ghazi Smart Film, I would like a quote for Nano Ceramic Car Tint.", car && `Car: ${car}.`, shade && `Shade: ${shade}.`, area && `Area: ${area}.`]
        .filter(Boolean)
        .join(" "),
    quoteSent: (r, p) =>
      `Hello Al Ghazi Smart Film, I just sent request ${r} for ${p} on your website.`,
    orderSent: (r, p) =>
      `Hello Al Ghazi Smart Film, I just placed order ${r} for ${p} on your website.`,
    quoteFallback: (p) =>
      `Hello Al Ghazi Smart Film, I would like a quote for ${p}. The form on your website did not go through.`,
  },
  ar: {
    home: "مرحبًا الغازي للفيلم الذكي، وجدتكم عبر موقعكم وأودّ معرفة المزيد.",
    page: (p) => `مرحبًا الغازي للفيلم الذكي، كنت أتصفّح صفحة «${p}» في موقعكم وأودّ معرفة المزيد.`,
    product: (n) => `مرحبًا الغازي للفيلم الذكي، أنا مهتم بـ ${n}. يرجى إرسال التفاصيل وعرض السعر.`,
    space: (n) =>
      `مرحبًا الغازي للفيلم الذكي، أحتاج حلًّا لهذا النوع من المساحات: ${n}. يرجى إرسال التفاصيل وعرض السعر.`,
    estimate: (e) =>
      `مرحبًا الغازي للفيلم الذكي، أحتاج ${e.sqm} م² من Smart Film (اللون: ${e.colour}، ${
        e.installed ? "مع التركيب" : "الفيلم فقط"
      }). السعر التقديري في موقعكم ${e.total}. يرجى تأكيد السعر.`,
    part: (n) => `مرحبًا الغازي للفيلم الذكي، لديّ سؤال عن ${n} الخاص بـ Smart Film.`,
    guide: "مرحبًا الغازي للفيلم الذكي، يرجى إرسال دليل تركيب Smart Film.",
    visit: (p) => `مرحبًا الغازي للفيلم الذكي، أودّ حجز زيارة للموقع بخصوص ${p}.`,
    tint: ({ car, shade, area }) =>
      ["مرحبًا الغازي للفيلم الذكي، أودّ الحصول على عرض سعر لتظليل السيارة بالنانو سيراميك.", car && `السيارة: ${car}.`, shade && `الدرجة: ${shade}.`, area && `المنطقة: ${area}.`]
        .filter(Boolean)
        .join(" "),
    quoteSent: (r, p) => `مرحبًا الغازي للفيلم الذكي، أرسلت للتو الطلب رقم ${r} بخصوص ${p} عبر موقعكم.`,
    orderSent: (r, p) => `مرحبًا الغازي للفيلم الذكي، قدّمت للتو الطلبية رقم ${r} لـ ${p} عبر موقعكم.`,
    quoteFallback: (p) => `مرحبًا الغازي للفيلم الذكي، أودّ الحصول على عرض سعر لـ ${p}. لم يُرسل النموذج في موقعكم.`,
  },
};
