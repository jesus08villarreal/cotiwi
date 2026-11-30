# Cotiwi

Cotizador web para freelancers y consultores: ítems, IVA 16 %, marca y PDF en MXN.

Auth: correo + contraseña. Sin Google.

## Requisitos

- Node.js 20+
- Un proyecto [Supabase](https://supabase.com) (Auth, Postgres, Storage)

## Setup local

1. Instala dependencias:

```bash
npm install
```

2. Copia variables de entorno:

```bash
copy .env.example .env.local
```

En macOS/Linux usa `cp .env.example .env.local`.

3. Pega en `.env.local` la URL y la anon key de Supabase (Project Settings → API).
   En local deja `NEXT_PUBLIC_APP_URL=http://localhost:3000`.
   En Vercel (producción) debe ser `https://cotiwi.vercel.app`.

4. Corre el SQL en Supabase:
   - SQL Editor → pega el contenido de `supabase/schema.sql`
   - o, si usas CLI: `supabase db push` (aplica `supabase/migrations/`)

   El SQL crea tablas, RLS, el RPC `next_quote_number`, el trigger de signup y los buckets `brand-assets` y `list-photos`.

5. Auth (email):
   - Authentication → Providers → Email: activo
   - URL Configuration:
     - Site URL: `https://cotiwi.vercel.app`
     - Redirect URLs: `https://cotiwi.vercel.app/**` y `http://localhost:3000/**`
   - Los links de confirmación y reset salen de `NEXT_PUBLIC_APP_URL` (`/auth/callback`, `/auth/confirm`, `/auth/reset-password`). Si Site URL o `NEXT_PUBLIC_APP_URL` apuntan a localhost, el correo abre localhost.
   - MVP: desactiva “Confirm email” para que el signup entre de inmediato. Si lo dejas activo, hay que configurar SMTP (Authentication → Emails) o los correos no llegan; la app muestra “Revisa tu correo”.
   - Recuperar contraseña siempre necesita que el correo salga (SMTP o el envío built-in de Supabase).

6. Arranca la app:

```bash
npm run dev
```

Abre [http://localhost:3000](http://localhost:3000).

## Foto de lista a mano

1. El celular sube un JPEG al bucket privado `list-photos` (`{user_id}/{company_id}/{uuid}.jpg`).
2. La Edge Function `read-list` (JWT) descarga la foto, llama visión por **OpenRouter** (`openai/gpt-4o-mini`), cruza el catálogo y devuelve renglones.
3. El usuario confirma. Lo que no estaba se crea en productos; lo que sí, sale con el precio del catálogo.

Secret: `OPENROUTER_API_KEY` en Vercel → Environment Variables y/o Supabase → Project Settings → Edge Functions → Secrets. Nunca `NEXT_PUBLIC_`, nunca en el chat. Sin esa key el flujo queda: la foto sube, no se lee la letra, se puede escribir o usar Armar pedido.

```bash
npx supabase functions deploy read-list --project-ref axtczpmrgbjkpqpmowbd
```

## Scripts

```bash
npm run dev
npm run build
npm run typecheck
npm run lint
npm test
```

## SQL

Fuente de verdad: `supabase/schema.sql` más `supabase/migrations/`.
