import { Document, Page, Text, View, Image, StyleSheet } from "@react-pdf/renderer"
import { formatDateMx, formatMxn } from "@/lib/money"
import { initials } from "@/lib/brand"
import { printableItems } from "@/lib/quotes/calculations"
import { parseQuoteTemplate } from "@/lib/quotes/templates"
import type { Quote, QuoteItem, QuoteTemplateId } from "@/lib/quotes/types"

type Props = {
  quote: Quote
  items: QuoteItem[]
  businessName: string
  primaryColor: string
  logoSrc: string | null
  appLogoSrc?: string | null
  template?: QuoteTemplateId | string | null
}

const base = StyleSheet.create({
  page: {
    paddingTop: 54,
    paddingBottom: 48,
    paddingHorizontal: 54,
    fontFamily: "Helvetica",
    fontSize: 10,
    color: "#0f172a",
  },
  pageMinimal: {
    paddingTop: 62,
    paddingBottom: 52,
    paddingHorizontal: 62,
    fontFamily: "Helvetica",
    fontSize: 9,
    color: "#1e293b",
  },
  pageEditorial: {
    paddingTop: 54,
    paddingBottom: 48,
    paddingHorizontal: 54,
    paddingLeft: 62,
    fontFamily: "Times-Roman",
    fontSize: 10,
    color: "#1c1917",
  },
  pageBold: {
    paddingTop: 0,
    paddingBottom: 48,
    paddingHorizontal: 0,
    fontFamily: "Helvetica",
    fontSize: 10,
    color: "#0f172a",
  },
  topBar: { position: "absolute", top: 0, left: 0, right: 0, height: 7 },
  sideBar: { position: "absolute", top: 0, bottom: 0, left: 0, width: 8 },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    marginBottom: 10,
  },
  brandRow: { flexDirection: "row", alignItems: "center", gap: 10 },
  logo: { height: 48, width: 48, objectFit: "contain" },
  logoBox: {
    height: 48,
    width: 48,
    overflow: "hidden",
    alignItems: "center",
    justifyContent: "center",
  },
  logoSm: { height: 32, width: 32, objectFit: "contain" },
  logoBoxSm: {
    height: 32,
    width: 32,
    overflow: "hidden",
    alignItems: "center",
    justifyContent: "center",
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
  businessName: { fontSize: 14, fontFamily: "Helvetica-Bold" },
  businessNameLight: { fontSize: 16, fontFamily: "Helvetica" },
  businessNameSerif: { fontSize: 20, fontFamily: "Times-Bold" },
  quoteNumber: { fontSize: 16, fontFamily: "Helvetica-Bold", textAlign: "right" },
  muted: { color: "#64748b", fontSize: 9 },
  rule: { height: 1.5, marginTop: 8, marginBottom: 16 },
  hairline: { height: 0.6, marginTop: 10, marginBottom: 16, backgroundColor: "#e2e8f0" },
  meta: { flexDirection: "row", justifyContent: "space-between", marginBottom: 18 },
  tableHeader: {
    flexDirection: "row",
    color: "#ffffff",
    paddingVertical: 6,
    paddingHorizontal: 8,
    fontFamily: "Helvetica-Bold",
    fontSize: 8,
  },
  tableHeaderQuiet: {
    flexDirection: "row",
    color: "#64748b",
    paddingVertical: 6,
    paddingHorizontal: 4,
    fontFamily: "Helvetica",
    fontSize: 7,
    letterSpacing: 1.2,
    borderBottomWidth: 0.8,
    borderBottomColor: "#94a3b8",
  },
  tableHeaderSerif: {
    flexDirection: "row",
    color: "#44403c",
    paddingVertical: 6,
    paddingHorizontal: 4,
    fontFamily: "Times-Bold",
    fontSize: 8,
    letterSpacing: 1.4,
    borderBottomWidth: 0.7,
    borderBottomColor: "#a8a29e",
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
  totalsWrap: { marginTop: 16, alignSelf: "flex-end", width: 220 },
  totalsRow: { flexDirection: "row", justifyContent: "space-between", marginBottom: 4 },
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
  notes: { marginTop: 24, fontSize: 9, color: "#334155", lineHeight: 1.4 },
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
  appBrand: { flexDirection: "row", alignItems: "center", gap: 6 },
  appLogo: { height: 14, width: 14, objectFit: "contain" },
  watermark: {
    position: "absolute",
    top: 18,
    right: 18,
    textAlign: "right",
    fontSize: 9,
    fontFamily: "Helvetica-Bold",
    color: "#64748b",
    opacity: 0.55,
    letterSpacing: 1.4,
  },
  boldBanner: {
    paddingTop: 36,
    paddingBottom: 22,
    paddingHorizontal: 54,
    marginBottom: 22,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-end",
  },
  padX: { paddingHorizontal: 54 },
})

function LogoBlock({
  logoSrc,
  businessName,
  color,
  small,
}: {
  logoSrc: string | null
  businessName: string
  color: string
  small?: boolean
}) {
  if (logoSrc) {
    return (
      <View style={small ? base.logoBoxSm : base.logoBox}>
        {/* @react-pdf/renderer Image has no alt */}
        {/* eslint-disable-next-line jsx-a11y/alt-text */}
        <Image src={logoSrc} style={small ? base.logoSm : base.logo} />
      </View>
    )
  }
  return (
    <Text
      style={[
        base.monogram,
        { backgroundColor: color },
        small ? { height: 32, width: 32, fontSize: 10, paddingTop: 10 } : {},
      ]}
    >
      {initials(businessName)}
    </Text>
  )
}

export function QuotePdfDocument({
  quote,
  items,
  businessName,
  primaryColor,
  logoSrc,
  appLogoSrc,
  template,
}: Props) {
  const color = primaryColor || "#0F766E"
  const kind = parseQuoteTemplate(template)
  const sorted = printableItems(items).sort((a, b) => a.position - b.position)
  const pageStyle =
    kind === "minimal" ? base.pageMinimal : kind === "editorial" ? base.pageEditorial : kind === "bold" ? base.pageBold : base.page
  const headingFont = kind === "editorial" ? "Times-Bold" : "Helvetica-Bold"
  const bodyFont = kind === "editorial" ? "Times-Roman" : "Helvetica"

  const tableHeaderStyle =
    kind === "minimal" ? base.tableHeaderQuiet : kind === "editorial" ? base.tableHeaderSerif : [base.tableHeader, { backgroundColor: color }]

  const footerLeft = kind === "bold" ? 54 : kind === "minimal" ? 62 : 54

  return (
    <Document title={`Cotización ${quote.number}`} author={businessName}>
      <Page size="A4" style={pageStyle}>
        {kind === "classic" ? <View style={[base.topBar, { backgroundColor: color }]} fixed /> : null}
        {kind === "editorial" ? <View style={[base.sideBar, { backgroundColor: color }]} fixed /> : null}

        {quote.status === "draft" ? (
          <Text
            fixed
            style={[
              base.watermark,
              kind === "editorial" ? { fontFamily: "Times-Bold" } : {},
              kind === "bold" ? { color: "#0f172a", opacity: 0.45 } : {},
            ]}
          >
            BORRADOR
          </Text>
        ) : null}

        {kind === "bold" ? (
          <View style={[base.boldBanner, { backgroundColor: color }]}>
            <View style={base.brandRow}>
              <LogoBlock logoSrc={logoSrc} businessName={businessName} color="#0f172a" />
              <View>
                <Text style={{ color: "#ffffff", fontSize: 16, fontFamily: "Helvetica-Bold" }}>
                  {businessName}
                </Text>
                <Text style={{ color: "#ffffff", fontSize: 8, letterSpacing: 1.6 }}>COTIZACIÓN</Text>
              </View>
            </View>
            <View>
              <Text style={{ color: "#ffffff", fontSize: 22, fontFamily: "Helvetica-Bold", textAlign: "right" }}>
                {quote.number}
              </Text>
              <Text style={{ color: "#ffffff", fontSize: 8, textAlign: "right" }}>
                Vigencia: {formatDateMx(quote.valid_until)}
              </Text>
            </View>
          </View>
        ) : (
          <View style={base.header}>
            {kind === "minimal" ? (
              <>
                <View>
                  <LogoBlock logoSrc={logoSrc} businessName={businessName} color={color} small />
                  <Text style={[base.businessNameLight, { marginTop: 10 }]}>{businessName}</Text>
                  <Text style={[base.muted, { letterSpacing: 2, fontSize: 8 }]}>COTIZACIÓN</Text>
                </View>
                <View>
                  <Text style={[base.quoteNumber, { color, fontFamily: "Helvetica", fontSize: 12 }]}>
                    {quote.number}
                  </Text>
                  <Text style={base.muted}>Vigencia {formatDateMx(quote.valid_until)}</Text>
                </View>
              </>
            ) : kind === "editorial" ? (
              <>
                <View>
                  <Text style={[base.muted, { letterSpacing: 2, fontSize: 8 }]}>COTIZACIÓN</Text>
                  <Text style={base.businessNameSerif}>{businessName}</Text>
                </View>
                <View>
                  <LogoBlock logoSrc={logoSrc} businessName={businessName} color={color} small />
                  <Text style={{ fontSize: 14, fontFamily: "Times-Bold", textAlign: "right", marginTop: 6 }}>
                    {quote.number}
                  </Text>
                  <Text style={base.muted}>Vigencia: {formatDateMx(quote.valid_until)}</Text>
                </View>
              </>
            ) : (
              <>
                <View style={base.brandRow}>
                  <LogoBlock logoSrc={logoSrc} businessName={businessName} color={color} />
                  <View>
                    <Text style={base.businessName}>{businessName}</Text>
                    <Text style={base.muted}>Cotización</Text>
                  </View>
                </View>
                <View>
                  <Text style={[base.quoteNumber, { color }]}>{quote.number}</Text>
                  <Text style={base.muted}>Vigencia: {formatDateMx(quote.valid_until)}</Text>
                </View>
              </>
            )}
          </View>
        )}

        {kind === "classic" ? <View style={[base.rule, { backgroundColor: color }]} /> : null}
        {kind === "minimal" ? <View style={base.hairline} /> : null}

        <View style={[base.meta, kind === "bold" ? base.padX : {}]}>
          <View>
            <Text style={base.muted}>Cliente</Text>
            <Text>{quote.client_name || "—"}</Text>
            {quote.client_company ? <Text>{quote.client_company}</Text> : null}
            {quote.client_email ? <Text style={base.muted}>{quote.client_email}</Text> : null}
          </View>
        </View>

        <View style={kind === "bold" ? base.padX : {}}>
          <View style={tableHeaderStyle}>
            <Text style={base.colConcept}>CONCEPTO</Text>
            <Text style={base.colDesc}>DESCRIPCIÓN</Text>
            <Text style={base.colQty}>CANT.</Text>
            <Text style={base.colPrice}>P. UNITARIO</Text>
            <Text style={base.colTotal}>IMPORTE</Text>
          </View>

          {sorted.length === 0 ? (
            <View style={base.row}>
              <Text>Sin conceptos</Text>
            </View>
          ) : (
            sorted.map((item, index) => (
              <View
                key={item.id}
                style={[
                  base.row,
                  kind === "minimal" || kind === "editorial"
                    ? { backgroundColor: "#ffffff", paddingHorizontal: 4 }
                    : { backgroundColor: index % 2 === 0 ? "#f8fafc" : "#ffffff" },
                ]}
                wrap={false}
              >
                <Text style={[base.colConcept, kind === "editorial" ? { fontFamily: "Times-Bold" } : {}]}>
                  {item.concept || "—"}
                </Text>
                <Text style={base.colDesc}>{item.description || ""}</Text>
                <Text style={base.colQty}>{item.quantity}</Text>
                <Text style={base.colPrice}>{formatMxn(item.unit_price)}</Text>
                <Text style={base.colTotal}>{formatMxn(item.line_total)}</Text>
              </View>
            ))
          )}

          <View style={base.totalsWrap}>
            <View style={base.totalsRow}>
              <Text style={base.muted}>Subtotal</Text>
              <Text>{formatMxn(quote.subtotal)}</Text>
            </View>
            {quote.discount_amount > 0 ? (
              <View style={base.totalsRow}>
                <Text style={base.muted}>Descuento</Text>
                <Text>-{formatMxn(quote.discount_amount)}</Text>
              </View>
            ) : null}
            <View style={base.totalsRow}>
              <Text style={base.muted}>IVA {quote.tax_rate}%</Text>
              <Text>{formatMxn(quote.tax_amount)}</Text>
            </View>
            <View style={[base.totalStrong, { fontFamily: headingFont, color: kind === "minimal" ? "#0f172a" : color }]}>
              <Text>Total MXN</Text>
              <Text>{formatMxn(quote.total)}</Text>
            </View>
          </View>

          {quote.notes ? (
            <View style={base.notes}>
              <Text style={{ fontFamily: headingFont, marginBottom: 4 }}>Notas y condiciones</Text>
              <Text style={{ fontFamily: bodyFont }}>{quote.notes}</Text>
            </View>
          ) : null}
        </View>

        <View style={[base.footer, { left: footerLeft, right: footerLeft }]} fixed>
          <View style={base.appBrand}>
            {appLogoSrc ? (
              // eslint-disable-next-line jsx-a11y/alt-text -- @react-pdf/renderer Image has no alt
              <Image src={appLogoSrc} style={base.appLogo} />
            ) : null}
            <Text>Generado con Cotiwi</Text>
          </View>
          <Text render={({ pageNumber, totalPages }) => `Página ${pageNumber} de ${totalPages}`} />
        </View>
      </Page>
    </Document>
  )
}
