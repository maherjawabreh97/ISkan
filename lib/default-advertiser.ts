/**
 * Contact identity used for rent listings that do not have their own
 * advertiser. Kept in a tiny module so client components can import it without
 * pulling the seed property records into the browser bundle.
 */
export const defaultRentAdvertiser = {
  name: { en: "Iskan Rentals", ar: "إسكان للإيجار" },
  whatsapp: "+905432466309",
  phone: "+905432466309",
  email: "Iskanrealestatetr@gmail.com",
}
