import Link from "next/link"
import type { Metadata } from "next"
import { notFound } from "next/navigation"
import { hasLocale, type Locale } from "@/lib/i18n"
import { seoDistricts, seoUniversities } from "@/lib/istanbul-seo"

type PageProps = {
  params: Promise<{ lang: string }>
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { lang } = await params
  const locale: Locale = hasLocale(lang) ? lang : "ar"
  const isAr = locale === "ar"
  return {
    title: isAr ? "دليل السكن في إسطنبول | إسكان" : "Istanbul Housing Guide | Iskan",
    description: isAr
      ? "دليل سكنات في اسطنبول: شقق للايجار، اجار غرفة، سكن طلابي، أحياء، جامعات، ونصائح أمان."
      : "Istanbul housing guide: apartments for rent, rooms for rent, student housing, districts, universities and safety tips.",
    keywords: isAr
      ? ["سكنات في اسطنبول", "اجار غرفة في اسطنبول", "شقق للايجار في اسطنبول", "سكن طلابي اسطنبول", "دليل السكن اسطنبول"]
      : ["housing in Istanbul", "rent a room in Istanbul", "apartments for rent in Istanbul", "student housing Istanbul", "Istanbul housing guide"],
    alternates: {
      canonical: `https://iskantr.com/${locale}/guide`,
      languages: {
        ar: "https://iskantr.com/ar/guide",
        en: "https://iskantr.com/en/guide",
      },
    },
  }
}

export default async function GuidePage({ params }: PageProps) {
  const { lang } = await params
  if (!hasLocale(lang)) notFound()
  const locale: Locale = lang
  const isAr = locale === "ar"

  const articles = isAr
    ? [
        { title: "سكنات في اسطنبول", body: "ابحث عن سكنات في اسطنبول: سكن طلابي، شقق للايجار، اجار غرفة. إعلانات محدّثة وأسعار واضحة.", href: `/${locale}/istanbul/student-housing` },
        { title: "اجار غرفة في اسطنبول", body: "نصائح للعثور على غرف للإيجار في اسطنبول، وما يجب التحقق منه قبل الدفع.", href: `/${locale}/istanbul/rooms` },
        { title: "شقق للايجار في اسطنبول", body: "كيف تختار شقة للإيجار في اسطنبول حسب الحي، المساحة، والميزانية.", href: `/${locale}/istanbul/apartments` },
        { title: "التعامل الآمن", body: "كيف تتجنب الاحتيال وتحقق من المعلن قبل دفع أي مبلغ.", href: `/${locale}/safety` },
      ]
    : [
        { title: "Housing in Istanbul", body: "Find housing in Istanbul: student housing, apartments for rent, rooms for rent. Up-to-date listings and clear prices.", href: `/${locale}/istanbul/student-housing` },
        { title: "Rent a Room in Istanbul", body: "Tips for finding rooms for rent in Istanbul and what to verify before paying.", href: `/${locale}/istanbul/rooms` },
        { title: "Apartments for Rent in Istanbul", body: "How to choose an apartment for rent in Istanbul by district, size and budget.", href: `/${locale}/istanbul/apartments` },
        { title: "Safe Viewing", body: "How to avoid fraud and verify the advertiser before paying.", href: `/${locale}/safety` },
      ]

  const guides = isAr
    ? [
        {
          title: "كيف أستأجر شقة في إسطنبول؟",
          steps: [
            "حدد ميزانيتك الشهرية وحدودها: الإيجار + الفواتير + الوديعة + العمولة.",
            "اختر الحي حسب الجامعة أو العمل وزمن المواصلات اليومي.",
            "تحقق من الإعلان: صور حقيقية، رقم مرجعي، تاريخ آخر تحديث، وموقع تقريبي.",
            "راجع العقد: مدة العقد، زيادة الإيجار، من يدفع الفواتير، وشروط الإخلاء.",
            "لا تحوّل أي مبلغ قبل معاينة العقار والتأكد من هوية المعلن.",
          ],
        },
        {
          title: "تسجيل عنوان الإقامة (Adres Kaydı)",
          steps: [
            "اسأل المالك قبل التوقيع إن كان يسمح بتسجيل العنوان في العقار.",
            "بعض العقارات لا تسمح بالتسجيل بسبب وضعها النظامي أو الضريبي.",
            "احتفظ بعقد الإيجار وإيصال الدفع؛ قد تحتاجهما في دائرة النفوس.",
            "لا تدفع مقابل وعد شفهي بالتسجيل دون كتابة الشرط في العقد.",
          ],
        },
        {
          title: "الوديعة والعمولة",
          steps: [
            "الوديعة المعتادة في إسطنبول غالباً إيجار شهر إلى ثلاثة أشهر.",
            "اتفق على مبلغ العمولة قبل المعاينة واكتبه في العقد.",
            "اطلب إيصالاً لكل دفعة، ولا تدفع نقداً دون إثبات.",
            "تحقق من شروط استرداد الوديعة عند الإخلاء.",
          ],
        },
        {
          title: "تجنب النصب",
          steps: [
            "لا ترسل مالاً قبل زيارة العقار أو رؤيته عبر فيديو مباشر.",
            "تحقق من رقم المرجع وهوية المعلن ورقم العقار.",
            "احذر من أسعار أقل بكثير من السوق أو ضغط للدفع السريع.",
            "استخدم صفحة الإبلاغ عند وجود إعلان مشبوه.",
          ],
        },
        {
          title: "تكلفة المعيشة في إسطنبول",
          steps: [
            "احسب الإيجار + الفواتير + المواصلات + الإنترنت + المصاريف اليومية.",
            "احسب الدفعة الأولى بنفسك: الإيجار + الوديعة + العمولة + فواتير الشهر الأول.",
            "المناطق البعيدة عن المركز قد تكون أرخص لكن المواصلات تزيد التكلفة.",
            "اسأل عن تكلفة التدفئة في الشتاء؛ قد تكون مرتفعة في بعض الشقق.",
          ],
        },
      ]
    : [
        {
          title: "How do I rent an apartment in Istanbul?",
          steps: [
            "Set your monthly budget: rent + bills + deposit + commission.",
            "Choose a district based on your university or workplace and daily commute.",
            "Check the listing: real photos, reference number, last update and approximate location.",
            "Review the contract: duration, rent increase, who pays bills and exit terms.",
            "Never transfer money before viewing the property and verifying the advertiser.",
          ],
        },
        {
          title: "Address registration (Adres Kaydı)",
          steps: [
            "Ask the owner before signing whether address registration is allowed.",
            "Some properties cannot register an address for legal or tax reasons.",
            "Keep the rental contract and payment receipts; the population office may ask for them.",
            "Do not pay for a verbal promise of registration without a written contract clause.",
          ],
        },
        {
          title: "Deposit and commission",
          steps: [
            "A typical Istanbul deposit is one to three months' rent.",
            "Agree the commission before viewing and write it into the contract.",
            "Ask for a receipt for every payment and avoid untraceable cash.",
            "Check the deposit refund conditions before moving out.",
          ],
        },
        {
          title: "Avoiding fraud",
          steps: [
            "Do not send money before visiting the property or a live video tour.",
            "Verify the reference number, advertiser identity and property details.",
            "Be careful with prices far below market or pressure to pay quickly.",
            "Use the report page if a listing looks suspicious.",
          ],
        },
        {
          title: "Cost of living in Istanbul",
          steps: [
            "Budget for rent + bills + transport + internet + daily expenses.",
            "Estimate the first payment yourself: rent + deposit + commission + first-month bills.",
            "Cheaper outer districts can cost more in daily transport.",
            "Ask about winter heating costs; some apartments are expensive to heat.",
          ],
        },
      ]

  return (
    <div className="bg-sand-50">
      <section className="bg-ink-950 px-5 py-14 text-white sm:px-8 sm:py-20">
        <div className="mx-auto max-w-4xl">
          <h1 className="font-heading text-2xl font-bold sm:text-4xl">
            {isAr ? "دليل السكن في إسطنبول" : "Istanbul Housing Guide"}
          </h1>
          <p className="mt-4 text-base leading-8 text-white/75 sm:text-lg">
            {isAr
              ? "مقالات ونصائح للعثور على سكنات في اسطنبول، شقق للايجار، اجار غرفة، وتجنب الاحتيال."
              : "Articles and tips to find housing in Istanbul, apartments for rent, rooms for rent, and avoid fraud."}
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-4xl px-5 py-10 sm:px-8">
        <div className="space-y-4">
          {articles.map((a) => (
            <Link
              key={a.href}
              href={a.href}
              className="block rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm transition hover:border-brand-300 hover:shadow-md"
            >
              <h2 className="font-heading text-lg font-bold text-ink-900">{a.title}</h2>
              <p className="mt-2 text-sm leading-7 text-slate-600">{a.body}</p>
            </Link>
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-3xl px-5 pb-12 sm:px-8">
        <h2 className="font-heading text-xl font-bold text-ink-900 sm:text-2xl">
          {isAr ? "أدلة عملية" : "Practical guides"}
        </h2>
        <div className="mt-5 space-y-4">
          {guides.map((guide) => (
            <article
              key={guide.title}
              className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm"
            >
              <h3 className="font-heading text-lg font-bold text-ink-900">
                {guide.title}
              </h3>
              <ol className="mt-3 list-decimal space-y-2 ps-5 text-sm leading-7 text-slate-600">
                {guide.steps.map((step) => (
                  <li key={step}>{step}</li>
                ))}
              </ol>
            </article>
          ))}
        </div>

        <h2 className="mt-10 font-heading text-xl font-bold text-ink-900 sm:text-2xl">
          {isAr ? "سكن حسب الحي" : "Housing by district"}
        </h2>
        <div className="mt-4 flex flex-wrap gap-2">
          {seoDistricts.map((district) => (
            <Link
              key={district.slug}
              href={`/${locale}/istanbul/${district.slug}`}
              className="rounded-full bg-white px-4 py-2 text-sm font-bold text-slate-700 ring-1 ring-slate-200 transition hover:bg-brand-50 hover:text-brand-700"
            >
              {isAr ? district.nameAr : district.nameEn}
            </Link>
          ))}
        </div>

        <h2 className="mt-10 font-heading text-xl font-bold text-ink-900 sm:text-2xl">
          {isAr ? "سكن حسب الجامعة" : "Housing by university"}
        </h2>
        <div className="mt-4 flex flex-wrap gap-2">
          {seoUniversities.map((university) => (
            <Link
              key={university.slug}
              href={`/${locale}/universities/${university.slug}`}
              className="rounded-full bg-white px-4 py-2 text-sm font-bold text-slate-700 ring-1 ring-slate-200 transition hover:bg-brand-50 hover:text-brand-700"
            >
              {isAr ? university.nameAr : university.nameEn}
            </Link>
          ))}
        </div>
      </section>
    </div>
  )
}
