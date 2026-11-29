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

   El SQL crea tablas, RLS, el RPC `next_quote_number`, el trigger de signup y el bucket `brand-assets`.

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

## Scripts

```bash
npm run dev
npm run build
npm run typecheck
npm run lint
npm test
```

## SQL

Fuente de verdad: `supabase/schema.sql` (copia de `supabase/migrations/20241129120000_init.sql`).
