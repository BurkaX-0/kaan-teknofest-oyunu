// Atölye sakinleri. Görünüşler tahmini; kulüpten gelen geri bildirimle güncellenebilir.
export const TEAMS = {
  KORAL: { name: 'KORAL', color: '#d9603b', vehicle: 'KORAL', tag: 'Kargo ve asansör sistemi',
    desc: 'Kargo taşıyan VTOL. Asansörle teslimat görevlerinde rakipsiz.', bonus: { payload: 1 } },
  BARLAS: { name: 'BARLAS', color: '#2e7d5b', vehicle: 'BARLAS', tag: 'Dayanıklılık',
    desc: 'Uzun süre havada kalan, rüzgâra dayanıklı gövde.', bonus: { battery: 1 } },
  BARKAN: { name: 'BARKAN', color: '#2f5f9e', vehicle: 'BARKAN', tag: 'Hız ve çeviklik',
    desc: 'Kapı geçişlerinde ve manevrada en hızlı araç.', bonus: { frame: 1 } }
};

export const PEOPLE = {
  gorkem: { name: 'Görkem Kemal', role: 'Kulüp başkanı', look: { shirt: '#f1efe8', coat: '#2c3e50', tie: '#9b2d1c', pants: '#2b2f38', hair: '#1a1410', beard: true } , home: [6, 1] },
  burka: { name: 'Burka', role: 'Aerodinamikçi', look: { shirt: '#7a2e2e', pants: '#2f3440', hair: '#1f1712', glasses: true, hairStyle: 'short' }, home: [1, 5] },
  mehmet: { name: 'Mehmet Kuyucu', role: 'Kulübün eğlence cücesi', look: { shirt: '#e0a12a', pants: '#3c4a5e', hair: '#141414', hairStyle: 'curly', scale: .9 }, home: [3, 6] },
  ufuk: { name: 'Ufuk Çana', role: 'Malzeme "sorumlusu"', look: { shirt: '#c9c3b5', coat: '#5b5a3a', pants: '#2b2f38', hair: '#2a1d14', hairStyle: 'cap' }, home: [2, 2] },
  yusuf: { name: 'Yusuf Pıtırlı', role: 'Reels uzmanı', look: { shirt: '#7d8590', pants: '#30343c', hair: '#3a2a1c', item: 'phone' }, home: [9, 7] },
  bahakan: { name: 'Bahakan', role: 'Arabası olan adam', look: { shirt: '#ddd', coat: '#1d1d1f', pants: '#3a4352', hair: '#2a1d14', item: 'keys', hairStyle: 'buzz' }, home: [6, 8], room: 'kampus' },
  ela: { name: 'Ela', role: 'Medya ve sosyal medya', look: { shirt: '#3a8f8a', pants: '#2b2f38', hair: '#5a3420', hairStyle: 'long', item: 'camera' }, home: [10, 3] },
  yigit: { name: 'Yiğit Ünlütürk', role: 'Motivasyon motoru', look: { shirt: '#1e1e1e', pants: '#3b3f46', hair: '#111', hairStyle: 'buzz', scale: 1.12, beard: true }, home: [3, 7] }
};

export function playerLook(team, gender = 'erkek') {
  const base = { shirt: TEAMS[team]?.color || '#2f5f9e', pants: '#2b2f38', hair: '#22160e', stripe: '#f1efe8' };
  return gender === 'kiz' ? { ...base, hair: '#3a2416', hairStyle: 'long', scale: .95 } : base;
}

// Diğer mekânların sakinleri
export const EXTRAS = {
  kampus: [
    { id: 'ogrenci1', name: 'Kantinci Hüseyin Abi', role: 'Tost ustası', look: { shirt: '#f1efe8', pants: '#3a3a3a', hair: '#777', hairStyle: 'buzz', beard: true }, home: [12, 2] },
    { id: 'ogrenci2', name: 'Kerem', role: 'İTÜ ArıDrone kaptanı (misafir)', look: { shirt: '#f2c230', pants: '#2b2f38', hair: '#1a1410', glasses: true }, home: [3, 7] },
    { id: 'ogrenci3', name: 'Bekçi Rıza', role: 'Hurdalık nöbetçisi', look: { shirt: '#4a5a3a', coat: '#3d4a30', pants: '#2b2f38', hair: '#555', hairStyle: 'cap' }, home: [9, 12] }
  ],
  ogrenci: [
    { id: 'memure1', name: 'Sevim Hanım', role: 'Öğrenci İşleri memuru', look: { shirt: '#b5476b', coat: '#7a3b4f', pants: '#2b2f38', hair: '#4a2a1a', hairStyle: 'long', glasses: true }, home: [3, 0], still: true, reach: 2.9 },
    { id: 'memure2', name: 'Nurten Hanım', role: 'Öğrenci İşleri memuru', look: { shirt: '#d9c27a', coat: '#5a6b3a', pants: '#2b2f38', hair: '#2a1d14', hairStyle: 'curly' }, home: [5, 0], still: true, reach: 2.9 },
  ],
  festival: [
    { id: 'f_cocuk', name: 'Minik ziyaretçi', role: 'Büyüyünce drone olacak', look: { shirt: '#f3c043', pants: '#2f5f9e', hair: '#3a2a1c', scale: .62 }, home: [4, 7], lines: ['Bu uçuyor mu {abi}? Gerçekten mi? Bir daha uçur!', 'Benim de dronum var. Plastik. Pervanesi yok. Ama uçuyor, kafamda.'] },
    { id: 'f_gonullu', name: 'Gönüllü Zeynep', role: 'Festival gönüllüsü', look: { shirt: '#2bb3a6', pants: '#2b2f38', hair: '#4a2a1a', hairStyle: 'long' }, home: [8, 8], lines: ['Yarışmacı kartınız boynunuzda olsun lütfen. Mehmet Bey, size de söylüyorum.', 'Su dağıtımı jüri çadırının arkasında. Dürüm dağıtımı yok, sormayın.'] },
    { id: 'f_amca', name: 'Ziyaretçi amca', role: 'Her festivale gelir', look: { shirt: '#c9c3b5', coat: '#5a4a3a', pants: '#3a3a3a', hair: '#bbb', hairStyle: 'buzz', beard: true }, home: [3, 9], lines: ['Bizim zamanımızda uçurtma vardı. O da uçardı.', 'Bu sizin mi? Adana\'dan mı? Helal olsun. Kebabı da getirdiniz mi?'] },
    { id: 'f_lise', name: 'Lise öğrencisi', role: 'Gezi grubuyla geldi', look: { shirt: '#8a3a8a', pants: '#2b2f38', hair: '#1a1410', item: 'phone' }, home: [12, 9], lines: ['Hangi bölümü okursam sizin gibi olurum?', 'Selfie çekebilir miyiz? Drone da girsin.'] }
  ],
  sks: [
    { id: 'sksbaskan', name: 'SKS Daire Başkanı', role: 'Ödenek bekçisi', look: { shirt: '#f1efe8', coat: '#3b3f46', tie: '#1d3d5c', pants: '#2b2f38', hair: '#bbb', hairStyle: 'buzz', glasses: true }, home: [6, 0], still: true },
    { id: 'memur', name: 'Memur Nazmi Bey', role: 'Kaşe sorumlusu', look: { shirt: '#c9d3d6', pants: '#3a4352', hair: '#5a4a3a', beard: true }, home: [3, 0], still: true },
    { id: 'bekleyen1', name: 'Sırada bekleyen öğrenci', role: '146 numara', look: { shirt: '#8e6bb0', pants: '#2b2f38', hair: '#3a2a1c', hairStyle: 'long', item: 'phone' }, home: [3, 4], still: true },
    { id: 'bekleyen2', name: 'Uykulu öğrenci', role: 'Sabahtan beri burada', look: { shirt: '#5f8d8a', pants: '#2b2f38', hair: '#222' }, home: [5, 4], still: true }
  ]
};
