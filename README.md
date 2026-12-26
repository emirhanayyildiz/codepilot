# CodePilot

[![CI](https://github.com/emirhanayyildiz/codepilot/actions/workflows/ci.yml/badge.svg?branch=main)](https://github.com/emirhanayyildiz/codepilot/actions) [![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE) [![TypeScript](https://img.shields.io/badge/TypeScript-5.x-3178C6?logo=typescript&logoColor=white)](https://www.typescriptlang.org/)

**CodePilot**, web projeleri oluşturma, kodu düzenleme ve önizleme akışlarını yapay zekâ destekli bir çalışma alanında birleştirmeyi amaçlayan bir geliştirici aracıdır.

- **Canlı demo:** https://codepilot-ai-psi-seven.vercel.app/
- **Mimari:** [ARCHITECTURE.md](ARCHITECTURE.md)
- **Kurulum:** [KURULUM.md](KURULUM.md)
- **CI sonuçları:** [GitHub Actions](https://github.com/emirhanayyildiz/codepilot/actions)

## Teknoloji

- React 19, TypeScript
- TanStack Start / Router, Vite
- Tailwind CSS 4
- AI SDK entegrasyonları
- Supabase istemci entegrasyonu ve Drizzle yapılandırması
- Bun test runner

## Sistem akışı

```mermaid
flowchart TD
  A[User] --> B[React UI]
  B --> C[TanStack routes]
  C --> D[Server-side app]
  D --> E[AI provider integration]
  D --> F[Configured data services]
  B --> G[Project editor and preview]
```

## Kurulum

Bun kurulu olmalıdır:

```bash
git clone https://github.com/emirhanayyildiz/codepilot.git
cd codepilot
bun install
bun run dev
```

Harici servis bağlantılarını kendi sunucu ortamınızda yapılandırın. Gizli anahtarları kaynak koda veya istemci tarafında erişilebilen `VITE_*` değişkenlerine koymayın.

## Kalite kontrolleri

```bash
bun run test
bun run lint -- --rule 'prettier/prettier: off'
bun run build
```

CI; testleri, ESLint'i ve üretim derlemesini çalıştırır. Testlerin başarılı olması tek başına üretim derlemesinin başarılı olduğu anlamına gelmez. Son incelemede `src/routes/chat.$threadId.tsx` içindeki `ChatWindow` import'u çözümlenemediği için build başarısızdı. Bu sorun giderilip CI yeşile dönmeden üretim build'i başarılı olarak sunulmamaktadır.

## Güvenlik

- Gizli anahtarlar yalnızca sunucu ortamında tutulmalıdır.
- Kullanıcı girdileri ve model çıktıları güvenilmeyen veri olarak ele alınmalıdır.
- Önizleme ve dış URL akışlarında doğrulama/izolasyon uygulanmalıdır.
- Supabase erişim politikaları ve migration izinleri canlıya çıkmadan incelenmelidir.

## Lisans

MIT — [LICENSE](LICENSE).
