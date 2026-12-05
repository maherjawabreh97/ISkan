import Image from "next/image"
import Link from "next/link"
import { notFound } from "next/navigation"
import { Pencil, Plus, Star } from "lucide-react"
import {
  deletePropertyAction,
  setFeaturedBulkAction,
  setFeaturedAction,
} from "@/app/[lang]/admin/actions"
import { ConfirmSubmit } from "@/components/admin/confirm-submit"
import { getAdminDict } from "@/lib/dictionaries/admin"
import { formatPrice } from "@/lib/format"
import { getDictionary, hasLocale, type Locale } from "@/lib/i18n"
import { getAllProperties } from "@/lib/properties-store"

type PageProps = {
  params: Promise<{ lang: string }>
}

export default async function AdminPropertiesPage({ params }: PageProps) {
  const { lang } = await params
  if (!hasLocale(lang)) notFound()
  const locale: Locale = lang
  const t = getAdminDict(locale)
  const dict = await getDictionary(locale)
  const properties = await getAllProperties()

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-black text-white">{t.properties.title}</h1>
          <p className="mt-1 text-sm font-semibold text-white/50">
            {t.properties.subtitle}
          </p>
        </div>
        <Link
          href={`/${locale}/admin/properties/new`}
          className="btn-gold inline-flex items-center gap-2 rounded-full px-6 py-3 text-sm font-black text-ink-950 transition hover:brightness-105"
        >
          <Plus className="size-4" />
          {t.properties.add}
        </Link>
      </div>

      {properties.length === 0 ? (
        <div className="rounded-3xl bg-white p-10 text-center shadow-sm ring-1 ring-slate-200/70">
          <h2 className="text-lg font-black text-ink-900">
            {t.properties.empty}
          </h2>
          <p className="mt-1.5 text-sm font-semibold text-slate-400">
            {t.properties.emptyDesc}
          </p>
        </div>
      ) : (
        <div className="overflow-hidden rounded-3xl bg-white shadow-sm ring-1 ring-slate-200/70">
          <form
            id="featured-bulk"
            action={setFeaturedBulkAction}
            className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 bg-sand-50/70 px-5 py-4"
          >
            <input type="hidden" name="lang" value={locale} />
            <p className="max-w-xl text-xs font-semibold leading-6 text-slate-500">
              {t.properties.featuredBulkHint}
            </p>
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="submit"
                name="featured"
                value="true"
                className="inline-flex items-center gap-1.5 rounded-full bg-gold-400 px-3.5 py-2 text-xs font-extrabold text-ink-950 transition hover:brightness-105"
              >
                <Star className="size-3.5 fill-current" />
                {t.properties.featuredMark}
              </button>
              <button
                type="submit"
                name="featured"
                value="false"
                className="inline-flex items-center gap-1.5 rounded-full bg-slate-100 px-3.5 py-2 text-xs font-extrabold text-ink-900 transition hover:bg-slate-200"
              >
                <Star className="size-3.5" />
                {t.properties.featuredUnmark}
              </button>
            </div>
          </form>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[780px] text-start">
              <thead>
                <tr className="border-b border-slate-100 text-xs font-extrabold text-slate-400">
                  <th className="w-10 px-4 py-4">
                    <span className="sr-only">{t.properties.featured}</span>
                  </th>
                  <th className="px-5 py-4 text-start">
                    {t.properties.property}
                  </th>
                  <th className="px-5 py-4 text-start">
                    {t.properties.purpose}
                  </th>
                  <th className="px-5 py-4 text-start">{t.properties.city}</th>
                  <th className="px-5 py-4 text-start">
                    {t.properties.price}
                  </th>
                  <th className="px-5 py-4 text-start">
                    {t.properties.citizenship}
                  </th>
                  <th className="px-5 py-4 text-end">
                    {t.common.actions}
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {properties.map((property) => (
                  <tr key={property.slug} className="text-sm">
                    <td className="px-4 py-3">
                      <input
                        type="checkbox"
                        name="slugs"
                        value={property.slug}
                        form="featured-bulk"
                        aria-label={`${t.properties.featuredMark}: ${property.name[locale]}`}
                        className="size-4 cursor-pointer rounded border-slate-300 accent-brand-700"
                      />
                    </td>
                    <td className="px-5 py-3">
                      <div className="flex items-center gap-3">
                        <div className="relative size-14 shrink-0 overflow-hidden rounded-xl bg-slate-100 ring-1 ring-slate-200">
                          {property.images[0] && (
                            <Image
                              src={property.images[0]}
                              alt={property.name[locale]}
                              fill
                              sizes="80px"
                              className="object-cover"
                            />
                          )}
                        </div>
                        <div className="min-w-0">
                          <p className="max-w-[240px] truncate font-extrabold text-ink-900">
                            {property.name[locale]}
                          </p>
                          <p className="flex flex-wrap items-center gap-1.5 text-xs font-semibold text-slate-400">
                            {dict.propertyTypes[property.type]}
                            {property.featured ? (
                              <span className="inline-flex items-center gap-1 rounded-full bg-gold-400/20 px-2 py-0.5 text-[10px] font-extrabold text-gold-600">
                                <Star className="size-2.5 fill-current" />
                                {t.properties.featured}
                              </span>
                            ) : null}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="px-5 py-3">
                      <span
                        className={`inline-flex rounded-full px-3 py-1 text-xs font-extrabold ${
                          property.purpose === "rent"
                            ? "bg-emerald-50 text-emerald-700"
                            : "bg-gold-400/20 text-gold-600"
                        }`}
                      >
                        {property.purpose === "rent"
                          ? t.dashboard.forRent
                          : t.dashboard.forSale}
                      </span>
                    </td>
                    <td className="px-5 py-3 font-semibold text-slate-600">
                      {property.address[locale]}
                    </td>
                    <td className="px-5 py-3 font-black text-brand-700">
                      {formatPrice(property.price, property.currency ?? "TRY")}
                    </td>
                    <td className="px-5 py-3 font-semibold text-slate-600">
                      {property.citizenshipEligible
                        ? t.properties.yes
                        : t.properties.no}
                    </td>
                    <td className="px-5 py-3">
                      <div className="flex items-center justify-end gap-2">
                        <form action={setFeaturedAction}>
                          <input type="hidden" name="lang" value={locale} />
                          <input
                            type="hidden"
                            name="slug"
                            value={property.slug}
                          />
                          <input
                            type="hidden"
                            name="featured"
                            value={property.featured ? "false" : "true"}
                          />
                          <button
                            type="submit"
                            title={
                              property.featured
                                ? t.properties.featuredUnmark
                                : t.properties.featuredMark
                            }
                            aria-label={
                              property.featured
                                ? t.properties.featuredUnmark
                                : t.properties.featuredMark
                            }
                            className={`inline-flex size-9 items-center justify-center rounded-full transition ${
                              property.featured
                                ? "bg-gold-400 text-ink-950 hover:brightness-105"
                                : "bg-slate-100 text-slate-500 hover:bg-slate-200 hover:text-gold-600"
                            }`}
                          >
                            <Star
                              className={`size-4 ${
                                property.featured ? "fill-current" : ""
                              }`}
                            />
                          </button>
                        </form>
                        <Link
                          href={`/${locale}/admin/properties/${property.slug}`}
                          className="inline-flex items-center gap-1.5 rounded-full bg-slate-100 px-3.5 py-2 text-xs font-extrabold text-ink-900 transition hover:bg-slate-200"
                        >
                          <Pencil className="size-3.5" />
                          {t.common.edit}
                        </Link>
                        <form action={deletePropertyAction}>
                          <input type="hidden" name="lang" value={locale} />
                          <input
                            type="hidden"
                            name="slug"
                            value={property.slug}
                          />
                          <ConfirmSubmit
                            message={t.common.confirmDelete}
                            label={t.common.delete}
                            className="inline-flex items-center gap-1.5 rounded-full bg-red-50 px-3.5 py-2 text-xs font-extrabold text-red-600 transition hover:bg-red-100"
                          />
                        </form>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  )
}
