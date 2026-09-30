# Engineering Portal

İnşaat ve mühendislik şirketlerine satılmak üzere hazırlanan kurumsal portal. Yayın adresleri:

- Uygulama: https://engineering-portal.livstag.com
- API: https://engineering-portal-api.livstag.com

## Tech Stack

- Next.js 15.3 (App Router)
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

## Giriş

Geliştirme modunda boş form ile giriş yapabilirsiniz — mock veriler otomatik yüklenir.

## Modüller

- Dashboard
- Projeler (grid/liste, detay, iş planı, ekip)
- Kişiler (alfabetik indeks, arama)
- Görevler
- Formlar & Başvurularım
- Yazışmalar
- Dosyalar (sürüm takibi)
- Organizasyon Şeması (idari, proje, konum)
- Onboarding sihirbazı

## Mimari

- `src/lib/data-service.ts` — Merkezi API servisi
- `src/data/mock-data.json` — Mock veri kaynağı
- `src/app/api/proxy/[...path]` — CORS proxy
- `src/app/api/auth/` — JWT cookie yönetimi
- `src/middleware.ts` — Route koruması

## Ortam Değişkenleri

`.env.local` dosyasını `.env.local.example` üzerinden oluşturun:

- `NEXT_PUBLIC_USE_MOCK=true` — Mock mod (varsayılan)
- `NEXT_PUBLIC_API_URL` — Backend API adresi
