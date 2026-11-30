import { HomePage } from "@/components/marketing/home-page"
import { APP_NAME } from "@/lib/product"

export const metadata = {
  title: APP_NAME,
  description:
    "Arma una cotiza ahora, gratis. La lista a mano se vuelve PDF con tu logo e IVA. En 2 minutos la mandas por WhatsApp.",
}

export default function Page() {
  return <HomePage />
}
