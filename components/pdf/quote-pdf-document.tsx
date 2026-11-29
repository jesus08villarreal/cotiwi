import { Document, Page, Text, View, Image, StyleSheet } from "@react-pdf/renderer"
import { formatDateMx, formatMxn } from "@/lib/money"
import { initials } from "@/lib/brand"
import type { Quote, QuoteItem } from "@/lib/quotes/types"

type Props = {
  quote: Quote
  items: QuoteItem[]
  businessName: string
  primaryColor: string
  logoSrc: string | null
  appLogoSrc?: string | null
}

const styles = StyleSheet.create({
  page: {
    paddingTop: 54,
    paddingBottom: 48,
    paddingHorizontal: 54,
    fontFamily: "Helvetica",
    fontSize: 10,
    color: "#0f172a",
  },
  topBar: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    height: 7,
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    marginBottom: 10,
  },
  brandRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  logo: {
    height: 48,
    width: 48,
    objectFit: "contain",
  },
  monogram: {
    height: 48,
    width: 48,
    backgroundColor: "#0F766E",
    color: "#ffffff",
    textAlign: "center",
    paddingTop: 16,
    fontSize: 14,
    fontFamily: "Helvetica-Bold",
  },
  businessName: {
    fontSize: 14,
    fontFamily: "Helvetica-Bold",
  },
  quoteNumber: {
    fontSize: 16,
    fontFamily: "Helvetica-Bold",
    textAlign: "right",
  },
  muted: {
    color: "#64748b",
    fontSize: 9,
  },
  rule: {
    height: 1.5,
    marginTop: 8,
    marginBottom: 16,
  },
  meta: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 18,
  },
  tableHeader: {
    flexDirection: "row",
    color: "#ffffff",
    paddingVertical: 6,
    paddingHorizontal: 8,
    fontFamily: "Helvetica-Bold",
    fontSize: 8,
  },
  row: {
    flexDirection: "row",
    paddingVertical: 7,
    paddingHorizontal: 8,
    borderBottomWidth: 0.5,
    borderBottomColor: "#e2e8f0",
    fontSize: 9,
  },
  colConcept: { width: "38%" },
  colDesc: { width: "24%", color: "#64748b" },
  colQty: { width: "10%", textAlign: "right" },
  colPrice: { width: "14%", textAlign: "right" },
  colTotal: { width: "14%", textAlign: "right" },
  totalsWrap: {
    marginTop: 16,
    alignSelf: "flex-end",
    width: 220,
  },
  totalsRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 4,
  },
  totalStrong: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: 6,
    paddingTop: 6,
    borderTopWidth: 1,
    borderTopColor: "#cbd5e1",
    fontFamily: "Helvetica-Bold",
    fontSize: 12,
  },
  notes: {
    marginTop: 24,
    fontSize: 9,
    color: "#334155",
    lineHeight: 1.4,
  },
  footer: {
    position: "absolute",
    bottom: 24,
    left: 54,
    right: 54,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    fontSize: 8,
    color: "#94a3b8",
  },
  appBrand: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  appLogo: {
    height: 14,
    width: 14,
    objectFit: "contain",
  },
  watermark: {
    position: "absolute",
    top: 320,
    left: 40,
    right: 40,
    textAlign: "center",
    fontSize: 54,
    fontFamily: "Helvetica-Bold",
    color: "#94a3b8",
    opacity: 0.18,
    letterSpacing: 6,
    transform: "rotate(-28deg)",
  },
})

export function QuotePdfDocument({
  quote,
  items,
  businessName,
  primaryColor,
  logoSrc,
  appLogoSrc,
}: Props) {
  const color = primaryColor || "#0F766E"
  const sorted = [...items].sort((a, b) => a.position - b.position)

  return (
    <Document title={`Cotización ${quote.number}`} author={businessName}>
      <Page size="A4" style={styles.page}>
        <View style={[styles.topBar, { backgroundColor: color }]} fixed />
        {quote.status === "draft" ? (
          <Text fixed style={styles.watermark}>
            BORRADOR
          </Text>
        ) : null}

        <View style={styles.header}>
          <View style={styles.brandRow}>
            {logoSrc ? (
              // eslint-disable-next-line jsx-a11y/alt-text -- @react-pdf/renderer Image has no alt
              <Image src={logoSrc} style={styles.logo} />
            ) : (
              <Text style={[styles.monogram, { backgroundColor: color }]}>
                {initials(businessName)}
              </Text>
            )}
            <View>
              <Text style={styles.businessName}>{businessName}</Text>
              <Text style={styles.muted}>Cotización</Text>
            </View>
          </View>
          <View>
            <Text style={[styles.quoteNumber, { color }]}>{quote.number}</Text>
            <Text style={styles.muted}>Vigencia: {formatDateMx(quote.valid_until)}</Text>
          </View>
        </View>
        <View style={[styles.rule, { backgroundColor: color }]} />

        <View style={styles.meta}>
          <View>
            <Text style={styles.muted}>Cliente</Text>
            <Text>{quote.client_name || "—"}</Text>
            {quote.client_company ? <Text>{quote.client_company}</Text> : null}
            {quote.client_email ? <Text style={styles.muted}>{quote.client_email}</Text> : null}
          </View>
        </View>

        <View style={[styles.tableHeader, { backgroundColor: color }]}>
          <Text style={styles.colConcept}>CONCEPTO</Text>
          <Text style={styles.colDesc}>DESCRIPCIÓN</Text>
          <Text style={styles.colQty}>CANT.</Text>
          <Text style={styles.colPrice}>P. UNITARIO</Text>
          <Text style={styles.colTotal}>IMPORTE</Text>
        </View>

        {sorted.length === 0 ? (
          <View style={styles.row}>
            <Text>Sin ítems</Text>
          </View>
        ) : (
          sorted.map((item, index) => (
            <View
              key={item.id}
              style={[styles.row, { backgroundColor: index % 2 === 0 ? "#f8fafc" : "#ffffff" }]}
              wrap={false}
            >
              <Text style={styles.colConcept}>{item.concept || "—"}</Text>
              <Text style={styles.colDesc}>{item.description || ""}</Text>
              <Text style={styles.colQty}>{item.quantity}</Text>
              <Text style={styles.colPrice}>{formatMxn(item.unit_price)}</Text>
              <Text style={styles.colTotal}>{formatMxn(item.line_total)}</Text>
            </View>
          ))
        )}

        <View style={styles.totalsWrap}>
          <View style={styles.totalsRow}>
            <Text style={styles.muted}>Subtotal</Text>
            <Text>{formatMxn(quote.subtotal)}</Text>
          </View>
          {quote.discount_amount > 0 ? (
            <View style={styles.totalsRow}>
              <Text style={styles.muted}>Descuento</Text>
              <Text>-{formatMxn(quote.discount_amount)}</Text>
            </View>
          ) : null}
          <View style={styles.totalsRow}>
            <Text style={styles.muted}>IVA {quote.tax_rate}%</Text>
            <Text>{formatMxn(quote.tax_amount)}</Text>
          </View>
          <View style={styles.totalStrong}>
            <Text>Total MXN</Text>
            <Text>{formatMxn(quote.total)}</Text>
          </View>
        </View>

        {quote.notes ? (
          <View style={styles.notes}>
            <Text style={{ fontFamily: "Helvetica-Bold", marginBottom: 4 }}>Notas y condiciones</Text>
            <Text>{quote.notes}</Text>
          </View>
        ) : null}

        <View style={styles.footer} fixed>
          <View style={styles.appBrand}>
            {appLogoSrc ? (
              // eslint-disable-next-line jsx-a11y/alt-text -- @react-pdf/renderer Image has no alt
              <Image src={appLogoSrc} style={styles.appLogo} />
            ) : null}
            <Text>Generado con Cotiwi</Text>
          </View>
          <Text
            render={({ pageNumber, totalPages }) => `Página ${pageNumber} de ${totalPages}`}
          />
        </View>
      </Page>
    </Document>
  )
}
