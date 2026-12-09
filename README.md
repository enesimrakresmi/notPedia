<div align="center">

<h1>notPedia</h1>

<p><strong>Wikipedia makalelerinden kaynaklı araştırma notları.</strong></p>

<p>
  Bir ya da daha fazla makaleyi ekle, araştırma odağını belirle ve düzenli notlarını akış sırasında gör.
</p>

<p>
  <img src="https://img.shields.io/badge/Next.js-16-111827?style=flat-square&logo=next.js" alt="Next.js 16">
  <img src="https://img.shields.io/badge/TypeScript-5-3178C6?style=flat-square&logo=typescript" alt="TypeScript 5">
  <img src="https://img.shields.io/badge/AI-EVREN-6246EA?style=flat-square" alt="EVREN AI">
  <img src="https://img.shields.io/badge/License-MIT-22C55E?style=flat-square" alt="MIT License">
</p>

</div>

---

## Nedir?

**notPedia**, Wikipedia içeriklerini seçtiğin EVREN dil modeliyle yapılandırılmış, kaynak gösteren çalışma notlarına dönüştüren açık kaynaklı bir uygulamadır. Yanıtlar geldikçe ekranda görünür; sonucu Markdown olarak kopyalayabilir veya indirebilirsin.

## Özellikler

- **Birden fazla kaynak:** En fazla beş Wikipedia makalesini birlikte araştır.
- **Araştırma odağı:** Belirli bir soruya veya konuya yönel.
- **Model ve dil seçimi:** Hesabında kullanılabilen metin modellerini ve yanıt dilini seç.
- **Kaynaklı yanıtlar:** Olgusal iddialar ilgili Wikipedia kaynağıyla ilişkilendirilir.
- **Canlı yanıt akışı:** Model yazdıkça notları gör.
- **Konuya uygun görseller:** Uygun olduğunda karşılaştırma tablosu, zaman çizelgesi, grafik veya bilgi kartları oluşturulur.
- **Markdown dışa aktarma:** Notu kopyala veya `.md` dosyası olarak indir.

## Nasıl çalışır?

```mermaid
flowchart LR
    A["Wikipedia bağlantısı"] --> B["Makale metni"]
    B --> C["EVREN modeli"]
    C --> D["Kaynaklı araştırma notları"]
    D --> E["Kopyala veya Markdown indir"]
```

## Hızlı başlangıç

### Gereksinimler

- Node.js
- EVREN API anahtarı ([anahtar oluştur](https://evren.ssyz.org.tr/api-keys))

### Kurulum

```bash
git clone https://github.com/enesimrakresmi/notPedia.git
cd notPedia
npm install
```

`.env.local.example` dosyasını `.env.local` olarak kopyala ve EVREN API anahtarını ekle:

```env
EVREN_API_KEY=anahtarin
EVREN_API_BASE_URL=https://evren-llmapi.ssyz.org.tr/v1
EVREN_MODEL=auto
```

PowerShell'de kopyalamak için:

```powershell
Copy-Item .env.local.example .env.local
```

Geliştirme sunucusunu başlat:

```bash
npm run dev
```

Uygulamayı [http://localhost:3000](http://localhost:3000) adresinde aç.

## Komutlar

| Komut | Açıklama |
| --- | --- |
| `npm run dev` | Geliştirme sunucusunu başlatır |
| `npm test` | Testleri çalıştırır |
| `npm run lint` | ESLint denetimini çalıştırır |
| `npm run build` | Üretim derlemesini oluşturur |
| `npm run start` | Üretim sunucusunu başlatır |

## Teknoloji

Next.js · React · TypeScript · Tailwind CSS · EVREN OpenAI uyumlu API

## Katkıda bulun

Hata bildirimleri ve katkılar memnuniyetle karşılanır. Değişikliklerini bir özellik dalında hazırla ve pull request aç.

## Lisans

MIT
