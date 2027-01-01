# Yayın öncesi kontrol

Widget'ı ya da motoru değiştiren hiçbir iş bu adımlardan geçmeden yayına çıkmaz.
Her adım öncekinin göremediğine bakar. Bir adımda hata çıkarsa düzeltilir ve
**1. adımdan** yeniden başlanır.

| | Adım | Neye bakar | Maliyet |
|---|---|---|---|
| 1 | Kombin kuralları | Ürün doğru tanınıyor mu, kombin havaya uygun ve tam mı | Ücretsiz, otomatik |
| 2 | Sahte mağazalar ve müşteriler | Yerleşim, okunurluk, telefon, diller, sepet, tükenen ürün, kopan internet, rastgele tıklayan müşteri | Ücretsiz, otomatik |
| 3 | Taze göz | Kodu yazmayan biri gibi değişikliği baştan okuma, bozmaya çalışma | Claude kullanımı |
| 4 | Gerçek mağazalar | Gerçek temalarda gözle bakış, bütün kombini gerçekten sepete ekleme | Claude kullanımı |
| 5 | Yayından sonra | Canlıdaki dosya aynı mı, canlı sayfada bir tam deneme | Claude kullanımı |

**Hangi iş hangi adımı ister:** `widget.js`, `engine.js`, `outfit.js`, `wardrobe.js`,
`outfit_catalog.js` ya da `colors.js` değiştiyse beşi de. Panel, demo ya da yalnız yazı
değiştiyse 3 ve 5, ayrıca değişen sayfanın kendisi açılıp denenir. Yayın (push) her
zaman kullanıcının onayıyla olur.

## 1 ve 2: check.html

`server.py` açıkken `http://localhost:8420/check.html`. Bir iki dakika sürer, sonunda
"Hepsi geçti" yazmalı. Mağaza, sepet ve hava sahtedir; hiçbir şey dışarı gitmez.
Motorun dosyalarından biri değiştiyse önce `python3 build_engine.py` çalıştırılır (mağazalara giden
küçük motor, `engine_shop.js`). Unutulursa kontrol "engine_shop.js eski" der.

`?only=sepet` sahte mağazalardan yalnız adı uyanları çalıştırır. `?half=rules`, `?half=1` ve `?half=2`
yan yana üç sekmede açılınca hepsi birlikte tam kontroldür, daha çabuk biter.

`?plant=1` kontrolün kendi sınavıdır: widget bilerek, her seferinde tek hatayla bozulur
ve hepsinin yakalanması beklenir (bir iki dakika). `check.html` değişince ya da widget'ta büyük bir
değişiklikten sonra çalıştırılır.

Göndermeden önce yayın kurulumu da bir kez denenir: `sh cloudflare/build.sh` "Published files" ile bitmeli
(`dist/` yalnız bilgisayarda kalır). Bitmezse canlı site eski sürümde kalır.

## 3: taze göz

Değişikliğin tamamı `/code-review` ile (orta seviye) incelenir. Bulunan her şey önce
doğrulanır, sonra düzeltilir. Para, sepet ve ürün verisi olan satırlara özellikle bakılır.

## 4: gerçek mağazalar

Mağazalar tek tek, aralık bırakarak açılır (toplu istek engellenir). En az:

- Dawn ve Horizon (en yaygınlar), bir de değişikliğin ilgilendirdiği tema
- konuşulan mağazanın kendi sitesi

Her birinde ekran görüntüsüne **gözle** bakılır: doğru yerde mi, sayfanın parçası gibi mi
duruyor. Bütün kombin sepete eklenir, sepet sayfasındaki parça ve tutar karşılaştırılır.
Masaüstü ve telefon genişliği. Sonra denemede eklenen parçalar sepetten çıkarılır.

**Yolculuk (her mağazada, atlanmaz):** ürün sayfası, kombini ekle, sepete git, geri tuşu,
sepetten başka bir ürüne tıkla, sayfayı yenile, bir parçayı sepetten çıkar, ürüne dön.
Her durakta bölüm yerinde olmalı ve sepettekileri işaretli göstermeli. Sayfaları tek tek
açıp bakmak bunun yerine geçmez.

## 5: yayından sonra

Canlı `widget.js` yereldekiyle karşılaştırılır, gerçek bir mağazada canlı dosyayla bir tam
deneme yapılır. Sorun varsa önceki sürüme dönülür (`git revert`).

## Yeni bir mağazaya mesaj atmadan önce

O mağazanın sitesinde en az 10 ürün sayfası: üst, alt, elbise, dış giyim, ayakkabı, çanta,
mevsim dışı bir parça, tükenmiş bir parça, kıyafet olmayan bir ürün, son bedeni kalan bir
parça. Kombinler tek tek okunur: "Bu mağazanın sahibi bunu yan yana koyar mıydı?" Mesajdaki
örnek ürün gönderim günü yeniden açılır.

## Kural

Bulunan her hata önce `check.html` içine bir deneme olarak eklenir, hatayı yakaladığı
görülür, sonra düzeltilir. Aynı hata ikinci kez çıkamaz.
