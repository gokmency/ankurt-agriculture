---
title: GPX nedir, nasıl kullanılır? Telefonda adım adım
description: GPX nedir, telefonda nasıl açılır? Dosyanın içinde ne olduğu, iz ile rota farkı, internetsiz kullanım, GPS hatası ve pil için adım adım anlatım.
question: GPX dosyası nedir ve telefonda nasıl açılır?
answer: GPX, bir yürüyüş hattını koordinat ve yükseklik noktaları olarak saklayan açık bir dosya biçimidir. Telefona indirip GPX okuyan bir harita uygulamasında açarsınız, konumunuz çizginin üstünde görünür. İnternet gerekmez, yeter ki haritayı evde çevrimdışı indirin. Telefonun GPS’i açık gökyüzünde yaklaşık 5 metre şaşar, ağaç altında ve kanyonda daha çok.
category: ekipman-ve-teknik
published: 2026-12-28
updated: 2026-12-28
routes: termessos, kas-limanagzi, gedelme-goynuk, beycik-ulupinar
related: likya-yolu-isaretleri, dogada-kaybolunca-ne-yapilir, yuruyus-suresi-nasil-hesaplanir, likya-yolu-yalniz-yurumek
sources:
  - Topografix, GPX 1.1 şema belgesi | https://topografix.com/GPX/1/1/
  - Topografix, geliştiriciler için GPX | https://topografix.com/gpx_for_developers.asp
  - ABD hükümeti GPS sitesi, GPS doğruluğu | https://www.gps.gov/gps-accuracy
  - Kültür Rotaları Derneği, Plan your trek | https://lycian-way.com/plan
  - Kültür Rotaları Derneği, Likya Yolu güncellemeleri | https://lycian-way.com/
  - ABD Ulusal Parklar Servisi, Ten Essentials | https://www.nps.gov/articles/10essentials.htm
---
Orman içinde bir yol ayrımındasınız, işaret yok, telefon çekmiyor. GPX dosyası tam bu an içindir. Ekranda bir çizgi, çizginin yanında siz. Hangi kola gireceğiniz üç saniyede belli olur. Bunun için telefonu evden çıkmadan hazırlamak gerekiyor.

## GPX dosyasının içinde ne var?

GPX dosyasının içinde koordinatlar, yükseklikler ve adlandırılmış noktalar vardır. Biçimi geliştiren Topografix onu uygulamalar arasında GPS verisi taşımak için hafif bir XML biçimi olarak tanımlıyor. Yani düz metindir. Dosyayı bir metin düzenleyicide açsanız enlem, boylam ve metre cinsinden yükseklik satırları görürsünüz. Koordinatlar WGS84 sistemindedir, bu yüzden hangi uygulamada açarsanız açın aynı yere düşer.

Bir GPX üç tür bilgi taşıyabilir:

| Tür | Dosyadaki adı | Ne anlatır | Yürüyüşte karşılığı |
| --- | --- | --- | --- |
| Nokta | wpt | Haritada tek bir yer | Çeşme, manzara, mezar, kavşak |
| Rota | rte | Hedefe götüren dönüş noktaları | Uygulamanın araları kendisinin doldurduğu plan |
| İz | trk | Yolu tarif eden sık noktalar | Patikanın kendisi |

Yürüyüş için aradığınız çoğunlukla izdir. Rota yalnızca dönüşleri verir, aradaki yolu uygulama tahmin eder ve patikayı bilmiyorsa sizi asfalta çıkarabilir. İz ise her kıvrımı çizer. Örneğin sitedeki {{ad:gedelme-goynuk}} dosyasında {{km:gedelme-goynuk}} için 504 iz noktası var, {{ad:termessos}} dosyasında ise 19 ayrı işaretli nokta bulunuyor.

## GPX telefonda nasıl açılır?

GPX dosyası telefonda, bu biçimi okuyan bir harita uygulamasıyla açılır. Uygulamaların menüsü farklı, sıra aynıdır:

1. Rotanın sayfasından GPX dosyasını indirin. Sitedeki dosyalar ücretsizdir, üyelik istemez.
2. Telefonda GPX içe aktarabilen bir harita uygulaması kurun. OpenStreetMap verisi kullananlar patikaları genellikle daha ayrıntılı gösterir.
3. İndirdiğiniz dosyaya dokunun, "birlikte aç" ya da "paylaş" seçeneğinden uygulamayı seçin.
4. Bölgenin haritasını çevrimdışı kullanım için indirin.
5. Telefonu uçak moduna alıp deneyin. Harita ve çizgi hâlâ görünüyorsa hazırsınız.

Beşinci adımı atlamayın. Çizgi açılır ama altındaki harita internetten geliyorsa, vadide boş bir ekranda ince bir çizgiye bakarsınız. Kültür Rotaları Derneği de haritayı evde ya da pansiyonun kablosuz ağında indirmeyi öneriyor.

## İnternet olmadan GPS çalışır mı?

GPS internet olmadan çalışır, çünkü telefon konumu uydudan alır, baz istasyonundan değil. İnternetin yaptığı iki şey vardır: haritayı indirmek ve ilk konumu hızlandırmak. Uçak modunda konum ilk seferde biraz geç gelebilir. Açık bir yerde bir iki dakika bekleyin.

Bu iyi bir haber, çünkü {{ad:karaoz-gelidonya-adrasan}} gibi ıssız kesimlerde şebekeye güvenemezsiniz. Dikkat edilecek nokta 112 araması: konumunuzu bilseniz bile aramak için sinyal gerekir. Sinyal bulduğunuz yerde koordinatınızı okuyarak yardım isteyebilirsiniz. Bu adımı [kaybolunca ne yapılır](/rehber/dogada-kaybolunca-ne-yapilir/) yazısında anlattık.

## Çizgi neden patikanın yanında görünüyor?

Çizginin birkaç metre yanda görünmesi normaldir. ABD hükümetinin GPS sitesine göre telefonlar açık gökyüzünde yaklaşık 4,9 metre yarıçap içinde doğru konum verir; bina, köprü ve ağaç yakınında bu bozulur. Dar bir kanyonda sinyal duvarlardan yansır, konumunuz karşı yamaca bile atlayabilir.

Pratik kural şu: tek bir sıçramaya göre yön değiştirmeyin. Konumunuz iki üç dakika boyunca çizgiden uzaklaşıyorsa gerçekten yanlış yoldasınız demektir. Durun, çizgiye en son ne zaman yakın olduğunuzu bulun ve oraya geri yürüyün. Kestirmeden çizgiye dönmek uçuruma ya da çalıya sokabilir.

Dosyanın kendisi de hatalı olabilir. Buradaki GPX dosyaları OpenStreetMap verisinden derlendi ve sahada yürünerek doğrulanmadı; bunu [yöntem sayfasında](/yontem/) açıkça yazıyoruz. Patika kapanmış, yeni bir çit çekilmiş, köprü yıkılmış olabilir. Ekranla arazi çelişirse araziye inanın.

## GPX mi, yol işareti mi?

İkisini birlikte kullanın. Likya Yolu’nda üstü beyaz altı kırmızı işaretler en çok 80 metre aralıkla konur ve patikanın güncel halini gösterir. Son işareti göreli uzun zaman olduysa dosyaya bakın. Dosya net değilse son işarete dönün. İşaretlerin anlamı [Likya Yolu işaretleri](/rehber/likya-yolu-isaretleri/) yazısında.

İşaretin yanılttığı yerler de var. Dernek, Beycik çevresinde yanıltıcı işaretler bildiriyor. {{ad:beycik-ulupinar}} rotasında yanlış işarete uyan biri uzun bir asfalt tırmanışa girebilir. Böyle yerde GPX hakemlik eder. {{ad:kas-limanagzi}} rotasındaki ipli kaya geçişinde ise ne dosya ne işaret yeter. Orada gözünüze ve hava durumuna bakarsınız.

Dernek ayrıca paylaşım sitelerindeki izlerin çoğu zaman güncel olmadığı uyarısını yapıyor. İndirdiğiniz dosyanın tarihine ve kim tarafından hazırlandığına bakın. Kaynağı belirsiz bir iz, birinin kaybolduğu günün kaydı da olabilir.

## Pil bitmesin diye ne yapılır?

Pili çoğunlukla GPS değil, açık kalan ekran yer. Ekranı sürekli açık tutmayın, yalnızca ayrımlarda bakın. Şebeke zayıfken telefon sürekli baz istasyonu arar, uçak modu bunu keser. Konum uçak modunda da çalışır.

- Yola yüzde 100 pille çıkın, ekran parlaklığını düşürün.
- {{sure:adrasan-olympos}} süren {{ad:adrasan-olympos}} gibi günlerde yedek pil taşıyın.
- Soğukta telefonu iç cebe koyun, düşük sıcaklık pili hızla düşürür.
- İz kaydını yalnızca gerekiyorsa açın.

ABD Ulusal Parklar Servisi elektronik yön bulmanın yanına kâğıt harita eklemeyi öneriyor. En azından rotanın ekran görüntüsünü alın ve yol arkadaşınızın telefonuna da aynı GPX’i yükleyin. İki telefon, tek telefondan çok daha güvenlidir. Kalan malzemeler [günlük çanta listesinde](/rehber/gunubirlik-yuruyus-cantasi/).

## Yola çıkmadan evde küçük bir prova

GPX kullanmayı ilk kez ormanda öğrenmeyin. Mahallenizde kısa bir deneme yapın: çizgisi olan bir yolda yürüyün, bilerek yanlış sokağa girin, ekranda ne olduğunu izleyin. Üç şeyi bulmanız yeter. Konumunuzu ortalayan düğme nerede? Harita kuzeye mi, yürüdüğünüz yöne mi bakıyor? Başlangıçtan bu yana kaç kilometre gittiğiniz nerede yazıyor? Bir de çizgiye yakınlaşıp yükseklik grafiğini açın. Grafikteki dik basamak, yolda nerede yavaşlayacağınızı önceden söyler. Provayı yol arkadaşınızla birlikte yapın, çünkü telefonu elinde tutan kişi yorulabilir ya da telefonu düşürebilir.

## Sık sorulan sorular

### GPX dosyası Google Haritalar’da açılır mı?
Google Haritalar uygulaması GPX’i doğrudan açmaz. Yürüyüş için zaten uygun değildir, çünkü patikaların çoğunu göstermez. GPX içe aktarabilen bir açık hava uygulaması kullanın.

### GPX ile KML arasındaki fark nedir?
İkisi de koordinat taşır. GPX, GPS cihazları ve uygulamaları arasında iz paylaşmak için tasarlandı. KML daha çok harita üstünde gösterim için kullanılır. Yürüyüşte GPX’i seçin.

### Akıllı saate GPX yüklenir mi?
Rota takibi destekleyen saatlerde evet. Dosyayı genellikle saatin telefon uygulaması üzerinden aktarırsınız. Küçük ekranda ayrımı görmek zordur, telefonu yine de yedek tutun.

### GPX dosyasındaki süre gerçek mi?
Bazı izler kaydeden kişinin saatini içerir, bazıları içermez. Ankurt dosyaları yalnızca konum ve yükseklik taşır. Süreyi [süre hesabı yazısındaki](/rehber/yuruyus-suresi-nasil-hesaplanir/) yöntemle kendiniz bulun.

### Dosyayı ters yönde kullanabilir miyim?
Evet, çizgi aynıdır. Çıkış ve iniş yer değiştirir, süre de değişir. {{ad:koprulu-kanyon-selge}} rotası yukarı doğru {{cikis:koprulu-kanyon-selge}} tırmanıştır, ters yönde aynı metreler iniş olur.
