# Engineering Portal

İnşaat ve mühendislik şirketlerine satılmak üzere hazırlanan kurumsal portalın demo uygulaması.

- Tanıtım: https://engineering-portal.livstag.com
- Demo: https://engineering-portal-demo.livstag.com
- API: https://engineering-portal-api.livstag.com

Demo girişi: `demo@ornek.com` / `demo2026`

## Tech Stack

- Next.js 15.5 (App Router)
- React 19 / TypeScript
- Tailwind CSS v4
- Shadcn UI (Radix tabanlı)
- React Hook Form + Zod
- Lucide React ikonları
- JWT auth (HttpOnly cookies)
- Çoklu dil desteği (TR, EN, RU, UR)

## Başlangıç

```bash
npm install
npm run dev
```

Uygulama [http://localhost:3000](http://localhost:3000) adresinde çalışır.

## Modüller

- Dashboard
- Projeler (şantiyeler, iş planı, ekip, dosya)
- Kişiler
- Görevler
- Formlar ve başvurular
- Yazışmalar
- Takvim, araçlar, taşeronlar, envanter

## Mimari

- `src/lib/data-service.ts` — Merkezi API servisi
- `src/data/mock-data.json` — Mock veri kaynağı
- `src/app/api/proxy/[...path]` — CORS proxy
- `src/app/api/auth/` — JWT cookie yönetimi
- `src/middleware.ts` — Route koruması

## Ortam Değişkenleri

`.env.local` dosyasını `.env.local.example` üzerinden oluşturun:

- `NEXT_PUBLIC_USE_MOCK=false` — Canlı API
- `NEXT_PUBLIC_API_URL` — Backend API adresi
