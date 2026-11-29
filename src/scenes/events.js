// Haftalık olaylar ve iş sırasında araya giren karakter olayları
import { dialog, toast } from '../ui/ui.js';
import { ufukAlarm, yusufReels, hideItems } from '../ui/mini.js';
import { DIFFICULTY } from '../core/state.js';
import { TURKHAN_POSTCARDS } from '../data/story.js';

// [başlık, metin, kim (opsiyonel), seçenekler: [etiket, bütçe, moral, parça]]
export const WEEKLY = [
  ['Elektrik gitti', 'Atölyenin elektriği kesildi. Lehim istasyonu "ben de dinleneyim" diyor.', null, [['Jeneratör kirala', -220, 4], ['Karanlıkta devam', 0, -8], ['Herkes evine', 0, 3]]],
  ['Rakip sızıntısı', 'İTÜ ArıDrone\'un hesabı tasarım görsellerinizi beğenmeye başladı. Fazla beğeniyor.', null, [['Paylaşımları kilitle', 0, -2], ['Sahte CAD paylaş', 0, 6], ['Umursama', 0, 0]]],
  ['Adana sıcağı', 'ESC sıcaklık uyarısı verdi. Pervane değil, ekip de eriyor.', null, [['Soğutma kur', -150, 5], ['Gece çalış', 0, -4], ['Şalgam molası', -45, 8]]],
  ['Kara kedi', 'Kara kedi atölyenin tam ortasına tuvaletini yaptı ve gururla izliyor.', null, [['Temizle ve kum kabı al', -60, -2], ['Kim temizleyecek diye tartış', 0, -8], ['Ufuk\'a görev ver', 0, 2]]],
  ['Güvenlik turu', 'Güvenlik görevlisi geldi: "Bu drone neden bana bakıyor?"', null, [['İzin belgesini göster', 0, 2], ['Demo uçuşu yap', 0, 6, -1], ['Drone\'u sakla', 0, -3]]],
  ['Gece vardiyası', 'Saat 02.43. Kod derleniyor, gözler artık 144p.', null, [['Vardiyayı böl', 0, 4], ['Herkes kalsın', 0, -6], ['Lahmacun söyle', -110, 10]]],
  ['Batarya alarmı', 'Bir LiPo şişmeye başladı. Moralinizden daha hızlı.', null, [['Yenisini al', -180, 3], ['Storage voltajına çek', -20, 1], ['Şansını dene', 0, -5, -1]]],
  ['Klima savaşı', 'Biri yine klimayı kapatmış. Kimse üstlenmiyor. Atölye 38 derece.', null, [['Kumandayı sakla', 0, 3], ['Soruşturma başlat', 0, -4], ['Pencereyi aç', 0, 1]]],
  ['Atölye kahvaltısı', 'Herkes bir şey getirdi. Mehmet yine sadece simit getirdi.', 'mehmet', [['Afiyet olsun', -60, 14], ['Mehmet\'e ceza: bulaşık', 0, 9], ['Kahvaltı mı? Mesai var', 0, -6]]],
  ['Mentor denetimi', 'Danışman hoca sordu: "Bu kablo neden burada?" Hepimiz o kablo olduk.', null, [['Kablo düzenleme günü', -40, 4], ['Açıklamaya çalış', 0, -2], ['Kabloyu boyayıp sanat de', 0, 3]]],
  ['Yemekhane kapalı', 'Ekip aç. Aç ekip PID yerine pide ayarlıyor.', null, [['Toplu sipariş', -120, 9], ['Atıştırmalık', -40, 3], ['Dayanın', 0, -8]]],
  ['Fikir ayrılığı', 'Biri hız istiyor, biri güvenlik, biri de "rengi mor yapalım" diyor.', 'gorkem', [['Oylama yap', 0, 5], ['Veriyle karar ver', 0, 3], ['Başkan karar versin', 0, -2]]],
  ['Sensör hayaleti', 'IMU düz masada bile macera arıyor. Yerçekimiyle kişisel bir sorunu var.', 'burka', [['Kalibre et', -30, 3], ['Filtre ayarla', 0, 1], ['Görmezden gel', 0, -4, -1]]],
  ['İmza avı', 'Bir evrakta imza eksik. Evrak en son kantine doğru koşarken görüldü.', null, [['Peşine düş', 0, 2], ['Dijital başvur', -20, 1], ['Son güne bırak', 0, -5]]],
  ['Yatırımcı koridorda', 'Bir yatırımcı prototipi gördü: "Bu gerçekten uçuyor mu?"', 'gorkem', [['Demo yap', 0, 6], ['Veri göster', 0, 3], ['Gülümse ve kaç', 0, -1]]],
  ['Spagetti baskı', 'Yazıcı gece 8 saatlik baskıyı bitiremedi. Tabla spagetti dolu.', null, [['Baştan bas', -80, -2], ['Spagettiyi sanat eseri ilan et', 0, 4], ['Ufuk\'un yazıcıya dokunduğunu öğren', 0, -3]]],
  ['Görüntülü arama', 'Türkhan ekibi gece 03.00\'te aradı. Saat farkını yine unutmuşlar.', null, [['Aç, sohbet et', 0, 6], ['Sessize al', 0, 0], ['Mehmet\'i kameraya ver', 0, 9]]]
];

export async function weeklyEvent(G, S, { apply, say }) {
  const D = DIFFICULTY[S.difficulty] || DIFFICULTY.normal;
  if (S.chapter >= 1 && Math.random() < .14 * D.events) {
    await dialog([{ who: 'SKS denetçisi', role: 'Kapıda, elinde dosya', text: 'Rutin denetim! Atölyede yemek, ısıtıcı ve izinsiz kablo yasak. Ben dosyamı açana kadar...' }], G);
    const items = [['🌯', 'dürüm'], ['🥤', 'şalgam'], ['🔥', 'ısıtıcı'], ['🍉', 'karpuz'], ['🔌', 'uzatma kablosu']];
    const n = await hideItems(G, { title: 'Yasak eşyaları sakla!', sub: 'Hepsine dokunup sakla. Denetçi dosyasını açıyor.', items, seconds: 6 });
    if (n === items.length) toast('Denetçi hiçbir şey bulamadı. "Ne kadar düzenli bir atölye!" ' + apply({ morale: 8 }), 'ok');
    else toast(`Denetçi ${items.length - n} yasak eşya buldu. Tutanak: ` + apply({ budget: -60 * (items.length - n), morale: -6 }), 'bad');
    return;
  }
  if (Math.random() > .75 * D.events) return;
  const seen = S.flags.seenEv || []; let pool = WEEKLY.map((e, i) => i).filter(i => !seen.includes(i));
  if (!pool.length) { S.flags.seenEv = []; pool = WEEKLY.map((e, i) => i); }
  const i = pool[Math.floor(Math.random() * pool.length)], [title, text, who, opts] = WEEKLY[i];
  S.flags.seenEv = [...(S.flags.seenEv || []), i];
  const lines = [{ text: `<b style="font-family:Barlow Condensed;font-size:22px;text-transform:uppercase">⚠ ${title}</b><br>${text}`,
    choices: opts.map(([l, b, m, p]) => ({ label: l, eff: [b ? (b > 0 ? '+' : '') + b + '₺' : '', m ? (m > 0 ? '+' : '') + m + ' moral' : '', p ? p + ' parça' : ''].filter(Boolean).join(' · ') || 'etkisiz', value: [b, m, p] })) }];
  if (who) Object.assign(lines[0], { who: say(who, '').who, role: say(who, '').role, look: say(who, '').look });
  const [b, m, p] = await dialog(lines, G);
  const eff = apply({ budget: b || 0, morale: Math.round((m || 0) * (m > 0 ? 1 : D.events)), parts: p || 0 });
  if (eff) toast(`${title}: ${eff}`, (m || 0) >= 0 ? 'ok' : 'bad');
}

const LOOT = ['lehim teli', 'multimetre', 'LiPo', 'pense', 'pervane', 'cırt cırt'];
export async function randomInterrupt(G, S, { apply, say }) {
  const D = DIFFICULTY[S.difficulty] || DIFFICULTY.normal, r = Math.random();
  if (r < .16 * D.events && (S.parts > 0 || S.budget > 150)) {
    const item = LOOT[Math.floor(Math.random() * LOOT.length)];
    const caught = await ufukAlarm(G, item);
    if (caught) { S.stats.ufukCaught++; toast('Yakalandı! Ufuk: "Kanka montumun cebine düşmüş ya." ' + apply({ morale: 6 }), 'ok'); }
    else { S.coat.push(item); toast(`Ufuk ${item} ile kayboldu. ` + apply(S.parts > 0 ? { parts: -1 } : { budget: -120 }), 'bad'); }
    return 'ufuk';
  }
  if (r < .24 * D.events) { await yusufReels(G); toast('Yusuf\'un reels molası: ' + apply({ morale: -2 }), ''); return 'yusuf'; }
  if (r < .31 * D.events && S.budget > 300 && !S.flags.osmoBought) return mehmetOsmo(G, S, { apply, say });
  if (r < .27) { toast(TURKHAN_POSTCARDS[Math.floor(Math.random() * TURKHAN_POSTCARDS.length)], ''); return 'turkhan'; }
  return null;
}

// Mehmet, Osmo Pocket 4 almak için takım bütçesinden tırtıklıyor
export const OSMO_PRICE = 2400;
async function mehmetOsmo(G, S, { apply, say }) {
  const amt = Math.min(S.budget - 100, 150 + Math.round(Math.random() * 250));
  S.flags.osmo = (S.flags.osmo || 0) + amt; S.budget -= amt; G.save();
  if (Math.random() < .5) {
    const r = await dialog([{ text: `Kasayı sayarken <b>${amt}₺</b> eksik çıktı. Mehmet'in masasında açık bir sekme var: <i>"Osmo Pocket 4 fiyatı, taksit seçenekleri"</i>.` },
      { ...say('mehmet', 'Bakma öyle. Takım içerik üretecek, bana kamera lazım. Bu bir yatırım!'), choices: [{ label: 'Geri koy Mehmet', eff: '%65 geri verir', value: 'back' }, { label: 'Tamam, ama son', value: 'ok' }] }], G);
    if (r === 'back') {
      if (Math.random() < .65) { S.flags.osmo -= amt; toast('Mehmet parayı söylene söylene geri koydu: ' + apply({ budget: amt, morale: -3 }), 'warn'); }
      else toast('Mehmet "harcadım bile" dedi ve dans ederek uzaklaştı.', 'bad');
    } else toast('Mehmet minnettar: ' + apply({ morale: 4 }), 'ok');
  } else {
    toast(`Kasadan <b>${amt}₺</b> sessizce eksildi. Mehmet ıslık çalıyor 🎵`, 'bad');
  }
  if (S.flags.osmo >= OSMO_PRICE && !S.flags.osmoBought) {
    S.flags.osmoBought = true;
    await dialog([say('mehmet', 'Arkadaşlar! Sürpriiiz! Takımın yeni kamerası: OSMO POCKET 4! Parası nereden mi geldi? Önemli olan ruh!'),
      say('ela', 'Dur, bu benim istediğim kameraydı... Neyse, vloglar artık bambaşka olacak.'),
      say('gorkem', 'Mehmet, bütçe raporuna bunu nasıl yazacağız?')], G);
    toast('Osmo Pocket 4 geldi: vloglar artık daha çok takipçi getirir. ' + apply({ followers: 250, morale: 10 }), 'ok');
  }
  return 'osmo';
}
