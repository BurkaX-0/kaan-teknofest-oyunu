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
  mehmet: { name: 'Mehmet Kuyucu', role: 'Kulübün eğlence cücesi', look: { shirt: '#e0a12a', pants: '#3c4a5e', hair: '#141414', hairStyle: 'curly', scale: .9 }, home: [4, 6] },
  ufuk: { name: 'Ufuk Çana', role: 'Malzeme "sorumlusu"', look: { shirt: '#c9c3b5', coat: '#5b5a3a', pants: '#2b2f38', hair: '#2a1d14', hairStyle: 'cap' }, home: [2, 2] },
  yusuf: { name: 'Yusuf Pıtırlı', role: 'Reels uzmanı', look: { shirt: '#7d8590', pants: '#30343c', hair: '#3a2a1c', item: 'phone' }, home: [6, 6] },
  bahakan: { name: 'Bahakan', role: 'Arabası olan adam', look: { shirt: '#ddd', coat: '#1d1d1f', pants: '#3a4352', hair: '#2a1d14', item: 'keys', hairStyle: 'buzz' }, home: [7, 6] },
  ela: { name: 'Ela', role: 'Medya ve sosyal medya', look: { shirt: '#3a8f8a', pants: '#2b2f38', hair: '#5a3420', hairStyle: 'long', item: 'camera' }, home: [7, 3] },
  yigit: { name: 'Yiğit Ünlütürk', role: 'Motivasyon motoru', look: { shirt: '#1e1e1e', pants: '#3b3f46', hair: '#111', hairStyle: 'buzz', scale: 1.12, beard: true }, home: [2, 6] }
};

export function playerLook(team) {
  return { shirt: TEAMS[team]?.color || '#2f5f9e', pants: '#2b2f38', hair: '#22160e', stripe: '#f1efe8' };
}
