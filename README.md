# Cotiwi

Cotizador web para freelancers y consultores: ítems, IVA 16 %, marca y PDF en MXN.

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

4. Corre el SQL en Supabase:
   - SQL Editor → pega el contenido de `supabase/schema.sql`
   - o, si usas CLI: `supabase db push` (aplica `supabase/migrations/`)

   El SQL crea tablas, RLS, el RPC `next_quote_number`, el trigger de signup y el bucket `brand-assets`.

5. Auth:
   - Authentication → Providers → Email: activo
   - En local puedes desactivar “Confirm email”
   - Google: crea credenciales OAuth en Google Cloud, pégalas en Supabase → Authentication → Providers → Google
   - Redirect URLs en Supabase: `http://localhost:3000/auth/callback` (y el dominio de producción cuando exista)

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

## Google OAuth

1. Google Cloud Console → Credentials → OAuth client (Web)
2. Authorized redirect URI de Google: `https://<project-ref>.supabase.co/auth/v1/callback`
3. Client ID y secret → Supabase Auth → Google
4. En la app, el botón “Continuar con Google” redirige a `/auth/callback` y luego al onboarding (`/app/onboarding`) o al panel si ya configuraste tu marca.

## SQL

Fuente de verdad: `supabase/schema.sql` (copia de `supabase/migrations/20241129120000_init.sql`).
