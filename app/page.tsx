import { Newsreader } from "next/font/google"
import { HomePage } from "@/components/marketing/home-page"

const newsreader = Newsreader({
  subsets: ["latin"],
  display: "swap",
})

export default function Page() {
  return <HomePage displayClass={newsreader.className} />
}
