import { HomePage } from "@/components/marketing/home-page"
import { APP_NAME } from "@/lib/product"

export const metadata = {
  title: APP_NAME,
  description:
    "Tus clientes te van a ver más profesional. Un PDF serio, en el celular, por WhatsApp. Para refaccionarias, talleres y oficios.",
}

export default function Page() {
  return <HomePage />
}
