import { ContactForm } from "@/components/marketing/contact-form";
import { getMarketingContent } from "@/lib/content/marketing";
import { getLocale } from "@/lib/i18n-server";

export default async function ContactPage() {
  const locale = await getLocale();
  const c = getMarketingContent(locale);
  const cp = c.contactPage;
  return (
    <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-20">
      <div className="grid gap-8 lg:grid-cols-5">
        <div className="lg:col-span-3">
          <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-blue-600">{cp.eyebrow}</p>
          <h1 className="mt-3 text-4xl font-semibold tracking-tight text-slate-950">{cp.title}</h1>
          <p className="mt-4 max-w-2xl text-base leading-7 text-slate-600">{cp.description}</p>
          <div className="mt-8 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <ContactForm content={cp} />
          </div>
        </div>
        <aside className="space-y-4 lg:col-span-2">
          <div className="rounded-2xl bg-slate-950 p-6 text-white shadow-xl">
            <h2 className="text-sm font-semibold text-blue-300">{cp.detailsTitle}</h2>
            <dl className="mt-4 space-y-4 text-sm">
              <div><dt className="text-slate-400">{cp.emailLabel}</dt><dd><a href="mailto:ops@rfylogistics.com" className="text-white hover:underline">ops@rfylogistics.com</a></dd></div>
              <div><dt className="text-slate-400">{cp.phoneLabel}</dt><dd><a href="tel:+201000000000" className="text-white hover:underline" dir="ltr">+20 100 000 0000</a></dd></div>
              <div><dt className="text-slate-400">{cp.whatsappLabel}</dt><dd><a href="https://wa.me/201000000000" className="text-white hover:underline" dir="ltr">+20 100 000 0000</a></dd></div>
              <div><dt className="text-slate-400">{cp.hoursLabel}</dt><dd className="text-slate-200">{locale === "ar" ? "الأحد – الخميس، 9:00 ص – 6:00 م (القاهرة)" : "Sunday – Thursday, 9:00 AM – 6:00 PM (Cairo)"}</dd></div>
            </dl>
          </div>
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <h2 className="text-sm font-semibold text-slate-900">{cp.officesTitle}</h2>
            <p className="mt-2 text-sm leading-6 text-slate-600">{cp.locationsNote}</p>
          </div>
        </aside>
      </div>
    </div>
  );
}
