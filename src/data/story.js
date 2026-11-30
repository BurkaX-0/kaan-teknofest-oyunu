// Hikâye: bölümler, hedefler ve ara konuşmalar. {name} oyuncu adı, {team} takım adı.
export const CHAPTERS = [
  { id: 0, title: 'Prolog: İlk gün', season: 'Ekim', weeks: 2, mission: 'test',
    goal: 'Atölyeyi tanı ve {team}\'ın ilk test uçuşunu yap.',
    intro: [
      ['gorkem', 'Hoş geldin {name}. Ben Görkem, kulübün başkanıyım. Dün gece SKS\'den kötü bir mektup aldık, ama sen tam zamanında geldin.'],
      ['gorkem', 'Burası atölye: kalbimiz, mutfağımız, bazen de yatakhanemiz. Bu yıl derece alamazsak burası depo olacak.'],
      ['gorkem', 'Seni {team} takımına yazdık. Araç var, ekip var, bütçe... bütçe de bir şekilde olacak.'],
      ['burka', 'Ben Burka, aerodinamikteyim. Köşedeki tahtada gördüğün kanat profili benim. Uçar. Büyük ihtimalle.'],
      ['mehmet', 'Ve ben de Mehmet! Hoş geldin dansımı görmeden kimse resmen üye sayılmaz.'],
      ['gorkem', 'Her hafta 4 mesai saatin var. Masalara dokunup çalış, insanlarla konuş. Hazır olunca arka kapıdan uçuş alanına çık.']
    ] },
  { id: 1, title: '1. Bölüm: Kış, para yok', season: 'Aralık', weeks: 4, mission: 'kis',
    goal: 'Bütçe dibe vurdu. Para bul, aracı geliştir, kış testini geç.',
    intro: [
      ['gorkem', 'Arkadaşlar, kötü haber: SKS ödeneğimizi yarıya indirdi. İyi haber: henüz atölyeyi elimizden almadılar.'],
      ['bahakan', 'Sanayiye gidecekseniz arabam burada. Benzini sizden.'],
      ['ufuk', 'Ben de malzeme sorumluluğunu üstlenebilirim. Yani... sorumlu tutulmamak şartıyla.'],
      ['gorkem', 'Kış testine kadar aracı toparlamamız lazım. Dilekçe, sponsor, ocak nöbeti... ne gerekiyorsa.']
    ] },
  { id: 2, title: '2. Bölüm: Bahar, ODTÜ VTOL', season: 'Nisan', weeks: 4, mission: 'odtu',
    goal: 'ODTÜ VTOL yarışmasına hazırlan. İlk büyük sınav.',
    intro: [
      ['gorkem', 'ODTÜ VTOL takvimi açıklandı. Türkhan ekibi geçen yıl orada birinci olmuştu, çıta yüksek.'],
      ['ela', 'Ben her şeyi çekiyorum. Kazanırsak belgesel, kaybedersek... yine belgesel.'],
      ['yusuf', 'Ben bir video gördüm, adam aynı yarışmayı 3 günde hazırlanıp kazanmış.'],
      ['gorkem', 'Yusuf, telefonu bırak. Herkes masasına.']
    ] },
  { id: 3, title: '3. Bölüm: Yaz, TEKNOFEST', season: 'Ağustos', weeks: 5, mission: 'teknofest',
    goal: 'SKS atölyeyi depo yapmak istiyor. TEKNOFEST\'te derece al ve atölyeyi kurtar.',
    intro: [
      ['gorkem', 'Arkadaşlar, SKS\'den resmî yazı geldi: "Sonuç alınamayan kulüp alanları depo olarak değerlendirilecektir."'],
      ['mehmet', 'Depo mu? Ben dansımı nerede yapacağım?'],
      ['burka', 'O zaman sonuç alırız. TEKNOFEST\'e üç ay var, kanadı baştan hesaplıyorum.'],
      ['yigit', 'Kimse moralini bozmasın. Bu atölye depo olmayacak. Olmayacak!']
    ] },
  { id: 4, title: 'Serbest sezon', season: 'Yeni sezon', weeks: 5, mission: 'teknofest', free: true,
    goal: 'Hikâye bitti ama kulüp devam ediyor. Her sezon TEKNOFEST\'te daha iyi bir derece hedefle.',
    intro: [
      ['gorkem', 'Yeni sezon, yeni araç, aynı çaydanlık. Rakipler de boş durmadı, her sezon biraz daha güçlenecekler.'],
      ['mehmet', 'Ben de yeni figürler çalıştım!']
    ] }
];

export const ENDINGS = {
  best: { title: 'Atölye kurtuldu', text: 'SKS yazısı geri çekildi. Kapıya yeni bir tabela asıldı: "Adana\'nın Teknoloji Takımı". Mehmet üç gün dans etti.' },
  mid: { title: 'Yarım zafer', text: 'Atölye kaldı ama yarısına SKS\'nin masaları konuldu. Ufuk o masalardan birinin çekmecesini çoktan boşalttı bile.' },
  bad: { title: 'Atölye depo oldu', text: 'Kulüp şimdilik Bahakan\'ın arabasının bagajında çalışıyor. Ama kimse pes etmedi. Gelecek sezon...' }
};

export const TURKHAN_POSTCARDS = [
  'Türkhan ekibinden kartpostal: "Burada şalgam yok. Lütfen kargo ile gönderin."',
  'Türkhan ekibi gece 03.00\'te görüntülü aradı: "Saat farkını unuttuk, uyuyor muydunuz?"',
  'Türkhan\'dan mesaj: "Amerikan jürisi Mehmet\'i sordu. Dans videosu viral olmuş."',
  'Türkhan ekibi: "Burada lehim teli 3 kat pahalı, Ufuk\'a söyleyin cebinden birkaç tane yollasın."'
];

// Takıma özel hikâye: ezeli rakip, bölüm olayları ve final repliği.
export const TEAM_STORY = {
  KORAL: {
    rival: 'Sabancı Hawk', rivalCap: 'Selin', rivalRole: 'Sabancı Hawk kaptanı',
    tagline: 'Kargo bırakmada Türkiye\'nin en isabetli takımı olmak.',
    finale: 'KORAL\'ın kancası son paketi tam hedefin ortasına bıraktı. Seyirciler "Bir daha!" diye bağırdı.'
  },
  BARLAS: {
    rival: 'KTÜ Karadeniz', rivalCap: 'Temel', rivalRole: 'KTÜ Karadeniz kaptanı',
    tagline: 'Rüzgâr ne kadar sert eserse essin havada kalan araç.',
    finale: 'Rüzgâr 40 km/s\'ye çıktığında herkes indi. BARLAS havada kaldı. Temel bile alkışladı.'
  },
  BARKAN: {
    rival: 'İTÜ ArıDrone', rivalCap: 'Kerem', rivalRole: 'İTÜ ArıDrone kaptanı',
    tagline: 'Kapı geçişinde parkurun en hızlı aracı.',
    finale: 'BARKAN son kapıdan geçtiğinde süre tabelası bir saniye dondu. Kerem telefonunu cebine koydu.'
  }
};
