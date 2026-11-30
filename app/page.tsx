import { HomePage } from "@/components/marketing/home-page"
import { APP_NAME } from "@/lib/product"

export const metadata = {
  title: APP_NAME,
  description:
    "Cotiza en el celular. IVA 16 % y PDF al WhatsApp. Para refaccionarias, talleres y oficios.",
}

export default function Page() {
  return <HomePage />
}
