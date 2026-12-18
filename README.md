# Şirin Kalp – sevgiliye özel sürpriz site

## Admin paneli (önerilen yol)
`alanadi.com/admin` adresinden giriş yap. Şifre Vercel'de `ADMIN_PASSWORD` ortam değişkenidir
(Project → Settings → Environment Variables). Şifreyi değiştirince yeniden deploy et.

Panelden:
- Yeni site oluştur: sevgilinin adını yazınca tahmin edilemez bir adres oluşur (`elif-7k3m9`).
- Tüm bölümleri düzenle, istemediğini anahtarla kapat; fotoğrafları sürükleyip bırak.
- Kaydet → site 1 dakika içinde güncellenir. Linki kopyala, QR kodu indir.
- **Mesajlar** sekmesi: sevgilinin siteyi açması, şifre denemeleri, "Evet" demesi, test puanı,
  kullandığı kuponlar ve **cevap kutusundan yazdığı mesajlar**.

Ayarlar, fotoğraflar ve mesajlar Vercel Blob'da tutulur (`BLOB_READ_WRITE_TOKEN`).
Şifre sunucuda kontrol edilir: doğru şifre girilmeden sitenin içeriği tarayıcıya gönderilmez.
Fotoğraf adresleri tahmin edilemez rastgele adreslerdir.

---

## Eski yöntem: JSON dosyası
Panel kullanmadan da site eklenebilir; panelde olmayan adresler için `sites/<adres>.json` okunur.

Tek bir Vercel projesinden sınırsız müşteri sitesi yayınlanır. Her müşteri bir JSON dosyasıdır.

```
alanadi.com/            → örnek (sites/demo.json)
alanadi.com/elif-7k3m9q → sites/elif-7k3m9q.json
alanadi.com/qr.html     → QR kod oluşturucu
```

## Yeni müşteri ekleme
1. `sites/demo.json` dosyasını kopyala, adını müşteriye göre ver: `sites/elif-7k3m9q.json`
   (adres sadece küçük harf, rakam ve tire içerebilir).
2. Fotoğrafları `sites/elif-7k3m9q/` klasörüne koy (1.jpg, 2.jpg…), JSON'da yolları güncelle.
   Fotoğrafları yüklemeden önce ~1200px genişliğe küçült; sayfa telefonda hızlı açılır.
3. JSON'daki metinleri formdan gelen bilgilerle doldur.
4. Commit + push. Vercel 30–60 saniyede yayınlar.
5. `alanadi.com/qr.html` ile QR kodu oluştur, link + QR'ı müşteriye gönder.

## Bölümler
İstemediğin bölümün anahtarını JSON'dan silmen yeterli, site ona göre şekillenir.
Sıralamayı değiştirmek için: `"order": ["counter","gallery","letter","final"]`

| Anahtar | Bölüm |
|---|---|
| `pin`, `pinHint` | Şifreli giriş (rakam, uzunluk serbest) |
| `envelope` | Açılan zarf (`false` = kapalı) |
| `counter.since` | Tanışma sayacı + kalp atışı |
| `gallery` | Polaroid galeri |
| `timeline` | Anılarımız |
| `reasons` | Sevme nedenleri kartları |
| `quiz` | Beni ne kadar tanıyorsun? (`answer` 0'dan başlar) |
| `song` | Bizim şarkımız |
| `meter` | Aşk ölçer |
| `coupons` | Aşk kuponları |
| `dreams` | Hayallerimiz listesi |
| `scratch` | Kazı kazan |
| `countdown.date` | Geri sayım |
| `question` | Evet / Hayır (Hayır kaçar) |
| `letter` | Daktilo efektli mektup (`\n` = yeni satır) |
| `reply` | Cevap kutusu (panelde mesaj olarak görünür) |
| `final` | Kalp yağmurlu final |
| `music` | Müzik kutusu melodisi (`false` = kapalı) |
| `theme` | `romantik`, `gece`, `lila`, `siyah-altin` |

Her bölümde `kicker` ve `title` ile başlıklar değiştirilebilir.

## Gizlilik notu (sadece JSON dosyası yöntemi)
JSON dosyasıyla yapılan sitelerde şifre ekranı sürpriz amaçlı bir kilittir: JSON ve
fotoğraflar adresi bilen herkes tarafından açılabilir. Bu yüzden adreslere tahmin edilemez
bir ek koy (`elif-7k3m9q`, `elif` değil). Site arama motorlarına kapalıdır (`noindex`).

---

## Şirin'in sayfası (kişisel)
Admin panelinde **💞 Şirin'in sayfası**. İki kişiye özel link üretir (`/s/<kod>`):
- **Şirin'in linki:** "Selam Şirin 👋" → "Emre'nin sana bir mesajı var" → **Geç** → "Benimle çıkar mısın?".
  "Hayır" her basışta ekranda başka yere kaçar, "Evet" büyür. "Evet" deyince yüklediğin mp3 çalar,
  "Tamam" ile ortak sayfa açılır.
- **Ortak sayfa (ikiniz):** kalp atma, "ne kadar seviyorum" ölçeri, mesajlaşma (görüldü bilgisiyle),
  durum seçme (uyuyor, duşta, oyun oynuyor, yazılım yazıyor…), şarj (Android'de otomatik, iPhone'da elle),
  çevrimiçi/son görülme, isteğe bağlı konum paylaşımı ve haritada aradaki mesafe.

Gerekenler: Upstash Redis (Vercel → Storage → Upstash for Redis → projeye bağla) ve
`COUPLE_SECRET` ortam değişkeni (link kodları bundan üretilir; değiştirirsen linkler değişir).
Konum sadece sayfa açıkken ve kişi anahtarı açtıysa paylaşılır; kapatınca silinir.
