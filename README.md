<div align="center">

```
███╗   ██╗ ██████╗ ████████╗██████╗ ███████╗██████╗ ██╗ █████╗ 
████╗  ██║██╔═══██╗╚══██╔══╝██╔══██╗██╔════╝██╔══██╗██║██╔══██╗
██╔██╗ ██║██║   ██║   ██║   ██████╔╝█████╗  ██║  ██║██║███████║
██║╚██╗██║██║   ██║   ██║   ██╔═══╝ ██╔══╝  ██║  ██║██║██╔══██║
██║ ╚████║╚██████╔╝   ██║   ██║     ███████╗██████╔╝██║██║  ██║
╚═╝  ╚═══╝ ╚═════╝    ╚═╝   ╚═╝     ╚══════╝╚═════╝ ╚═╝╚═╝  ╚═╝
```

**`Wikipedia → AI → Ders Notu`** — sıfırdan sonuca, saniyeler içinde.

[![Next.js](https://img.shields.io/badge/Next.js_16-000000?style=for-the-badge&logo=nextdotjs&logoColor=white)](https://nextjs.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?style=for-the-badge&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-06B6D4?style=for-the-badge&logo=tailwindcss&logoColor=white)](https://tailwindcss.com/)
[![EVREN](https://img.shields.io/badge/EVREN-OpenAI_Compatible-6246EA?style=for-the-badge&logo=openai&logoColor=white)](https://evren.ssyz.org.tr/llm-inference)
[![License: MIT](https://img.shields.io/badge/License-MIT-22C55E?style=for-the-badge)](LICENSE)

</div>

---

## `_` Nedir?

**notPedia**, bir Wikipedia bağlantısını yapıştırdığında sihir başlayan bir araçtır.

Makaleyi çeker → EVREN Auto Router ile işler → Yapılandırılmış ders notuna dönüştürür.
Sonucu ekranda görürsün, bir tıkla kopyalarsın ya da `.md` dosyası olarak indirirsin.

> Karmaşıklığı gizle. Sadeliği göster.

---

## `◈` Temel Özellikler

```
┌─────────────────────────────────────────────────────────┐
│  &  Akıllı Wikipedia Çekici                             │
│     · tr / en / de / fr · tüm dil varyantları           │
│     · Mobil linkler & yönlendirmeler otomatik çözülür   │
│     · Reklamsız, saf düz metin çekimi                   │
├─────────────────────────────────────────────────────────┤
│  &  EVREN OpenAI Uyumlu API Entegrasyonu                │
│     · Özet  ·  Önemli Noktalar                          │
│     · Anahtar Terimler  ·  Çıkarımlar                   │
│     · Hesapta kullanılabilir model seçimi               │
│     · Model açıklaması ve çıktı dili seçimi              │
│     · Birden fazla Wikipedia kaynağını birlikte araştırma│
│     · EVREN döndürdüğünde giriş/çıkış token kullanımı    │
│     · İsteğe bağlı araştırma odağı                        │
│     · Yanıtların aşamalı akışı                          │
├─────────────────────────────────────────────────────────┤
│  &  İçeriğe Uygun Araştırma Görselleri                  │
│     · Grafik · karşılaştırma · zaman çizelgesi          │
│     · Süreç akışı · formül · bilgi kartları             │
├─────────────────────────────────────────────────────────┤
│  &  Zengin Markdown Çıktı                               │
│     · react-markdown + remark-gfm                       │
│     · Tek tıkla panoya kopyala                          │
│     · .md dosyası olarak indir (Blob API)               │
├─────────────────────────────────────────────────────────┤
│  &  Aşamalı Yüklenme Animasyonu                         │
│     · Adım adım geri bildirim                           │
│     · Kapsamlı hata yönetimi                            │
└─────────────────────────────────────────────────────────┘
```

---

## `◈` Teknoloji Yığını

| Katman | Teknoloji |
|:--|:--|
| **Framework** | Next.js 16 — App Router |
| **Dil** | TypeScript 5 |
| **Stil** | Tailwind CSS + @tailwindcss/typography |
| **Markdown** | react-markdown · remark-gfm |
| **İkonlar** | Lucide React |
| **Yapay Zekâ** | EVREN LLM API — kullanılabilir model seçimi |
| **API Katmanı** | Next.js Route Handlers (Edge Ready) |

---

## `◈` Dosya Haritası

```
notPedia/
│
├── app/
│   ├── api/summarize/
│   │   └── route.ts          ← Wikipedia + EVREN orkestrasyon
│   ├── globals.css           ← Cam efektleri & özel stiller
│   ├── layout.tsx            ← Kök layout · SEO meta
│   └── page.tsx              ← Ana UI & state yönetimi
│
├── components/
│   ├── Header.tsx            ← Üst gezinme & logo
│   ├── SearchBar.tsx         ← Kaynaklar, dil, model ve odak
│   ├── LoadingState.tsx      ← Animasyonlu yükleme kartı
│   ├── ResultCard.tsx        ← Markdown render · kopyala · indir
│   └── ErrorAlert.tsx        ← Hata & yönlendirme kartı
│
├── lib/
│   ├── types.ts              ← TypeScript arayüzleri
│   ├── wikipedia.ts          ← URL ayrıştırıcı & API istemcisi
│   └── evren.ts              ← EVREN OpenAI uyumlu istemcisi
│
├── .env.local.example        ← Çevre değişkeni şablonu
└── next.config.mjs
```

---

## `◈` Kurulum

### 1 — Depoyu Klonla

```bash
git clone https://github.com/enesimrakresmi/notPedia.git
cd notPedia
```

### 2 — Bağımlılıkları Yükle

```bash
npm install
```

### 3 — API Anahtarını Ayarla

```bash
cp .env.local.example .env.local
```

`.env.local` içine EVREN'den oluşturduğun API anahtarını ekle:

```env
EVREN_API_KEY=your_evren_api_key_here
EVREN_API_BASE_URL=https://evren-llmapi.ssyz.org.tr/v1
EVREN_MODEL=auto
```

`auto`, EVREN'in uygun çevrimiçi modeli otomatik seçmesini sağlar. API anahtarını yalnızca sunucu tarafında kullanılan `.env.local` dosyasında tut; istemci koduna veya Git'e ekleme.

> - **API anahtarı:** [EVREN API Keys](https://evren.ssyz.org.tr/api-keys)
> - **API dokümantasyonu:** [EVREN LLM Çıkarımı](https://evren.ssyz.org.tr/llm-inference)

### 4 — Geliştirme Sunucusunu Başlat

```bash
npm run dev
```

`http://localhost:3000` — açılır, kullanıma hazır.

### Testler

```bash
npm test
```

### 5 — Production Derlemesi

```bash
npm run build
npm run start
```

---

## `◈` Nasıl Kullanılır?

```
1.  Bir ila beş Wikipedia makale bağlantısı ekle
        ↓
2.  Modeli ve yanıt dilini seç
        ↓
3.  İstersen araştırma odağını ekle ve araştırmayı başlat
        ↓
4.  Kaynaklı raporu oku; token kullanımını gör, kopyala veya indir
```

**Desteklenen link formatları:**

```
https://tr.wikipedia.org/wiki/Yapay_zekâ
https://en.wikipedia.org/wiki/Artificial_intelligence
https://en.m.wikipedia.org/wiki/Machine_learning       ← mobil link
https://de.wikipedia.org/wiki/K%C3%BCnstliche_Intelligenz  ← kodlanmış URL
```

---

## `◈` Yapay Zekâ Çıktı Formatı

Yanıt, bir ila beş Wikipedia kaynağının sentezini, seçilen çıktı dilini ve araştırma odağını dikkate alır. Markdown metni akış sırasında gösterilir; görsel türü konuya göre seçilir: genel kişi/ülke/kurum profillerinde anlamlı ölçüler için istatistik kartları, tarih odaklı sorularda zaman çizelgesi, karşılaştırmalarda tablo, süreçlerde akış kullanılır. Zaman çizelgesi her yanıt için varsayılan değildir. Bu bileşenler sayfa içinde çizilen grafik, tablo veya bilgi kartlarıdır; fotoğraf ya da yapay zekâ görseli üretilmez. Kopyalama ve `.md` indirme sırasında yapılandırılmış bloklar ham JSON yerine taşınabilir Markdown tablolarına ve listelerine dönüştürülür. EVREN model kataloğu beş dakika cachelenir; aynı model listesi kısa aralıklarla tekrar çekilmez. Metin üretmeyen karar/OCR modelleri araştırma seçeneklerine dahil edilmez. Katalogda `reasoning_effort` desteği belirtilen modellere düşük akıl yürütme düzeyi gönderilir; desteklenmiyorsa bu parametre olmadan tekrar denenir. Yanıt kısa ve tamamlanmış tutulmaya çalışılır; çıkış tokenı üst sınırı model bağlamına göre en fazla 4.000'dir ve model bu sınıra ulaştığını bildirirse yanıt eksik olarak işaretlenir. EVREN akışında token kullanımı döndürülmezse arayüz bunun mevcut olmadığını açıkça belirtir; token sayısı tahmini değerle değiştirilmez. Model güç profili de katalog metaverisi yoksa yalnızca adından tahmin edilir ve böyle olduğu işaretlenir.

```markdown
## 📌 Özet
Makalenin ana fikrini özetleyen kısa paragraf.

## Bağlama uygun bölümler
Başlıklar araştırma içeriğine göre değişir; yapılandırılmış görseller akış sırasında hazır oldukça oluşturulur.
```

---

## `◈` Katkı

```bash
# Fork → Branch → Commit → PR

git checkout -b feat/your-feature
git commit -m "feat: açıklama"
git push origin feat/your-feature
```

Her türlü katkı açıktır — hata raporu, özellik önerisi, PR.

---

<div align="center">

**notPedia** · MIT Lisansı · [enesimrakresmi](https://github.com/enesimrakresmi)

`Wikipedia'yı ders notuna çeviren araç.`

</div>
