# notPedia Kod İncelemesi ve Düzeltme Raporu

**Tarih:** 9 Aralık 2026  
**Kapsam:** Uygulama sayfaları ve bileşenleri, API route'u, Wikipedia/Z.ai istemcileri, yapılandırma, bağımlılıklar ve README.  
**Durum:** İnceleme bulguları için seçilen düzeltmeler uygulandı; aşağıdaki doğrulamalar başarılı.

## Özet

| # | Severity | File | Lines | Vulnerability | Confidence |
|---|----------|------|-------|---------------|------------|
| 1 | 🔴 CRITICAL | `package-lock.json`, `package.json` | 6798–6799; 16 | Next.js 14.2.35, Windows App Router sunucularında RCE riski taşıyan GHSA-p293-qw3h-jr36 kapsamındaydı. Next.js 16.5.1'e yükseltilerek düzeltildi. | 9/10 |
| 2 | 🟡 MEDIUM | `lib/wikipedia.ts`, `lib/zai.ts` | 118; 73 | Dış isteklerde zaman aşımı yoktu; her iki istemciye zaman aşımı ve iptal eklendi. | 8/10 |
| 3 | 🟡 MEDIUM | `app/layout.tsx` | 12–14 | `maximumScale: 1` yakınlaştırmayı engelliyordu; kısıt kaldırıldı. | 10/10 |
| 4 | ⚪ LOW | `lib/wikipedia.ts`, `lib/wikipedia.test.ts` | 18–25; 32–35 | Hatalı Wikipedia benzeri hostname kabul edilebiliyordu; hostname doğrulaması sıkılaştırıldı ve regresyon testi eklendi. | 10/10 |
| 5 | ⚪ LOW | `package.json`, `lib/wikipedia.test.ts` | 9; 5–43 | Otomatik test yoktu; URL ayrıştırması için beş test ve `npm test` komutu eklendi. | 10/10 |
| 6 | ⚪ LOW | `app/layout.tsx`, `components/Header.tsx`, `README.md` | 3, 41; 65, 149 | README'de belirtilen Header kullanılmıyordu; layout'a eklendi, gezinme Next Link'e taşındı ve dokümantasyon güncellendi. | 10/10 |

## Bulgular ve yapılan düzeltmeler

### 1. Next.js Windows dağıtımlarında kritik RCE riski

- **İlk durum:** Lockfile, Next.js 14.2.35'i çözüyordu. GHSA-p293-qw3h-jr36, etkilenen sürümlerde Windows dosya sistemi kullanan App Router sunucularında uzaktan kod çalıştırma riski bildiriyor.
- **Düzeltme:** Next.js ve ilgili ESLint yapılandırması 16.5.1'e yükseltildi; React ve React tür tanımları Next.js 16 ile önerilen React 19 sürümüne yükseltildi.
- **Ek bağımlılık temizliği:** `postcss-selector-parser` ve `source-map-js` için güvenli sürüm override'ları eklendi. Son `npm audit` sonucu sıfır bilinen güvenlik açığı.
- **Koşul:** İlk RCE bulgusunun üretim etkisi Windows'ta barındırmaya bağlıydı; depo dağıtım işletim sistemini belirtmiyor.
- **Referans:** [GHSA-p293-qw3h-jr36](https://github.com/advisories/GHSA-p293-qw3h-jr36)

### 2. Dış servis isteklerinin sınırsız beklemesi

- Wikipedia isteğine 10 saniye, Z.ai isteğine 12 saniye zaman aşımı eklendi; timeout hataları belirgin mesajlarla işleniyor. Bu sınırlar, yeniden denemelerle birlikte route'un 60 saniyelik `maxDuration` değerine pay bırakıyor.

### 3. Mobil yakınlaştırmanın kapatılması

- `maximumScale: 1` kaldırıldı; tarayıcı yakınlaştırması artık uygulama tarafından sınırlandırılmıyor.

### 4. Hostname doğrulaması

- URL ayrıştırıcı artık `wikipedia.org` parçasının hostname'in sonuna gelmesini şart koşuyor. `wikipedia.org.example.com` örneği için regresyon testi eklendi.

### 5. Test kapsamı

- `npm test` komutu eklendi. Beş test kodlanmış Wikipedia URL'lerini, mobil bağlantıyı, index.php biçimini, geçersiz hostname'i ve bozuk yüzde kodlamasını kapsıyor.

### 6. Header ve dokümantasyon tutarsızlığı

- Header kök layout'ta render ediliyor ve ana sayfa bağlantısı `next/link` kullanıyor. README'deki Next.js sürümü ve test talimatları güncellendi.

## Doğrulama

- `npm test`: **5/5 başarılı**
- `npm run lint`: **başarılı**
- `npm run build`: **başarılı**
- `npm audit`: **0 açık**
- `git diff --check`: **başarılı**

## Kalan doğrulama sınırı

- Üretim dağıtım platformu ve işletim sistemi depoda belirtilmiyor; bu bilgi operasyonel olarak ayrıca doğrulanmalı. Dış Wikipedia ve Z.ai servisleriyle canlı uçtan uca test bu incelemede yapılmadı.

## Takip değişikliği: EVREN API

İlk incelemeden sonra Z.ai entegrasyonu, EVREN'in [LLM çıkarım dokümanında](https://evren.ssyz.org.tr/llm-inference) yayımlanan OpenAI uyumlu API sözleşmesine geçirildi: `https://evren-llmapi.ssyz.org.tr/v1/chat/completions`, Bearer kimlik doğrulaması ve varsayılan `model: "auto"`. İstemci `lib/evren.ts` içine taşındı; `EVREN_API_KEY`, `EVREN_API_BASE_URL` ve `EVREN_MODEL` ayarları eklendi. Otomatik test, istek URL'sini, model alanını ve auth başlığını doğrular. Bu entegrasyon için test/lint/build başarılı; canlı EVREN anahtarıyla istek özellikle gönderilmedi.
