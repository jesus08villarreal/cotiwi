export const stripeEnabled = () => Boolean(process.env.STRIPE_SECRET_KEY)

export async function createQuoteCheckoutSession(input: {
  quoteId: string
  amountMxn: number
  customerEmail: string
}): Promise<never> {
  void input
  throw new Error("Stripe no está habilitado en el MVP")
}
