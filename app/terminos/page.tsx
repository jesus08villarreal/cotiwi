import Link from "next/link"
import { buttonVariants } from "@/components/ui/button"
import { APP_NAME, LANDING_CTA_SHORT } from "@/lib/product"
import { AppLogo } from "@/components/brand/app-logo"
import { cn } from "cn"

export const metadata = {
  title: "Términos y condiciones",
  description: `Condiciones de uso de ${APP_NAME}, herramienta de cotizaciones en México.`,
}

export default function TerminosPage() {
  return (
    <div className="flex min-h-svh flex-col bg-background">
      <header className="sticky top-0 z-40 border-b bg-white">
        <div className="mx-auto flex h-14 w-full max-w-3xl items-center justify-between gap-3 px-4">
          <Link href="/" className="flex min-h-11 items-center gap-2">
            <AppLogo className="size-8" />
            <span className="text-sm font-medium">{APP_NAME}</span>
          </Link>
          <Link
            href="/signup"
            className={cn(
              buttonVariants(),
              "h-auto min-h-11 max-w-[11.5rem] whitespace-normal px-2.5 text-center text-[13px] leading-tight"
            )}
          >
            {LANDING_CTA_SHORT}
          </Link>
        </div>
      </header>

      <main className="mx-auto w-full max-w-3xl flex-1 px-4 py-8 sm:py-12">
        <p className="text-xs font-medium uppercase tracking-[0.2em] text-primary">Legal</p>
        <h1 className="mt-2 font-heading text-3xl font-semibold tracking-tight">
          Términos y condiciones
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Última actualización: 29 de noviembre de 2026. Estos términos describen el uso de{" "}
          {APP_NAME} como producto de software. No constituyen asesoría legal, fiscal ni contable.
        </p>

        <div className="prose-sm mt-8 space-y-8 text-sm leading-relaxed text-foreground">
          <section className="space-y-2">
            <h2 className="text-base font-semibold">1. El servicio</h2>
            <p>
              {APP_NAME} es una herramienta en línea para redactar, guardar y descargar cotizaciones
              en pesos mexicanos (MXN). El producto ayuda a presentar precios, desglosar IVA y
              generar un PDF. No emite facturas fiscales, no es un PAC ni un sistema de
              contabilidad.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-base font-semibold">2. Cuenta</h2>
            <p>
              Para usar el servicio creas una cuenta con correo y contraseña. Eres responsable de
              la veracidad de tus datos, de guardar tu acceso y de lo que ocurra en tu cuenta.
              Puedes tener varios negocios asociados a la misma cuenta. Al aceptar estos términos
              queda registro de la fecha de aceptación en tu perfil.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-base font-semibold">3. Cotizaciones, IVA y facturación</h2>
            <p>
              Las cotizaciones que generas son documentos comerciales de tu negocio, no de{" "}
              {APP_NAME}. Tú defines precios, alcance, vigencia, notas e IVA. El 16 % aparece como
              valor por defecto porque es la tasa general en México; debes confirmar si aplica esa
              tasa, una tasa reducida o si el acto está exento. Una cotización de {APP_NAME} no es
              un CFDI, no sustituye una factura y no acredita impuestos.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-base font-semibold">4. Tus clientes y tu marca</h2>
            <p>
              Los nombres, correos, logos y demás datos que capturas son tuyos. Debes contar con
              base legal para tratar datos de tus clientes. {APP_NAME} no se hace responsable de
              ofertas, plazos o trabajos que pactes con terceros a partir de una cotización.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-base font-semibold">5. Uso aceptable</h2>
            <p>
              No uses el servicio para fraude, spam, suplantación o contenido ilícito. No intentes
              acceder a cuentas ajenas ni sobrecargar la plataforma. Podemos suspender una cuenta
              si hay abuso o riesgo para otros usuarios.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-base font-semibold">6. Disponibilidad y cambios</h2>
            <p>
              El servicio se ofrece “tal cual”. Puede haber interrupciones, errores o cambios de
              funciones. Guardamos un esfuerzo razonable por mantener tus datos, pero te
              recomendamos descargar los PDF que necesites conservar. Podemos actualizar estos
              términos; el uso posterior a un cambio implica que los aceptas.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-base font-semibold">7. Propiedad intelectual</h2>
            <p>
              {APP_NAME}, su marca, interfaz y código nos pertenecen. Tu logo, textos de cotización
              y datos de clientes te pertenecen. Nos otorgas una licencia limitada para almacenarlos
              y mostrarlos solo para operar el servicio.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-base font-semibold">8. Datos personales</h2>
            <p>
              Tratamos el correo, nombre y datos de tu cuenta para prestarte el servicio, de
              conformidad con la legislación mexicana aplicable en materia de protección de datos
              personales. No vendemos tu lista de clientes. Si quieres borrar tu cuenta, puedes
              solicitarlo desde el producto o por el canal de contacto que indiquemos en la app.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-base font-semibold">9. Responsabilidad</h2>
            <p>
              En la medida que permita la ley, {APP_NAME} no responde por lucro cesante, pérdida de
              datos, errores en montos, ni por el uso que tú o un cliente den a una cotización. Si
              en algún caso hubiera responsabilidad a nuestro cargo, se limita a lo que hayas
              pagado por el servicio en los tres meses anteriores al reclamo (hoy el producto puede
              ofrecerse sin costo).
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-base font-semibold">10. Ley aplicable</h2>
            <p>
              Estos términos se rigen por las leyes de los Estados Unidos Mexicanos. Cualquier
              controversia se someterá a los tribunales competentes en México, salvo norma
              imperativa en contrario. Si alguna cláusula no pudiera aplicarse, el resto sigue
              vigente.
            </p>
          </section>
        </div>

        <p className="mt-10 text-sm text-muted-foreground">
          Al crear una cuenta o un negocio en {APP_NAME} confirmas que leíste y aceptas estos
          términos.
        </p>
      </main>

      <footer className="border-t py-6 text-center text-xs text-muted-foreground">
        <p className="mb-2">© 2026 {APP_NAME}. Todos los derechos reservados.</p>
        <Link href="/" className="hover:text-foreground hover:underline">
          Volver al inicio
        </Link>
      </footer>
    </div>
  )
}
