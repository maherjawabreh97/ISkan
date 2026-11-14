"use client"

import { useEffect, useMemo, useState } from "react"
import { useRouter } from "next/navigation"
import { motion } from "motion/react"
import { Heart, LayoutGrid, List, Map as MapIcon, RefreshCcw, Search, SearchX, X } from "lucide-react"
import type { Dictionary } from "@/lib/dictionaries/types"
import type { Locale } from "@/lib/i18n"
import type { Property } from "@/lib/properties"
import { PropertyCard } from "@/components/property-card"
import { PropertyListRow } from "@/components/property-list-row"
import { ListingsMap } from "@/components/listings-map"
import { useFavorites } from "@/lib/use-favorites"

type Tab = "all" | "sale" | "rent" | "favorites"
type View = "grid" | "list" | "map"

/** Key used to remember the choice between visits. */
const VIEW_STORAGE_KEY = "iskan:listings-view"

/**
 * The filter values, read on the server from the query string.
 *
 * These arrive as props rather than being read with `useSearchParams`. That hook
 * forces the whole component behind a Suspense boundary that the server renders
 * as a placeholder and only fills in after the client takes over — and if that
 * hand-off does not happen the visitor is left staring at the placeholder with
 * the listings never appearing. Passing them in keeps the page fully rendered.
 */
export interface ListingsFilters {
  q?: string
  city?: string
  type?: string
  sort?: string
  minPrice?: string
  maxPrice?: string
  minBeds?: string
  purpose?: string
  favorites?: string
  view?: string
}

export function ListingsView({
  locale,
  dict,
  allProperties,
  filters,
}: {
  locale: Locale
  dict: Dictionary
  allProperties: Property[]
  filters: ListingsFilters
}) {
  const router = useRouter()
  const favorites = useFavorites()

  const initialTab = (): Tab => {
    if (filters.purpose === "sale" || filters.purpose === "rent") {
      return filters.purpose
    }
    if (filters.favorites === "1") return "favorites"
    return "all"
  }

  const [q, setQ] = useState(() => filters.q ?? "")
  const [city, setCity] = useState(() => filters.city ?? "all")
  const [type, setType] = useState(() => filters.type ?? "all")
  const [sort, setSort] = useState(() => filters.sort ?? "newest")
  const [minPrice, setMinPrice] = useState(() => filters.minPrice ?? "")
  const [maxPrice, setMaxPrice] = useState(() => filters.maxPrice ?? "")
  const [minBeds, setMinBeds] = useState(() => filters.minBeds ?? "all")
  const [tab, setTab] = useState<Tab>(initialTab)
  const [quickFilters, setQuickFilters] = useState<Set<string>>(() => new Set())

  // The URL wins so a shared link always shows what the sender saw; otherwise
  // fall back to whatever this browser picked last time. Read lazily because
  // localStorage does not exist during the server render.
  const [view, setView] = useState<View>(() => {
    if (filters.view === "list" || filters.view === "grid" || filters.view === "map") return filters.view
    if (typeof window === "undefined") return "grid"
    try {
      const stored = window.localStorage.getItem(VIEW_STORAGE_KEY)
      if (stored === "list" || stored === "map") return stored
      return "grid"
    } catch {
      return "grid"
    }
  })

  const chooseView = (next: View) => {
    setView(next)
    try {
      window.localStorage.setItem(VIEW_STORAGE_KEY, next)
    } catch {
      // Private browsing can refuse writes; the view still changes for now.
    }
  }

  useEffect(() => {
    const timer = setTimeout(() => {
      const params = new URLSearchParams()
      if (q.trim()) params.set("q", q.trim())
      if (city && city !== "all") params.set("city", city)
      if (type && type !== "all") params.set("type", type)
      if (sort !== "newest") params.set("sort", sort)
      if (minPrice) params.set("minPrice", minPrice)
      if (maxPrice) params.set("maxPrice", maxPrice)
      if (minBeds !== "all") params.set("minBeds", minBeds)
      if (tab === "favorites") params.set("favorites", "1")
      if (tab === "sale" || tab === "rent") params.set("purpose", tab)
      if (view === "list") params.set("view", "list")
      if (view === "map") params.set("view", "map")
      const query = params.toString()
      const target = `/${locale}/properties${query ? `?${query}` : ""}`

      // Replacing with the address we are already on still counts as a
      // navigation, and on the first render that race cancels the Suspense
      // boundary holding this component — leaving the fallback on screen
      // forever. Only push a URL when it genuinely differs.
      const current = `${window.location.pathname}${window.location.search}`
      if (current === target) return

      router.replace(target, { scroll: false })
    }, 350)
    return () => clearTimeout(timer)
  }, [q, city, type, sort, minPrice, maxPrice, minBeds, tab, view, router, locale])

  const filtered = useMemo(() => {
    const query = q.trim().toLowerCase()
    let list =
      tab === "favorites"
        ? allProperties.filter((property) => favorites.includes(property.slug))
        : tab === "sale" || tab === "rent"
          ? allProperties.filter((property) => property.purpose === tab)
          : allProperties

    if (city !== "all") list = list.filter((p) => p.city === city)
    if (type !== "all") list = list.filter((p) => p.type === type)
    if (quickFilters.size > 0) {
      list = list.filter((p) =>
        [...quickFilters].every((key) => {
          switch (key) {
            case "citizenship": return p.citizenshipEligible === true
            case "installment": return p.installment === true
            case "underConstruction": return p.underConstruction === true
            case "readyToMove": return p.readyToMove === true
            case "luxury": return p.luxury === true
            case "seaView": return p.seaView === true
            case "european": return p.side === "european"
            case "asian": return p.side === "asian"
            default: return true
          }
        }),
      )
    }
    if (minPrice) {
      const min = Number(minPrice)
      if (Number.isFinite(min) && min > 0) list = list.filter((p) => p.price >= min)
    }
    if (maxPrice) {
      const max = Number(maxPrice)
      if (Number.isFinite(max) && max > 0) list = list.filter((p) => p.price <= max)
    }
    if (minBeds !== "all") {
      const beds = Number(minBeds)
      if (Number.isFinite(beds) && beds > 0) {
        list = list.filter((p) => p.bedrooms >= beds)
      }
    }
    if (query) {
      list = list.filter((p) =>
        [
          p.name[locale],
          p.address[locale],
          dict.cities[p.city],
          dict.propertyTypes[p.type],
        ]
          .join(" ")
          .toLowerCase()
          .includes(query),
      )
    }

    const sorted = [...list]
    if (sort === "price-asc") sorted.sort((a, b) => a.price - b.price)
    else if (sort === "price-desc") sorted.sort((a, b) => b.price - a.price)
    else
      sorted.sort(
        (a, b) =>
          new Date(b.dateAdded).getTime() - new Date(a.dateAdded).getTime(),
      )
    return sorted
  }, [allProperties, favorites, q, city, type, sort, minPrice, maxPrice, minBeds, tab, quickFilters, locale, dict])

  const counts = useMemo(() => {
    const byPurpose = (purpose: string) =>
      allProperties.filter((p) => p.purpose === purpose).length
    const favoritesCount = allProperties.filter((p) =>
      favorites.includes(p.slug),
    ).length
    return {
      all: allProperties.length,
      sale: byPurpose("sale"),
      rent: byPurpose("rent"),
      favorites: favoritesCount,
    }
  }, [allProperties, favorites])

  const quickCounts = useMemo(() => {
    const c = (pred: (p: Property) => boolean) => allProperties.filter(pred).length
    return {
      citizenship: c((p) => p.citizenshipEligible === true),
      installment: c((p) => p.installment === true),
      underConstruction: c((p) => p.underConstruction === true),
      readyToMove: c((p) => p.readyToMove === true),
      luxury: c((p) => p.luxury === true),
      seaView: c((p) => p.seaView === true),
      european: c((p) => p.side === "european"),
      asian: c((p) => p.side === "asian"),
    }
  }, [allProperties])

  const hasActive =
    Boolean(q) || city !== "all" || type !== "all" || tab !== "all" ||
    Boolean(minPrice) || Boolean(maxPrice) || minBeds !== "all" || quickFilters.size > 0

  const clearAll = () => {
    setQ("")
    setCity("all")
    setType("all")
    setSort("newest")
    setMinPrice("")
    setMaxPrice("")
    setMinBeds("all")
    setTab("all")
    router.replace(`/${locale}/properties`, { scroll: false })
  }

  const tabs: { key: Tab; label: string; count: number }[] = [
    { key: "all", label: dict.common.all, count: counts.all },
    { key: "sale", label: dict.common.forSale, count: counts.sale },
    { key: "rent", label: dict.common.forRent, count: counts.rent },
    { key: "favorites", label: dict.common.favorites, count: counts.favorites },
  ]

  const inputCls =
    "w-full rounded-xl border-0 bg-sand-100 px-3.5 py-2.5 text-sm font-semibold text-ink-900 outline-none ring-1 ring-slate-200 transition placeholder:text-slate-400 focus:ring-2 focus:ring-brand-600"
  const labelCls = "mb-1.5 block text-xs font-extrabold text-slate-500"

  return (
    <>
      <div className="rounded-2xl bg-white p-4 shadow-sm ring-1 ring-slate-200/70 sm:p-6">
        <div className="scrollbar-none flex gap-2 overflow-x-auto overscroll-x-contain pb-1">
          {tabs.map((item) => {
            const active = tab === item.key
            return (
              <button
                key={item.key}
                type="button"
                onClick={() => setTab(item.key)}
                className={`relative shrink-0 rounded-full px-4 py-2 text-sm font-extrabold transition ${
                  active
                    ? "text-white"
                    : "bg-sand-50 text-slate-600 ring-1 ring-slate-200 hover:bg-sand-100"
                }`}
              >
                {active && (
                  <motion.span
                    layoutId={`tab-${locale}`}
                    className="absolute inset-0 rounded-full bg-brand-600"
                    transition={{ type: "spring", stiffness: 400, damping: 32 }}
                  />
                )}
                <span className="relative flex items-center gap-1.5">
                  {item.key === "favorites" && (
                    <Heart className={`size-3.5 ${active ? "fill-current" : ""}`} />
                  )}
                  {item.label}
                  <span
                    className={`rounded-full px-1.5 py-0.5 text-[10px] font-black ${
                      active ? "bg-white/20 text-white" : "bg-slate-200 text-slate-600"
                    }`}
                  >
                    {item.count}
                  </span>
                </span>
              </button>
            )
          })}
        </div>

        <div className="mt-3 flex flex-wrap gap-2">
          {(
            [
              ["citizenship", dict.common.citizenshipEligibleShort, "emerald"],
              ["installment", dict.common.installment, "blue"],
              ["underConstruction", dict.common.underConstruction, "amber"],
              ["readyToMove", dict.common.readyToMove, "teal"],
              ["luxury", dict.common.luxury, "ink"],
              ["seaView", dict.common.seaView, "sky"],
              ["european", locale === "ar" ? "الجانب الأوروبي" : "European side", "slate"],
              ["asian", locale === "ar" ? "الجانب الآسيوي" : "Asian side", "slate"],
            ] as const
          ).map(([key, label]) => {
            const active = quickFilters.has(key)
            const count = quickCounts[key as keyof typeof quickCounts]
            if (count === 0) return null
            return (
              <button
                key={key}
                type="button"
                onClick={() =>
                  setQuickFilters((prev) => {
                    const next = new Set(prev)
                    if (next.has(key)) next.delete(key)
                    else next.add(key)
                    return next
                  })
                }
                className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-bold transition ${
                  active
                    ? "bg-brand-600 text-white"
                    : "bg-sand-50 text-slate-600 ring-1 ring-slate-200 hover:bg-sand-100"
                }`}
              >
                {label}
                <span
                  className={`rounded-full px-1.5 py-0.5 text-[10px] font-black ${
                    active ? "bg-white/20 text-white" : "bg-slate-200 text-slate-600"
                  }`}
                >
                  {count}
                </span>
              </button>
            )
          })}
        </div>

        <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-8">
          <div className="lg:col-span-2">
            <label className={labelCls} htmlFor="lv-q">
              {dict.common.searchButton}
            </label>
            <div className="relative">
              <Search className="pointer-events-none absolute start-3 top-1/2 size-4 -translate-y-1/2 text-slate-400" />
              <input
                id="lv-q"
                value={q}
                onChange={(event) => setQ(event.target.value)}
                placeholder={dict.common.searchPlaceholder}
                className={`${inputCls} ps-9`}
              />
              {q && (
                <button
                  type="button"
                  onClick={() => setQ("")}
                  className="absolute end-2.5 top-1/2 -translate-y-1/2 rounded-full bg-slate-200 p-0.5 text-slate-500 transition hover:bg-slate-300"
                  aria-label="Clear search"
                >
                  <X className="size-3" />
                </button>
              )}
            </div>
          </div>

          <div>
            <label className={labelCls} htmlFor="lv-city">
              {dict.common.cityLabel}
            </label>
            <select
              id="lv-city"
              value={city}
              onChange={(event) => setCity(event.target.value)}
              className={inputCls}
            >
              <option value="all">{dict.common.allCities}</option>
              {Object.entries(dict.cities).map(([key, label]) => (
                <option key={key} value={key}>
                  {label}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className={labelCls} htmlFor="lv-type">
              {dict.common.propertyType}
            </label>
            <select
              id="lv-type"
              value={type}
              onChange={(event) => setType(event.target.value)}
              className={inputCls}
            >
              <option value="all">{dict.common.allTypes}</option>
              {Object.entries(dict.propertyTypes).map(([key, label]) => (
                <option key={key} value={key}>
                  {label}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className={labelCls} htmlFor="lv-min">
              {dict.common.minPrice}
            </label>
            <input
              id="lv-min"
              type="number"
              min={0}
              value={minPrice}
              onChange={(event) => setMinPrice(event.target.value)}
              placeholder="0"
              className={inputCls}
            />
          </div>

          <div>
            <label className={labelCls} htmlFor="lv-max">
              {dict.common.maxPrice}
            </label>
            <input
              id="lv-max"
              type="number"
              min={0}
              value={maxPrice}
              onChange={(event) => setMaxPrice(event.target.value)}
              placeholder="—"
              className={inputCls}
            />
          </div>

          <div>
            <label className={labelCls} htmlFor="lv-beds">
              {dict.common.beds}
            </label>
            <select
              id="lv-beds"
              value={minBeds}
              onChange={(event) => setMinBeds(event.target.value)}
              className={inputCls}
            >
              <option value="all">{dict.common.all}</option>
              <option value="1">1+</option>
              <option value="2">2+</option>
              <option value="3">3+</option>
              <option value="4">4+</option>
              <option value="5">5+</option>
            </select>
          </div>

          <div>
            <label className={labelCls} htmlFor="lv-sort">
              {dict.common.sortBy}
            </label>
            <select
              id="lv-sort"
              value={sort}
              onChange={(event) => setSort(event.target.value)}
              className={inputCls}
            >
              <option value="newest">{dict.common.sortNewest}</option>
              <option value="price-asc">{dict.common.sortPriceAsc}</option>
              <option value="price-desc">{dict.common.sortPriceDesc}</option>
            </select>
          </div>
        </div>
      </div>

      <div className="mt-8 flex items-center justify-between gap-3">
        <p className="text-sm font-bold text-slate-500">
          {filtered.length} {dict.common.results}
        </p>

        <div className="flex items-center gap-3">
          {/* Grid shows more at once; list fits more per row. Both are one tap
              apart because which one reads better depends on the screen. */}
          <div
            className="flex items-center gap-0.5 rounded-full bg-sand-100 p-0.5 ring-1 ring-slate-200"
            role="group"
            aria-label={dict.common.viewMode}
          >
            {(
              [
                { key: "grid" as const, icon: LayoutGrid, label: dict.common.viewGrid },
                { key: "list" as const, icon: List, label: dict.common.viewList },
                 { key: "map" as const, icon: MapIcon, label: locale === "ar" ? "خريطة" : "Map" },
              ]
            ).map(({ key, icon: Icon, label }) => {
              const active = view === key
              return (
                <button
                  key={key}
                  type="button"
                  onClick={() => chooseView(key)}
                  aria-pressed={active}
                  title={label}
                  className={`grid size-8 place-items-center rounded-full transition ${
                    active
                      ? "bg-white text-brand-700 shadow-sm"
                      : "text-slate-400 hover:text-slate-600"
                  }`}
                >
                  <Icon className="size-4" />
                  <span className="sr-only">{label}</span>
                </button>
              )
            })}
          </div>

          {hasActive && (
            <button
              type="button"
              onClick={clearAll}
              className="inline-flex items-center gap-1.5 text-sm font-extrabold text-brand-700 transition hover:text-brand-600"
            >
              <RefreshCcw className="size-3.5" />
              {dict.common.clearFilters}
            </button>
          )}
        </div>
      </div>

      {filtered.length > 0 ? (
        view === "map" ? (
          <div className="mt-6">
            <ListingsMap properties={filtered} locale={locale} dict={dict} />
          </div>
        ) : view === "list" ? (
          <motion.div
            key="list"
            className="mt-6 flex flex-col gap-3"
            initial={false}
          >
            {filtered.map((property, index) => (
              <motion.div
                key={property.slug}
                initial={{ y: 12 }}
                animate={{ y: 0 }}
                transition={{ duration: 0.35, delay: index * 0.03 }}
              >
                <PropertyListRow
                  property={property}
                  locale={locale}
                  dict={dict}
                />
              </motion.div>
            ))}
          </motion.div>
        ) : (
        <motion.div
          key="grid"
          className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4"
          initial={false}
          transition={{ type: "spring", stiffness: 200, damping: 28 }}
        >
          {filtered.map((property, index) => (
            <motion.div
              key={property.slug}
              initial={{ y: 18 }}
              animate={{ y: 0 }}
              transition={{ duration: 0.45, delay: index * 0.04 }}
            >
              <PropertyCard
                property={property}
                locale={locale}
                dict={dict}
                className="h-full"
              />
            </motion.div>
          ))}
        </motion.div>
        )
      ) : (
        <div className="mt-6 flex flex-col items-center rounded-2xl bg-white px-6 py-16 text-center ring-1 ring-slate-200/70">
          <span className="grid size-16 place-items-center rounded-full bg-sand-100 text-brand-600">
            <SearchX className="size-8" />
          </span>
          <h2 className="mt-5 font-heading text-xl font-bold text-ink-900">
            {dict.common.noResults}
          </h2>
          <p className="mt-2 max-w-md text-sm text-slate-500">
            {dict.common.noResultsDesc}
          </p>
          <button
            type="button"
            onClick={clearAll}
            className="mt-6 inline-flex items-center gap-2 rounded-full bg-brand-600 px-6 py-3 text-sm font-extrabold text-white shadow-lg shadow-brand-700/20 transition hover:bg-brand-500"
          >
            {dict.common.clearFilters}
          </button>
        </div>
      )}
    </>
  )
}