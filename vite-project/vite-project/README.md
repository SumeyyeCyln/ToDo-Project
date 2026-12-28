# GörevPaneli

GörevPaneli, günlük görevleri tek bir ekrandan planlamak ve takip etmek için geliştirilmiş bir görev yönetimi uygulamasıdır. React ve TypeScript kullanılarak hazırlanmıştır. Görevler tarayıcının LocalStorage alanında saklanır; bu nedenle uygulama için ayrıca bir sunucu veya kullanıcı hesabı gerekmez.

## Özellikler

- Görev ekleme, düzenleme, silme ve tamamlandı olarak işaretleme
- Görevleri başlık ve açıklamaya göre arama
- Aktif ve tamamlanan görevleri filtreleme
- Kişisel, iş, eğitim, alışveriş ve diğer kategorileri kullanma
- Son tarih ve öncelik belirleme
- Görevleri son tarihe veya önceliğe göre sıralama
- Önümüzdeki 7 gün içindeki ve geciken görevleri görüntüleme
- Tamamlanan görevleri temizleme veya tüm görevleri silme
- Görevleri JSON veya CSV dosyası olarak dışa aktarma
- Tamamlanan görevlerin sayısını ve yüzdesini takip etme
- Açık ve koyu tema arasında geçiş yapma
- İzin verildiğinde, son tarihi bugün olan görevler için tarayıcı bildirimi alma
- Masaüstü ve mobil ekranlara uyumlu arayüz

## Kullanılan Teknolojiler

- React
- TypeScript
- Vite
- CSS
- Browser LocalStorage

## Kurulum ve Çalıştırma

Bilgisayarınızda Node.js ve npm kurulu olmalıdır.

```bash
git clone <GitHub-repo-adresiniz>
cd <proje-klasoru>
npm install
npm run dev
```

Terminalde gösterilen yerel adresi (genellikle `http://localhost:5173`) tarayıcıda açın.

## Komutlar

| Komut | Açıklama |
| --- | --- |
| `npm run dev` | Geliştirme sunucusunu başlatır. |
| `npm run build` | TypeScript kontrollerini yapar ve üretim dosyalarını oluşturur. |
| `npm run preview` | Üretim derlemesini yerel olarak önizler. Önce `npm run build` çalıştırılmalıdır. |
| `npm run lint` | ESLint ile kod denetimi yapar. |

## Kullanım Notları

- Görevler, tema tercihi ve diğer uygulama verileri kullanıcının tarayıcısındaki LocalStorage alanında saklanır. Tarayıcı verileri silinirse görevler de silinir; farklı cihazlar arasında otomatik eşitleme yapılmaz.
- JSON veya CSV dışa aktarma, görevlerin bir kopyasını indirir.
- Bildirimleri kullanmak için uygulama içindeki **Hatırlatıcıları aç** düğmesine tıklayıp tarayıcı izni vermeniz gerekir. Bildirimler uygulama açıkken çalışır; uygulama kapalıyken gönderilmez.

## Proje Yapısı

```text
src/
├── components/     # Görev formu ve görev kartı bileşenleri
├── interfaces/     # TypeScript veri tipleri
├── pages/          # Uygulama sayfası ve görev yönetimi
├── assets/         # Görsel ve statik kaynaklar
├── App.tsx         # Uygulamanın ana bileşeni
├── App.css         # Uygulama arayüzü stilleri
├── index.css       # Genel stiller
└── main.tsx        # React uygulamasının başlangıç noktası
```
