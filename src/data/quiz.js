// Jüri soruları: [soru, doğru, yanlış1, yanlış2, zorluk 1-3]
export const QUIZ = [
  ['PID kontrolcüde salınımı azaltmak için genelde hangi terim artırılır?', 'Türev (D)', 'Sadece oransal (P)', 'Batarya kapasitesi', 1],
  ['LiPo bataryanın saklama (storage) voltajı hücre başına yaklaşık kaçtır?', '3,8 V', '4,2 V', '3,0 V', 1],
  ['Kalman filtresi ne işe yarar?', 'Gürültülü sensör verisinden durumu tahmin eder', 'Motoru soğutur', 'Pervane adımını büyütür', 1],
  ['Karbon fiberin gövdedeki en büyük avantajı nedir?', 'Hafif ve rijit olması', 'Ucuz olması', 'Elektriği iletmemesi', 1],
  ['VTOL ne demektir?', 'Dikey kalkış ve iniş', 'Çok hızlı uçuş', 'Uzun menzilli otonom görev', 1],
  ['Bir pervanenin "10x4.5" kodundaki 4.5 neyi gösterir?', 'Adım (pitch)', 'Kanat sayısı', 'Ağırlık', 1],
  ['ESC\'nin görevi nedir?', 'Fırçasız motorun hızını kontrol eder', 'GPS sinyalini güçlendirir', 'Bataryayı şarj eder', 1],
  ['Kanat profilinde hücum açısı fazla artarsa ne olur?', 'Akış ayrılır, perdövites (stall) oluşur', 'Taşıma sonsuza kadar artar', 'Sürükleme sıfırlanır', 1],
  ['CL/CD oranı neyi ifade eder?', 'Taşıma / sürükleme verimini', 'Batarya / motor oranını', 'Kanat açıklığı / kiriş oranını', 2],
  ['Yüksek en-boy oranlı (aspect ratio) kanadın avantajı nedir?', 'İndüklenmiş sürüklemesi düşüktür', 'Daha çevik döner', 'Daha kolay üretilir', 2],
  ['IMU içinde genellikle hangi sensörler bulunur?', 'İvmeölçer ve jiroskop', 'Barometre ve kamera', 'Lidar ve GPS', 1],
  ['GPS konumuna ek olarak irtifa için hangi sensör sık kullanılır?', 'Barometre', 'Hall sensörü', 'Termistör', 1],
  ['4S LiPo bataryanın tam dolu voltajı yaklaşık kaçtır?', '16,8 V', '14,8 V', '12,0 V', 2],
  ['Reynolds sayısı neyi karşılaştırır?', 'Atalet kuvvetlerini viskoz kuvvetlere', 'Taşımayı ağırlığa', 'Motor gücünü itkiye', 2],
  ['Ağırlık merkezi taşıma merkezinin çok arkasındaysa uçak nasıl davranır?', 'Boylamsal olarak kararsız olur', 'Daha kararlı olur', 'Hiç fark etmez', 2],
  ['MAVLink nedir?', 'İHA haberleşme protokolü', 'Kanat profili serisi', 'Bir batarya kimyası', 2],
  ['Nesne tanıma için yaygın kullanılan model ailesi hangisidir?', 'YOLO', 'NACA', 'PWM', 1],
  ['PWM sinyalinde servo konumunu ne belirler?', 'Darbe genişliği', 'Sinyal rengi', 'Kablo uzunluğu', 1],
  ['Haritalamada fotoğraflar arasında bindirme (overlap) neden gerekir?', 'Görüntüleri eşleyip birleştirmek için', 'Bataryayı korumak için', 'Rüzgârı ölçmek için', 2],
  ['Motorun KV değeri neyi gösterir?', 'Volt başına yüksüz devir', 'Kilovat gücü', 'Kilogram itkiyi', 1],
  ['İtki/ağırlık oranı 1\'in altındaki bir multikopter ne yapar?', 'Havalanamaz', 'Daha hızlı tırmanır', 'Daha az enerji harcar', 1],
  ['Winglet (kanat ucu) ne işe yarar?', 'Uç girdabını ve indüklenmiş sürüklemeyi azaltır', 'Ağırlığı artırır', 'Motoru soğutur', 2],
  ['Sonlu elemanlar analizi (FEA) daha çok ne için kullanılır?', 'Yapısal gerilme ve deformasyon', 'Kod derleme', 'Telemetri şifreleme', 2],
  ['CFD analizinde ağ (mesh) sıklaştırılınca genelde ne olur?', 'Doğruluk artar, hesap süresi uzar', 'Hesap süresi kısalır', 'Sonuç değişmez', 2],
  ['Fail-safe modunda kumanda sinyali kesilince İHA genelde ne yapmalıdır?', 'Eve dön ya da güvenli iniş', 'Tam gaz yükselmek', 'Motorları anında kapatmak', 1],
  ['433 MHz ve 915 MHz bantları İHA\'larda en çok ne için kullanılır?', 'Uzun menzilli telemetri', 'Video kaydı', 'Batarya dengeleme', 2],
  ['Kanatta "dihedral" açısı neyi artırır?', 'Yalpa (roll) kararlılığını', 'Azami hızı', 'Motor verimini', 3],
  ['Kanat yüklemesi (W/S) yükseldikçe ne olur?', 'Perdövites hızı artar', 'Kalkış mesafesi kısalır', 'Daha yavaş uçulabilir', 3],
  ['Bir sinyalin örnekleme frekansı, en yüksek frekansının en az kaç katı olmalı (Nyquist)?', '2 katı', 'Eşit', '10 katı', 3],
  ['Hover (askıda kalma) verimini en çok ne artırır?', 'Daha büyük pervane çapı ve düşük disk yükü', 'Daha küçük pervane ve yüksek devir', 'Daha ağır gövde', 3],
  ['Kompozit üretimde vakum torbalama neden yapılır?', 'Fazla reçineyi atıp boşlukları azaltmak için', 'Parçayı ısıtmak için', 'Rengini değiştirmek için', 2],
  ['Lehimde "soğuk lehim" neyin işaretidir?', 'Zayıf ve güvenilmez bağlantının', 'Mükemmel bağlantının', 'Kısa devrenin', 1]
];

export const JURY_COMMENTS = {
  high: ['Jüri başkanı: "Bu araç gerçekten uçuyor mu, yoksa biz mi rüya görüyoruz?"', 'Jüri: "Asansörlü kargo sisteminiz çok temiz. Kim tasarladı?"', 'Jüri: "Adana\'dan böyle bir iş beklemiyorduk. Bekleyecektik demek ki."'],
  mid: ['Jüri: "Fikir güzel, uygulama biraz daha olgunlaşmalı."', 'Jüri: "Kablolar... biraz daha düzenli olabilirdi."', 'Jüri: "Raporunuz iyi ama 14. sayfadaki kedi tüyü neyin nesi?"'],
  low: ['Jüri: "Gelecek yıl sizi tekrar görmek isteriz. Uçarken."', 'Jüri: "Sunumda dans eden arkadaş kim? Aracınızdan daha stabil."', 'Jüri: "Pervaneyi ters takmışsınız. Ama cesaretinizi takdir ettik."']
};

export const RIVALS = {
  odtu: [['ODTÜ Rüzgâr', 78, 'Ev sahibi. Pisti ezbere biliyorlar.'], ['İTÜ ArıDrone', 75, 'Kaptanları Kerem her yarışta "Alman karbon fiberi" diyor.'], ['Boğaziçi Skyline', 70, ''], ['Bilkent Aerotech', 66, ''], ['Sabancı Hawk', 64, 'Kargo sistemleri meşhur.'], ['Yıldız VTOL', 62, ''], ['KTÜ Karadeniz', 57, 'Rüzgârda uçmaya alışkınlar.'], ['Gazi Kanat', 53, ''], ['Ege Akdeniz', 49, ''], ['Erciyes Kartal', 45, ''], ['Çukurova Pamuk', 41, 'Adana derbisi. Asla kaybetmemeliyiz.']],
  teknofest: [['İTÜ ArıDrone', 79, ''], ['ODTÜ Rüzgâr', 78, ''], ['Boğaziçi Skyline', 72, ''], ['Bilkent Aerotech', 69, ''], ['Sabancı Hawk', 66, ''], ['Yıldız VTOL', 64, ''], ['KTÜ Karadeniz', 60, ''], ['Hacettepe Hayalet', 57, ''], ['Gazi Kanat', 55, ''], ['Ege Akdeniz', 52, ''], ['Selçuk Bozkır', 49, ''], ['Erciyes Kartal', 46, ''], ['Atatürk Palandöken', 43, ''], ['Çukurova Pamuk', 40, '']]
};
