import type { Locale } from "@/lib/i18n";
import { getMarketingOld } from "./marketing-old";

export type MarketingService = {
  slug: string;
  icon: "sea" | "air" | "road" | "customs" | "docs" | "warehouse";
  title: string;
  short: string;
  description: string;
  includes: string[];
  image: string;
};

export type MarketingContent = ReturnType<typeof buildContent>;

function buildContent(locale: Locale) {
  const o = getMarketingOld(locale);
  const services: MarketingService[] = [
    { slug: "sea-freight", icon: "sea", title: locale === "ar" ? "الشحن البحري" : "Sea Freight", short: locale === "ar" ? "حاويات كاملة وجزئية مع جداول موثوقة." : "FCL and LCL ocean shipping with reliable schedules.", description: locale === "ar" ? "ندير الشحن البحري من الحجز حتى الإفراج في الميناء، مع تنسيق المستندات والمتابعة." : "We manage ocean freight from booking to port release, with documentation coordination and milestone visibility.", includes: locale === "ar" ? ["حجز FCL و LCL", "اختيار الخط والمسار", "تنسيق المناولة بالميناء", "متابعة الحاويات والمراحل"] : ["FCL & LCL bookings", "Carrier selection & routing", "Port handling coordination", "Container and milestone tracking"], image: "/images/marketing/hero-terminal.jpg" },
    { slug: "air-freight", icon: "air", title: locale === "ar" ? "الشحن الجوي" : "Air Freight", short: locale === "ar" ? "شحن عاجل بسرعة وتحكم." : "Time-critical cargo moved with speed and control.", description: locale === "ar" ? "حلول شحن جوي للشحنات العاجلة وعالية القيمة مع وضوح المستندات والمتابعة." : "Air cargo solutions for urgent and high-value shipments, with clear documentation and visibility.", includes: locale === "ar" ? ["شحن جوي عادي وسريع", "تنسيق الحجز", "مراجعة المستندات", "تحديثات الوصول والتسليم"] : ["Express & standard air cargo", "Airline booking coordination", "Document verification", "Arrival and delivery updates"], image: "/images/marketing/hero-air.jpg" },
    { slug: "road-freight", icon: "road", title: locale === "ar" ? "النقل البري" : "Road Freight", short: locale === "ar" ? "نقل بري داخلي وعبر الحدود." : "Inland haulage and cross-border trucking.", description: locale === "ar" ? "نقل من الميناء إلى الباب وتوزيع محلي عبر ناقلين معتمدين." : "Port-to-door container haulage and domestic distribution through vetted carriers.", includes: locale === "ar" ? ["نقل من الميناء إلى الباب", "نقل بري عبر الحدود", "جدولة التسليم", "إثبات التسليم"] : ["Port-to-door haulage", "Cross-border trucking", "Delivery scheduling", "Proof of delivery capture"], image: "/images/marketing/hero-road.jpg" },
    { slug: "customs-clearance", icon: "customs", title: locale === "ar" ? "التخليص الجمركي" : "Customs Clearance", short: locale === "ar" ? "إجراءات جاهزة قبل وصول الشحنة." : "Compliant entries prepared before cargo arrives.", description: locale === "ar" ? "تخليص استيراد وتصدير في المنافذ المصرية مع تقدير الرسوم ودعم ACI/نافذة." : "Import and export clearance at Egyptian gateways, with duty estimation and ACI/Nafeza support.", includes: locale === "ar" ? ["إجراءات الاستيراد والتصدير", "دعم ACI / نافذة", "تقدير الرسوم والضرائب", "تنسيق المعاينة"] : ["Import/export entries", "ACI / Nafeza support", "Duty & tax estimation", "Inspection coordination"], image: "/images/marketing/operations.jpg" },
    { slug: "documentation", icon: "docs", title: locale === "ar" ? "المستندات" : "Documentation", short: locale === "ar" ? "مستندات صحيحة قبل تحرك الشحنة." : "Correct documents, checked before cargo moves.", description: locale === "ar" ? "إعداد ومراجعة المستندات لتقليل التأخير ومخاطر الامتثال." : "Document preparation and verification to reduce delays and compliance risk.", includes: locale === "ar" ? ["مراجعة المستندات التجارية", "تنسيق الشهادات", "فحص الامتثال", "سجل تدقيق للملف"] : ["Commercial docs review", "Certificate coordination", "Compliance checks", "File audit trail"], image: "/images/marketing/operations.jpg" },
    { slug: "warehousing", icon: "warehouse", title: locale === "ar" ? "التخزين والتوزيع" : "Storage & Distribution", short: locale === "ar" ? "تخزين قصير الأجل عبر شركاء معتمدين." : "Short-term storage through vetted partner facilities.", description: locale === "ar" ? "تخزين وتعبئة وتوزيع عبر مرافق شركاء قرب الموانئ عند الحاجة." : "Storage, packing and distribution arranged at partner facilities near ports when needed.", includes: locale === "ar" ? ["تخزين قصير الأجل", "تنسيق التعبئة والمناولة", "تسليم المخزون", "تخطيط التوزيع"] : ["Short-term storage", "Packing & handling coordination", "Inventory handoff", "Distribution planning"], image: "/images/marketing/hero-terminal.jpg" },
  ];

  return {
    ...o,
    brand: { ...o.brand, name: "RFY Logistics" },
    nav: {
      home: o.nav.home, about: o.nav.about, services: o.nav.services, quote: o.nav.quote, tracking: o.nav.tracking, contact: o.nav.contact, careers: o.nav.careers, faq: o.nav.faq,
      menu: o.nav.menu, close: o.nav.close,
      login: locale === "ar" ? "تسجيل الدخول" : "Sign in",
      dashboard: locale === "ar" ? "لوحة التحكم" : "Dashboard",
    },
    hero: { ...o.hero, video: "/videos/hero-bg.mp4", image: "/images/marketing/hero-terminal.jpg" },
    services: { ...o.home.services, items: services },
    servicePage: o.servicesPage,
    serviceDetail: o.serviceDetail,
    why: o.home.why,
    process: o.home.process,
    coverage: o.home.coverage,
    industries: o.home.industries,
    cta: o.home.cta,
    stats: locale === "ar"
      ? [{ value: "3", label: "أنماط شحن" }, { value: "+8", label: "منافذ مصرية" }, { value: "1", label: "فريق مسؤول" }, { value: "24س", label: "هدف الرد على العرض" }]
      : [{ value: "3", label: "Freight modes" }, { value: "8+", label: "Egyptian gateways" }, { value: "1", label: "Accountable team" }, { value: "24h", label: "Quote response target" }],
  };
}

export function getMarketingContent(locale: Locale) {
  return buildContent(locale);
}
