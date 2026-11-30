// Bölümlere göre açılan özellikler, seviye sınırları ve başarımlar
export const LEVEL_CAP = [2, 3, 4, 6, 6];

export const UNLOCKS = [
  ['Gövde geliştirme · montaj tezgâhı', 'Otopilot geliştirme · yazılım masası', '3D yazıcıda parça basma', 'Çay ocağı ve ocak nöbeti', 'Ela ile vlog', 'Kampüs avlusu ve SKS binası', 'Seviye sınırı: 2'],
  ['Aerodinamik geliştirme · Burka\'nın köşesi', 'Batarya geliştirme · parça masası', 'Hurdalığa gece sızma', 'Bahakan\'ın arabasıyla sanayi', 'Seviye sınırı: 3'],
  ['Görkem ile sponsor arama', 'Yiğit\'in motivasyon konuşması', 'Jüri soruları ve sıralama', 'Seviye sınırı: 4'],
  ['Seviye sınırı: 6 (tam güç)', 'Yatılı çalışma haftası', 'TEKNOFEST finali'],
  ['Serbest sezon: her sezon güçlenen rakipler']
];
// Özellik → açıldığı bölüm
export const FEATURE_CH = { aero: 1, battery: 1, hurdalik: 1, sanayi: 1, sponsor: 2, yigit: 2 };

const best = (S, m) => Math.min(99, ...S.results.filter(r => r.mission === m && r.rank).map(r => r.rank));
export const ACH = [
  { id: 'ilklehim', ch: 0, name: 'İlk lehim', desc: 'Aracı ilk kez geliştir.', test: S => Object.values(S.drone).some(v => v > 1) },
  { id: 'burka', ch: 0, name: 'Aerodinamikçiyle tanış', desc: 'Burka ile konuş.', test: S => S.flags.metBurka },
  { id: 'kampus', ch: 0, name: 'Kampüs turisti', desc: 'Kampüse ve SKS binasına git.', test: S => S.flags.sawSks && S.flags.sawKampus },
  { id: 'ilkucus', ch: 0, name: 'Kalkış!', desc: 'İlk test uçuşunu tamamla.', test: S => S.results.some(r => r.mission === 'test') },
  { id: 'ufukavcisi', ch: 1, name: 'Ufuk avcısı', desc: 'Ufuk\'u 3 kez suçüstü yakala.', test: S => S.stats.ufukCaught >= 3 },
  { id: 'dilekce', ch: 1, name: 'Bürokrasi ustası', desc: 'Bir dilekçeyi onaylat.', test: S => S.flags.petitionOk },
  { id: 'deniz', ch: 1, name: 'Deniz kurdu', desc: 'ERTUĞRUL havuz testinde 60+ puan al.', test: S => (S.flags.ertugrulScore || 0) >= 60 },
  { id: 'hurda', ch: 1, name: 'Gece ninjası', desc: 'Hurdalıktan yakalanmadan dön.', test: S => S.flags.junkOk },
  { id: 'kurs', ch: 2, name: 'Kürsü', desc: 'ODTÜ VTOL\'da ilk 3\'e gir.', test: S => best(S, 'odtu') <= 3 },
  { id: 'jurisi', ch: 2, name: 'Jüri bilgesi', desc: 'Jürinin 5 sorusunun hepsini bil.', test: S => S.flags.quizPerfect },
  { id: 'casus', ch: 2, name: 'Sadece bakmaya gitti', desc: 'Ufuk\'un casusluğu işe yarasın.', test: S => S.flags.intel },
  { id: 'osmo', ch: 2, name: 'Sinematik', desc: 'Mehmet Osmo Pocket 4\'ü alsın.', test: S => S.flags.osmoBought },
  { id: 'gizem', ch: 3, name: 'Dedektif', desc: 'Kayıp havya ve klima gizemini çöz.', test: S => S.flags.mysterySolved },
  { id: 'kurtar', ch: 3, name: 'Atölye bizim', desc: 'TEKNOFEST\'te ilk 3\'e girip atölyeyi kurtar.', test: S => S.flags.ending === 'best' },
  { id: 'fullpower', ch: 3, name: 'Tam güç', desc: 'Bir parçayı 6. seviyeye çıkar.', test: S => Object.values(S.drone).some(v => v >= 6) },
  { id: 'belge', ch: 1, name: 'Bürokrasi zaferi', desc: 'Öğrenci İşleri\'nden yarışma izin yazısını al.', test: S => S.flags.docGot },
  { id: 'kargo', ch: -1, name: 'Kargo bağımlısı', desc: '3 kargo kutusu aç.', test: S => (S.stats.parcels || 0) >= 3 },
  { id: 'toplanti', ch: -1, name: 'Gündem maddesi', desc: 'Haftalık toplantı yap.', test: S => !!S.flags.meetWk },
  { id: 'cay', ch: -1, name: 'Tavşan kanı', desc: '15 kez çay demle.', test: S => S.stats.tea >= 15 },
  { id: 'dans', ch: -1, name: 'Dans eleştirmeni', desc: 'Mehmet\'i 5 kez dans ettir.', test: S => S.stats.dances >= 5 },
  { id: 'gizlioda', ch: -1, name: 'Logonun arkası', desc: 'Gizli geliştirici odasını bul.', test: S => S.flags.devRoom },
  { id: 'mehmetmodu', ch: -1, name: 'Durdurulamaz', desc: 'Mehmet modunu aç.', test: S => S.flags.mehmetMode }
];
