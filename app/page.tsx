import { HomePage } from "@/components/marketing/home-page"
import { APP_NAME } from "@/lib/product"

export const metadata = {
  title: APP_NAME,
  description:
    "Arma una cotización ahora, gratis. El recado a mano se vuelve PDF con tu logo, precios de tu catálogo e IVA. En 2 minutos la mandas por WhatsApp.",
}

export default function Page() {
  return <HomePage />
}
