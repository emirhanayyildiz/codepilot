# CodePilot

[![CI](https://github.com/emirhanayyildiz/codepilot/actions/workflows/ci.yml/badge.svg?branch=main)](https://github.com/emirhanayyildiz/codepilot/actions) [![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE) [![TypeScript](https://img.shields.io/badge/TypeScript-5.x-3178C6?logo=typescript&logoColor=white)](https://www.typescriptlang.org/)

**CodePilot**, HTML, CSS ve JavaScript başta olmak üzere farklı dillerde kod üretme, düzenleme ve projeleri önizleme amacıyla geliştirilmiş yapay zekâ destekli bir kodlama çalışma alanıdır.

**Canlı demo:** [CodePilot on Vercel](https://codepilot-ai-psi-seven.vercel.app/)  
**Geliştirici:** Emirhan Ayyıldız · GökRadar Ar-Ge

## Özellikler

- Sohbet tabanlı kodlama arayüzü.
- HTML, CSS ve JavaScript dosyalarını ayrı ayrı yönetebilen proje çalışma alanı.
- Kod blokları ve proje önizlemesi.
- Dil seçimi ve konuşma geçmişi yönetimi.
- Paylaşılabilir web sitesi/proje akışları için sunucu tarafı altyapı.

## Teknoloji altyapısı

- React 19 ve TypeScript
- TanStack Start / TanStack Router
- Vite
- Tailwind CSS 4
- AI SDK
- Supabase entegrasyonu
- Drizzle ORM yapılandırması

## Gereksinimler

- [Bun](https://bun.sh/) (önerilen paket yöneticisi)
- Harici servisler için gerekli ortam değişkenleri ve servis bağlantıları

## Kurulum

```bash
git clone https://github.com/emirhanayyildiz/codepilot.git
cd codepilot
bun install
bun run dev
```

Harici servis bağlantılarını kendi sunucu ortamınızda yapılandırın. Gizli anahtarları kaynak koda veya istemci tarafında erişilebilen `VITE_*` değişkenlerine koymayın.

## Komutlar

| Komut | Açıklama |
| --- | --- |
| `bun run dev` | Geliştirme sunucusunu başlatır. |
| `bun run build` | Üretim derlemesi oluşturur. |
| `bun run preview` | Üretim derlemesini önizler. |
| `bun run lint` | ESLint kontrollerini çalıştırır. |
| `bun run format` | Prettier ile biçimlendirme yapar. |
| `bun test` | Bun test çalıştırıcısıyla testleri çalıştırır. |

## Yapılandırma

Bu depo kaynak kodunu içerir; harici servis hesaplarını veya gizli ortam değişkenlerini içermez. Supabase ve yapay zekâ servislerinin çalışması için ilgili bağlantıların/anahtarların sunucu ortamında ayrıca tanımlanması gerekir. `.env` dosyalarını GitHub'a yüklemeyin.

Ek kurulum notları için [KURULUM.md](./KURULUM.md) dosyasına bakın.

## Testler

Arşivdeki `TEST-SONUCLARI.txt` raporu, 7 test dosyasında **33 başarılı, 0 başarısız** test sonucu bildirir. Bu, arşivde bulunan test raporudur; başka bir ortamda yeniden çalıştırma sonucu farklı olabilir.

## Lisans

Bu proje MIT Lisansı altında yayımlanmıştır. Ayrıntılar için [LICENSE](LICENSE) dosyasına bakın.
