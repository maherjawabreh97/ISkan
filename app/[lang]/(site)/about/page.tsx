import Link from "next/link"
import type { Metadata } from "next"
import { notFound } from "next/navigation"
import { Mail, Phone } from "lucide-react"
import { hasLocale, type Locale } from "@/lib/i18n"

export const dynamic = "force-dynamic"

type Bullet = { lead: string; text: string }

type Section = {
  title: string
  paragraphs: string[]
  bullets?: Bullet[]
  callout?: string
  link?: { label: string; href: string }
}

type Content = {
  title: string
  intro: string[]
  sections: Section[]
  contact: {
    title: string
    paragraphs: string[]
    email: string
    phone: string
    phoneHref: string
  }
  closing: string
  updated: string
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ lang: string }>
}): Promise<Metadata> {
  const { lang } = await params
  const locale: Locale = hasLocale(lang) ? lang : "ar"
  const isAr = locale === "ar"

  return {
    title: isAr ? "من نحن" : "About us",
    description: isAr
      ? "تعرّف على منصة إسكان: منصة إلكترونية لعرض الغرف والشقق السكنية للإيجار في إسطنبول، مع التركيز على الطلاب والمقيمين الجدد."
      : "Learn about Iskan: an online platform for listing rooms and apartments for rent in Istanbul, focused on students and newcomers.",
    alternates: {
      canonical: `https://iskantr.com/${locale}/about`,
      languages: {
        ar: "https://iskantr.com/ar/about",
        en: "https://iskantr.com/en/about",
      },
    },
  }
}

export default async function AboutPage({
  params,
}: {
  params: Promise<{ lang: string }>
}) {
  const { lang } = await params
  if (!hasLocale(lang)) notFound()
  const locale: Locale = lang
  const isAr = locale === "ar"

  const content: Content = isAr
    ? {
        title: "من نحن",
        intro: [
          "إسكان هي منصة إلكترونية متخصصة في عرض الغرف والشقق السكنية للإيجار في مدينة إسطنبول، وتهدف إلى تسهيل عملية البحث عن السكن المناسب من خلال توفير مساحة رقمية تجمع بين الباحثين عن السكن والخيارات السكنية المتاحة.",
          "نولي اهتماماً خاصاً باحتياجات الطلاب والمقيمين الجدد في إسطنبول، وندرك التحديات التي قد تواجههم عند البحث عن مكان مناسب للإقامة، سواء من حيث الموقع أو التكلفة أو موثوقية المعلومات. لذلك، نسعى إلى تقديم تجربة استخدام واضحة وسهلة تساعد المستخدمين على استكشاف الخيارات المتاحة واتخاذ قرارات أكثر وعياً واطمئناناً.",
        ],
        sections: [
          {
            title: "ماذا تقدم منصة إسكان؟",
            paragraphs: [
              "نسعى إلى توفير تجربة عملية ومنظمة للباحثين عن السكن، من خلال عرض إعلانات الغرف والشقق السكنية مع توضيح المعلومات الأساسية المتعلقة بكل إعلان، بما في ذلك الأسعار والمواصفات والتفاصيل المتاحة.",
              "نؤمن بأن وضوح المعلومات يمثل خطوة أساسية في بناء الثقة بين المستخدم والمنصة، ولذلك نحرص على تقديم محتوى منظم يساعد الزائر على مقارنة الخيارات المتاحة واختيار السكن الذي يتناسب مع احتياجاته وإمكاناته.",
              "كما نعمل باستمرار على تطوير المنصة وتحسين خدماتها لتلبية متطلبات الباحثين عن السكن في إسطنبول.",
            ],
          },
          {
            title: "الخصوصية وأمن المعلومات",
            paragraphs: [
              "نضع خصوصية المستخدمين وحماية بياناتهم ضمن أولوياتنا، ونعمل على توفير تجربة استخدام آمنة وموثوقة، مع الحرص على تقليل المعلومات المطلوبة إلى الحد الضروري لتقديم خدمات المنصة.",
              "لا تتطلب منصة إسكان من زوارها تقديم بيانات شخصية حساسة لمجرد تصفح الإعلانات والاطلاع على تفاصيل العقارات المعروضة. كما لا نطلب معلومات مثل كلمات المرور أو البيانات البنكية أو أرقام البطاقات المصرفية من أجل استخدام المنصة.",
              "ونحرص على التعامل مع المعلومات التي يقدمها المستخدمون وفق ممارسات تهدف إلى حماية الخصوصية والحد من الوصول غير المصرح به إليها.",
            ],
            callout:
              "خصوصيتك حق أساسي، واستخدامك للمنصة لا ينبغي أن يكون سبباً لمشاركة معلومات شخصية لا حاجة لنا بها.",
          },
          {
            title: "ابحث عن سكنك بثقة وأمان",
            paragraphs: [
              "ندرك أن البحث عن سكن في مدينة جديدة، وخاصة في بلد مختلف، قد يكون تجربة تتطلب الكثير من الحذر، لا سيما فيما يتعلق بصحة الإعلانات والتعاملات المالية.",
              "ومن هذا المنطلق، نحرص على توعية المستخدمين بأهمية اتخاذ الاحتياطات اللازمة قبل إتمام أي عملية استئجار. ونوصي دائماً باتباع الإرشادات التالية:",
            ],
            bullets: [
              {
                lead: "معاينة العقار",
                text: "احرص على زيارة الغرفة أو الشقة والتأكد من مطابقتها للمواصفات والصور الواردة في الإعلان.",
              },
              {
                lead: "مراجعة عقد الإيجار",
                text: "اقرأ جميع بنود العقد بعناية، وتأكد من فهم الشروط والالتزامات قبل التوقيع.",
              },
              {
                lead: "توثيق المدفوعات",
                text: "تجنب تحويل الأموال قبل التأكد من هوية الطرف الآخر وإتمام الإجراءات اللازمة، واطلب إيصالاً رسمياً مقابل أي مبلغ يتم دفعه، بما في ذلك التأمين.",
              },
              {
                lead: "التحقق من هوية المؤجر",
                text: "تأكد من أن الشخص الذي تتعامل معه مخوّل بتأجير العقار.",
              },
              {
                lead: "الحذر من العروض غير المنطقية",
                text: "تعامل بحذر مع الإعلانات التي تقدم أسعاراً منخفضة بشكل غير معتاد أو تطلب تحويل مبالغ مالية مسبقاً دون ضمانات واضحة.",
              },
            ],
            link: {
              label: "للاطلاع على مزيد من الإرشادات والتوصيات، يمكنك زيارة صفحة التعامل الآمن.",
              href: `/${locale}/safety`,
            },
          },
          {
            title: "جودة الإعلانات والمحتوى",
            paragraphs: [
              "نسعى إلى المحافظة على مستوى جيد من جودة الإعلانات والمعلومات المنشورة على منصة إسكان، ونعمل على تحسين المحتوى المعروض بما يخدم مصلحة المستخدمين ويساعدهم في الوصول إلى خيارات سكنية مناسبة.",
              "ومع ذلك، ننصح المستخدمين دائماً بالتحقق المباشر من تفاصيل العقار وصحة المعلومات مع المؤجر قبل اتخاذ أي قرار أو إجراء أي دفعة مالية.",
              "إن توفير منصة للإعلانات السكنية لا يغني عن ضرورة التحقق من العقار والأطراف المعنية بعملية التأجير.",
            ],
          },
          {
            title: "هل لاحظت إعلاناً غير صحيح؟",
            paragraphs: [
              "مساهمتك تساعدنا على تحسين المنصة والحفاظ على جودة المحتوى المنشور فيها.",
              "إذا لاحظت إعلاناً يحتوي على معلومات غير دقيقة، أو بيانات ناقصة، أو صور ومواصفات مضللة، أو أي محتوى يثير الشكوك، نرجو منك إبلاغنا بذلك.",
              "نقوم بمراجعة البلاغات واتخاذ الإجراء المناسب وفقاً لطبيعة كل حالة، وقد يشمل ذلك طلب توضيحات إضافية أو تعديل المعلومات أو إزالة الإعلان عند الضرورة.",
            ],
            link: {
              label: "إبلاغ عن إعلان",
              href: `/${locale}/report`,
            },
          },
        ],
        contact: {
          title: "تواصل معنا",
          paragraphs: [
            "نؤمن بأهمية التواصل المستمر مع مستخدمي المنصة، ونرحب بجميع الاستفسارات والملاحظات والاقتراحات التي من شأنها المساهمة في تطوير خدمات إسكان وتحسين تجربة الاستخدام.",
            "سواء كنت تبحث عن سكن، أو ترغب في الاستفسار عن المنصة، أو الإبلاغ عن مشكلة، يمكنك التواصل معنا من خلال:",
          ],
          email: "Iskanrealestatetr@gmail.com",
          phone: "+90 543 246 6309",
          phoneHref: "+905432466309",
        },
        closing:
          "إسكان – نعمل على جعل البحث عن السكن في إسطنبول تجربة أكثر سهولة ووضوحاً واطمئناناً.",
        updated: "آخر تحديث: ديسمبر 2026",
      }
    : {
        title: "About us",
        intro: [
          "Iskan is an online platform specialised in listing rooms and apartments for rent in Istanbul. It aims to make finding suitable housing easier by providing a digital space that brings together people looking for housing and the available housing options.",
          "We pay particular attention to the needs of students and newcomers to Istanbul, and we understand the challenges they may face when looking for a suitable place to live — whether in terms of location, cost or the reliability of information. We therefore aim to offer a clear and easy experience that helps users explore available options and make more informed and confident decisions.",
        ],
        sections: [
          {
            title: "What does the Iskan platform offer?",
            paragraphs: [
              "We aim to provide a practical and organised experience for people looking for housing by displaying room and apartment listings with the basic information for each listing, including prices, specifications and available details.",
              "We believe that clear information is an essential step in building trust between the user and the platform, so we are keen to provide organised content that helps visitors compare available options and choose housing that fits their needs and budget.",
              "We also continuously work to develop the platform and improve its services to meet the needs of people looking for housing in Istanbul.",
            ],
          },
          {
            title: "Privacy and data security",
            paragraphs: [
              "User privacy and data protection are among our priorities. We work to provide a safe and reliable experience while keeping the information required to the minimum necessary to provide the platform's services.",
              "The Iskan platform does not require visitors to provide sensitive personal data merely to browse listings and view property details. We also do not ask for information such as passwords, banking data or bank card numbers in order to use the platform.",
              "We handle the information users provide according to practices aimed at protecting privacy and limiting unauthorised access to it.",
            ],
            callout:
              "Your privacy is a fundamental right, and using the platform should not be a reason to share personal information we do not need.",
          },
          {
            title: "Find your housing with confidence and safety",
            paragraphs: [
              "We understand that looking for housing in a new city, especially in a different country, can be an experience that requires great care — particularly regarding the accuracy of listings and financial transactions.",
              "With this in mind, we raise users' awareness of the importance of taking the necessary precautions before completing any rental transaction. We always recommend following these guidelines:",
            ],
            bullets: [
              {
                lead: "Viewing the property",
                text: "Make sure to visit the room or apartment and confirm that it matches the specifications and photos in the listing.",
              },
              {
                lead: "Reviewing the rental contract",
                text: "Read all contract terms carefully and make sure you understand the conditions and obligations before signing.",
              },
              {
                lead: "Documenting payments",
                text: "Avoid transferring money before verifying the identity of the other party and completing the necessary procedures, and ask for an official receipt for any amount paid, including the deposit.",
              },
              {
                lead: "Verifying the landlord's identity",
                text: "Make sure the person you are dealing with is authorised to rent out the property.",
              },
              {
                lead: "Beware of unreasonable offers",
                text: "Be cautious with listings that offer unusually low prices or ask for money transfers in advance without clear guarantees.",
              },
            ],
            link: {
              label: "For more guidelines and recommendations, visit the Safe Viewing page.",
              href: `/${locale}/safety`,
            },
          },
          {
            title: "Listing and content quality",
            paragraphs: [
              "We aim to maintain a good level of quality for the listings and information published on the Iskan platform, and we work to improve the displayed content in a way that serves users' interests and helps them reach suitable housing options.",
              "However, we always advise users to verify the property details and the accuracy of the information directly with the landlord before making any decision or payment.",
              "Providing a housing listings platform does not replace the need to verify the property and the parties involved in the rental process.",
            ],
          },
          {
            title: "Noticed an incorrect listing?",
            paragraphs: [
              "Your contribution helps us improve the platform and maintain the quality of the content published on it.",
              "If you notice a listing with inaccurate information, incomplete data, misleading photos or specifications, or any content that raises doubts, please report it to us.",
              "We review reports and take appropriate action according to the nature of each case. This may include requesting further clarification, amending the information, or removing the listing if necessary.",
            ],
            link: {
              label: "Report a listing",
              href: `/${locale}/report`,
            },
          },
        ],
        contact: {
          title: "Contact us",
          paragraphs: [
            "We believe in the importance of continuous communication with platform users, and we welcome all inquiries, comments and suggestions that help develop Iskan's services and improve the user experience.",
            "Whether you are looking for housing, want to ask about the platform, or report a problem, you can contact us through:",
          ],
          email: "Iskanrealestatetr@gmail.com",
          phone: "+90 543 246 6309",
          phoneHref: "+905432466309",
        },
        closing:
          "Iskan — working to make finding housing in Istanbul easier, clearer and more reassuring.",
        updated: "Last updated: December 2026",
      }

  return (
    <section className="bg-sand-50">
      <div className="mx-auto max-w-2xl px-6 py-9 sm:max-w-3xl sm:px-8 sm:py-12">
        <span className="block h-px w-7 bg-gold-500" />
        <h1 className="mt-4 font-heading text-xl font-bold text-ink-900 sm:text-3xl">
          {content.title}
        </h1>

        <div className="mt-4 space-y-4 text-sm leading-7 text-slate-600 sm:text-[15px] sm:leading-8">
          {content.intro.map((paragraph) => (
            <p key={paragraph}>{paragraph}</p>
          ))}
        </div>

        {content.sections.map((section) => (
          <section key={section.title} className="mt-8 sm:mt-10">
            <h2 className="font-heading text-lg font-bold text-ink-900 sm:text-2xl">
              {section.title}
            </h2>

            <div className="mt-3 space-y-4 text-sm leading-7 text-slate-600 sm:text-[15px] sm:leading-8">
              {section.paragraphs.map((paragraph) => (
                <p key={paragraph}>{paragraph}</p>
              ))}
            </div>

            {section.bullets && (
              <ul className="mt-4 space-y-3">
                {section.bullets.map((bullet) => (
                  <li
                    key={bullet.lead}
                    className="flex gap-3 text-sm leading-7 text-slate-600 sm:text-[15px] sm:leading-8"
                  >
                    <span className="mt-3 size-1.5 shrink-0 rounded-full bg-gold-500" />
                    <span>
                      <strong className="font-bold text-ink-900">
                        {bullet.lead}:
                      </strong>{" "}
                      {bullet.text}
                    </span>
                  </li>
                ))}
              </ul>
            )}

            {section.callout && (
              <p className="mt-4 rounded-2xl bg-brand-50 p-4 text-[13px] font-bold leading-6 text-brand-900 ring-1 ring-brand-100 sm:text-sm sm:leading-7">
                {section.callout}
              </p>
            )}

            {section.link && (
              <Link
                href={section.link.href}
                className="mt-4 inline-flex items-center gap-2 text-sm font-bold text-brand-700 underline decoration-brand-300 underline-offset-4 transition hover:text-brand-800"
              >
                {section.link.label}
              </Link>
            )}
          </section>
        ))}

        <div className="mt-8 rounded-2xl bg-white p-5 ring-1 ring-slate-200/70 sm:mt-10 sm:p-6">
          <h2 className="font-heading text-lg font-bold text-ink-900 sm:text-2xl">
            {content.contact.title}
          </h2>
          <div className="mt-3 space-y-4 text-sm leading-7 text-slate-600 sm:text-[15px] sm:leading-8">
            {content.contact.paragraphs.map((paragraph) => (
              <p key={paragraph}>{paragraph}</p>
            ))}
          </div>
          <div className="mt-5 grid gap-3 sm:grid-cols-2">
            <a
              href={`mailto:${content.contact.email}`}
              className="flex items-center gap-3 rounded-xl bg-sand-50 px-3 py-2.5 ring-1 ring-slate-200/70 transition hover:ring-brand-300 sm:px-4 sm:py-3"
            >
              <span className="grid size-9 shrink-0 place-items-center rounded-lg bg-brand-50 text-brand-700">
                <Mail className="size-4" />
              </span>
              <span className="text-[13px] font-bold text-ink-900 sm:text-sm" dir="ltr">
                {content.contact.email}
              </span>
            </a>
            <a
              href={`tel:${content.contact.phoneHref}`}
              className="flex items-center gap-3 rounded-xl bg-sand-50 px-3 py-2.5 ring-1 ring-slate-200/70 transition hover:ring-brand-300 sm:px-4 sm:py-3"
            >
              <span className="grid size-9 shrink-0 place-items-center rounded-lg bg-brand-50 text-brand-700">
                <Phone className="size-4" />
              </span>
              <span className="text-[13px] font-bold text-ink-900 sm:text-sm" dir="ltr">
                {content.contact.phone}
              </span>
            </a>
          </div>
        </div>

        <p className="mt-8 font-heading text-sm font-bold leading-7 text-ink-900 sm:mt-10 sm:text-base sm:leading-8">
          {content.closing}
        </p>
        <p className="mt-2 text-[11px] font-semibold text-slate-400 sm:text-xs">
          {content.updated}
        </p>
      </div>
    </section>
  )
}
