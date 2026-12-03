"use client"

import { useEffect, useState } from "react"
import type { Dictionary } from "@/lib/dictionaries/types"
import type { Locale } from "@/lib/i18n"
import type { Property } from "@/lib/properties"
import { getCityCenter } from "@/lib/istanbul"
import Link from "next/link"

/** Stable pseudo-random offset so district pins do not sit on top of each other. */
function hashSlug(value: string): number {
  let hash = 2166136261
  for (let index = 0; index < value.length; index += 1) {
    hash ^= value.charCodeAt(index)
    hash = Math.imul(hash, 16777619)
  }
  return hash >>> 0
}

function approximatePosition(property: Property): [number, number] | null {
  const center = getCityCenter(property.city)
  if (!center) return null
  const hash = hashSlug(property.slug)
  const angle = ((hash % 360) * Math.PI) / 180
  // 350–900 m from the district centre: enough to separate pins, never enough
  // to identify a building.
  const radius = 0.0035 + (((hash >>> 9) % 1000) / 1000) * 0.0055
  return [
    center[0] + Math.cos(angle) * radius,
    center[1] + Math.sin(angle) * radius * 0.72,
  ]
}

type Libs = [typeof import("leaflet"), typeof import("react-leaflet")]

let libsPromise: Promise<Libs> | null = null
function loadLibs(): Promise<Libs> {
  if (!libsPromise) {
    libsPromise = Promise.all([import("leaflet"), import("react-leaflet")]) as Promise<Libs>
  }
  return libsPromise
}

export function ListingsMap({
  properties,
  locale,
  dict,
}: {
  properties: Property[]
  locale: Locale
  dict: Dictionary
}) {
  const [libs, setLibs] = useState<Libs | null>(null)

  useEffect(() => {
    let cancelled = false
    loadLibs().then((loaded) => {
      if (!cancelled) setLibs(loaded)
    })
    return () => {
      cancelled = true
    }
  }, [])

  if (!libs) {
    return (
      <div className="grid h-[60vh] place-items-center rounded-2xl bg-sand-100">
        <div className="size-8 animate-spin rounded-full border-2 border-slate-200 border-t-brand-600" />
      </div>
    )
  }

  const [leaflet, reactLeaflet] = libs
  const { MapContainer, TileLayer, Marker, Popup } = reactLeaflet
  const divIcon = leaflet.divIcon({
    className: "iskan-map-pin",
    html: '<span style="display:block;width:14px;height:14px;border-radius:9999px;background:#0b7075;border:2px solid #fff;box-shadow:0 2px 6px rgba(0,0,0,.3)"></span>',
    iconSize: [14, 14],
    iconAnchor: [7, 7],
  })

  const markers = properties
    .map((p) => {
      const pos = approximatePosition(p)
      if (!pos) return null
      return { property: p, pos }
    })
    .filter(Boolean) as { property: Property; pos: [number, number] }[]

  const center: [number, number] =
    markers.length > 0
      ? [
          markers.reduce((s, m) => s + m.pos[0], 0) / markers.length,
          markers.reduce((s, m) => s + m.pos[1], 0) / markers.length,
        ]
      : [41.0082, 28.9784]

  return (
    <div className="overflow-hidden rounded-2xl ring-1 ring-slate-200/70">
      <MapContainer
        center={center}
        zoom={markers.length > 1 ? 10 : 11}
        scrollWheelZoom={false}
        className="h-[60vh] w-full"
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        {markers.map(({ property, pos }) => (
          <Marker key={property.slug} position={pos} icon={divIcon}>
            <Popup>
              <div className="w-56">
                {property.images[0] && (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={property.images[0]}
                    alt={property.name[locale]}
                    className="h-28 w-full rounded-lg object-cover"
                  />
                )}
                <p className="mt-2 text-sm font-bold">{property.name[locale]}</p>
                <p className="text-xs text-slate-500">
                  {dict.cities[property.city]}
                </p>
                <p className="mt-1 text-sm font-bold text-brand-700">
                  {property.price.toLocaleString()} {property.currency ?? "TRY"}
                </p>
                <Link
                  href={`/${locale}/properties/${property.slug}`}
                  className="mt-2 inline-block text-xs font-bold text-brand-600 underline"
                >
                  {locale === "ar" ? "عرض التفاصيل" : "View details"}
                </Link>
              </div>
            </Popup>
          </Marker>
        ))}
      </MapContainer>
      <p className="border-t border-slate-200/70 bg-white px-4 py-2.5 text-[11px] font-semibold text-slate-400">
        {locale === "ar"
          ? "المواقع تقريبية لحماية خصوصية المالك — العنوان الدقيق يُشارك بعد تأكيد المعاينة."
          : "Locations are approximate to protect the owner's privacy — the exact address is shared after a viewing is confirmed."}
      </p>
    </div>
  )
}
