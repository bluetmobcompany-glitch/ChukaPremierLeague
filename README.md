# Chuka Premier League

Independent CPL web application. It shares the existing Chuka Comrades Firebase Authentication project and Supabase project while keeping its own frontend, repository and deployment.

## Local development

1. Install dependencies with `npm install`.
2. Configure the Firebase and Supabase environment variables listed below.
3. Run `npm run dev`.

## Environment variables

- `VITE_FIREBASE_API_KEY`
- `VITE_FIREBASE_AUTH_DOMAIN`
- `VITE_FIREBASE_PROJECT_ID` (existing project: `chuka-comrades-app`)
- `VITE_FIREBASE_STORAGE_BUCKET`
- `VITE_FIREBASE_MESSAGING_SENDER_ID`
- `VITE_FIREBASE_APP_ID`
- `VITE_SUPABASE_URL` (existing project: `https://spjnrsmhqxedixgfmlkm.supabase.co`)
- `VITE_SUPABASE_ANON_KEY`

Never put Firebase Admin credentials or the Supabase service-role key in frontend environment variables.

## Shared backend

CPL uses the existing deployed Supabase schema, storage buckets and Edge Functions. Do not create a second Supabase project or duplicate production data during frontend extraction.
