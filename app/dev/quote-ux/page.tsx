import { notFound } from "next/navigation"
import { QuoteUxLab } from "./lab"

export default function QuoteUxLabPage() {
  if (process.env.NODE_ENV === "production") notFound()
  return <QuoteUxLab />
}
