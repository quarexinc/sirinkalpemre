# Şirin Kalp – sevgiliye özel sürpriz site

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
| `final` | Kalp yağmurlu final |
| `music` | Müzik kutusu melodisi (`false` = kapalı) |
| `theme` | `romantik`, `gece`, `lila`, `siyah-altin` |

Her bölümde `kicker` ve `title` ile başlıklar değiştirilebilir.

## Gizlilik notu
Şifre ekranı sürpriz amaçlı bir kilittir, gerçek bir güvenlik katmanı değildir: JSON ve
fotoğraflar adresi bilen herkes tarafından açılabilir. Bu yüzden adreslere tahmin edilemez
bir ek koy (`elif-7k3m9q`, `elif` değil). Site arama motorlarına kapalıdır (`noindex`).
