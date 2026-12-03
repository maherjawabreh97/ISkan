import type { CityKey } from "./dictionaries/types"

/**
 * Approximate centre of each Istanbul district.
 *
 * These are deliberately **not** property coordinates. Public maps and the
 * listing map show a district-level area only; the exact position of a home is
 * never sent to the browser. Keeping one source of truth here also means the
 * map fallback and the detail page agree with each other.
 */
export const CITY_CENTERS: Record<CityKey, [number, number]> = {
  adalar: [40.874, 29.093],
  arnavutkoy: [41.185, 28.741],
  atasehir: [40.992, 29.124],
  avcilar: [40.979, 28.721],
  bagcilar: [41.039, 28.856],
  bahcelievler: [41.002, 28.859],
  bakirkoy: [40.981, 28.877],
  basaksehir: [41.093, 28.802],
  bayrampasa: [41.045, 28.918],
  besiktas: [41.043, 29.009],
  beykoz: [41.134, 29.092],
  beylikduzu: [40.982, 28.64],
  beyoglu: [41.031, 28.977],
  buyukcekmece: [41.02, 28.585],
  catalca: [41.143, 28.461],
  cekmekoy: [41.033, 29.179],
  esenler: [41.043, 28.876],
  esenyurt: [41.034, 28.674],
  eyupsultan: [41.048, 28.934],
  fatih: [41.018, 28.949],
  gaziosmanpasa: [41.059, 28.912],
  gungoren: [41.019, 28.878],
  kadikoy: [40.991, 29.027],
  kagithane: [41.079, 28.967],
  kartal: [40.905, 29.19],
  kayashehir: [41.119, 28.785],
  kucukcekmece: [40.993, 28.774],
  maltepe: [40.935, 29.155],
  pendik: [40.879, 29.234],
  sancaktepe: [41.002, 29.231],
  sariyer: [41.167, 29.057],
  sile: [41.176, 29.613],
  silivri: [41.073, 28.247],
  sisli: [41.06, 28.987],
  sultanbeyli: [40.968, 29.267],
  sultangazi: [41.107, 28.868],
  tuzla: [40.826, 29.3],
  umraniye: [41.016, 29.1],
  uskudar: [41.026, 29.015],
  zeytinburnu: [40.994, 28.909],
  osmanbey: [41.048, 29.01],
  levent: [41.076, 29.013],
  etiler: [41.078, 29.023],
  ortakoy: [41.048, 29.027],
  akatlar: [41.07, 29.045],
  taksim: [41.036, 28.985],
  cihangir: [41.03, 28.985],
  karakoy: [41.024, 28.974],
  firuzaga: [41.028, 28.977],
  harbiye: [41.046, 28.993],
  nisantasi: [41.05, 28.996],
  mecidiyekoy: [41.062, 28.995],
  moda: [40.984, 29.024],
  acibadem: [41.005, 29.07],
  fikirtepe: [40.985, 29.063],
}

export function getCityCenter(city: CityKey): [number, number] | undefined {
  return CITY_CENTERS[city]
}
