import { HomePage } from "@/components/marketing/home-page"
import { APP_NAME } from "@/lib/product"

export const metadata = {
  title: APP_NAME,
  description:
    "La lista a mano se vuelve PDF con tu logo e IVA. El precio sale de tus productos. Queda por cliente y la mandas por WhatsApp.",
}

export default function Page() {
  return <HomePage />
}
