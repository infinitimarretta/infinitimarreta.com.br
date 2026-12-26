import { site } from '@/config/site'

export const instagramUrl = (handle: string) => `https://www.instagram.com/${handle}/`

export const instagramPostUrl = (handle: string, postId: string) =>
  `https://www.instagram.com/${handle}/p/${postId}/`

export const mapsUrl = () => {
  const { street, unit, district, city, zip } = site.address
  const query = `${street}, ${unit} — bairro ${district}, ${city} (CEP ${zip})`
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(query)}`
}

export const whatsappUrl = (message?: string) => {
  const url = `https://wa.me/${site.whatsapp.number}`
  return message ? `${url}?text=${encodeURIComponent(message)}` : url
}
