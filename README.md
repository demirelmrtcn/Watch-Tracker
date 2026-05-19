# 🎬 Watch Tracker

![Next.js](https://img.shields.io/badge/Next.js-16-black?style=for-the-badge&logo=next.js)
![React](https://img.shields.io/badge/React-19-61DAFB?style=for-the-badge&logo=react&logoColor=black)
![TypeScript](https://img.shields.io/badge/TypeScript-007ACC?style=for-the-badge&logo=typescript&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-v4-38B2AC?style=for-the-badge&logo=tailwind-css&logoColor=white)
![Prisma](https://img.shields.io/badge/Prisma-3982CE?style=for-the-badge&logo=Prisma&logoColor=white)

A modern, personalized media tracking application built with Next.js. Keep track of your movies and TV shows, manage watchlists, and organize your favorite cinematic universes into custom collections.

*Modern, kişiselleştirilmiş bir medya takip uygulaması. Filmlerinizi ve dizilerinizi takip edin, izleme listeleri oluşturun ve favori sinematik evrenlerinizi özel seriler (koleksiyonlar) halinde düzenleyin.*

---

## 🌟 Features / Özellikler

### 🇬🇧 English
- **Comprehensive Tracking:** Track your progress across TV show seasons and episodes, or log movies you've watched.
- **Custom Collections (Series):** Group related movies/shows (e.g., "Marvel Cinematic Universe", "Star Wars") into bespoke collections. 
- **Smart Cover Generation:** Automatically suggests dynamic collection covers based on the series name using the TMDB API.
- **ISP Bypass for Images:** Implements a proxy architecture (`wsrv.nl`) to seamlessly bypass ISP-level DNS blocks on TMDB image servers.
- **Avant-Garde UI:** Built with Tailwind CSS v4, Shadcn UI, and Framer Motion for a sleek, glassmorphism-inspired dark mode experience.
- **Secure Authentication:** Integrated NextAuth.js (v5) for robust user session management.

### 🇹🇷 Türkçe
- **Kapsamlı Takip:** Dizi sezonlarındaki ve bölümlerindeki ilerlemenizi takip edin veya izlediğiniz filmleri kaydedin.
- **Özel Seriler (Koleksiyonlar):** Birbiriyle bağlantılı içerikleri (örn. "Marvel Sinematik Evreni", "Yüzüklerin Efendisi") özel koleksiyonlarda gruplayın.
- **Akıllı Kapak Üretimi:** TMDB API kullanarak seri ismine göre otomatik, dinamik kapak fotoğrafları arar ve önerir.
- **Görsel Engellerini Aşma:** Türkiye'deki ISP tabanlı TMDB görsel kısıtlamalarını aşmak için `wsrv.nl` proxy mimarisini kullanır, görselleri hatasız yükler.
- **Avant-Garde Arayüz:** Glassmorphism esintili karanlık mod tasarımı; Tailwind CSS v4, Shadcn UI ve Framer Motion ile hazırlandı.
- **Güvenli Kimlik Doğrulama:** NextAuth.js (v5) ile güçlü ve modern kullanıcı oturumu yönetimi.

---

## 🛠️ Tech Stack / Teknoloji Yığını

- **Framework:** Next.js 16 (App Router)
- **Language:** TypeScript
- **Styling:** Tailwind CSS v4, Framer Motion, Shadcn UI / Base UI
- **Database & ORM:** SQLite + Prisma
- **Authentication:** NextAuth.js
- **Data Source:** TMDB API (The Movie Database)

---

## 🚀 Getting Started / Başlangıç

### Prerequisites / Gereksinimler
- Node.js (v18+)
- npm, pnpm or yarn

### Installation / Kurulum

1. **Clone the repository / Repoyu klonlayın:**
   ```bash
   git clone https://github.com/demirelmrtcn/Watch-Tracker.git
   cd watch-tracker
   ```

2. **Install dependencies / Bağımlılıkları yükleyin:**
   ```bash
   npm install
   ```

3. **Environment Variables / Çevre Değişkenleri:**
   Create a `.env` file in the root directory and add the following:
   *Kök dizinde bir `.env` dosyası oluşturun ve şunları ekleyin:*
   ```env
   DATABASE_URL="file:./dev.db"
   TMDB_API_KEY="your_tmdb_api_key_here"
   AUTH_SECRET="your_nextauth_secret_here"
   ```

4. **Database Setup / Veritabanı Kurulumu:**
   ```bash
   npx prisma db push
   ```

5. **Run the development server / Geliştirme sunucusunu başlatın:**
   ```bash
   npm run dev
   ```

6. Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

