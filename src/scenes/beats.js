// Hikâye olayları: her haftaya ve mekâna özel, bir kez oynanan sahneler.
// İki gizem hikâye boyunca ilerler: Burka'nın kayıp lehim havyası ve klimayı kapatan gizemli el.
import { dialog, toast } from '../ui/ui.js';

const H = (t) => `<b style="font-family:Barlow Condensed;font-size:22px;text-transform:uppercase">${t}</b>`;

export async function coldOpen({ G, say }) {
  G.audio.tone(110, 1.2, 'sine', .25, 'music');
  await dialog([
    { text: `${H('Gece 02.47 · KAAN atölyesi')}<br>Lehim istasyonu hâlâ sıcak. Çaydanlık üçüncü kez kaynıyor. Kapının altından bir zarf süzülüyor.` },
    say('gorkem', 'Bu saatte kim zarf bırakır? Üstünde SKS mührü var...'),
    { text: `<i>"Kampüsteki kulüp alanları yeniden değerlendirilecektir. Bu akademik yılı yarışmalardan derece almadan tamamlayan kulüplerin alanları <b>depo</b> olarak kullanılacaktır."</i>` },
    say('burka', 'Depo mu? Tahtamdaki kanat profilini mi depolayacaklar?'),
    say('mehmet', 'Ben dansımı nerede yapacağım? Koridorda mı? Asansörde mi?'),
    say('yigit', 'Kimse hiçbir yere gitmiyor. Bu atölye bizim.'),
    say('gorkem', 'Sakin. Bir yılımız var. Ve yarın sabah... yeni bir üyemiz geliyor.')
  ], G);
}

// anahtar: "bölüm:hafta" ya da "enter:oda"
const BEATS = {
  '0:1': async ({ G, S, apply, say }) => {
    const r = await dialog([
      say('ela', 'Arkadaşlar, bakın! İTÜ ArıDrone\'un kaptanı Kerem story atmış: "Adana\'dakiler hâlâ çay demliyor 😂" Altına da bizim atölyenin fotoğrafını koymuş.'),
      say('yigit', 'Çay demliyoruz, evet. Bir de onları geçeceğiz.'),
      { ...say('ela', 'Ne yapalım? Cevap mı yazalım?'), choices: [
        { label: '"Pistte görüşürüz" yaz', eff: '+takipçi · +moral', value: 'cool' },
        { label: 'Mehmet\'in dans videosunu cevap olarak at', eff: 'çok takipçi', value: 'dance' },
        { label: 'Görmezden gel, işimize bakalım', eff: '+XP', value: 'work' }] }], G);
    if (r === 'cool') toast(apply({ followers: 40, morale: 5 }), 'ok');
    if (r === 'dance') { await dialog([say('mehmet', 'Hazırım! Işıklar, kamera, Mehmet!')], G); toast('Video 3 saatte 10 bin izlendi: ' + apply({ followers: 90, morale: 3 }), 'ok'); }
    if (r === 'work') toast(apply({ xp: 15 }), 'ok');
    await dialog([say('burka', 'Bu arada... lehim havyamı gören var mı? Dün gece masadaydı. Sabah yoktu. Yeri boş, ruhum boş.'), say('ufuk', 'Bana bakmayın. Bu sefer gerçekten ben değilim.'), { text: '🔍 <b>Yeni gizem:</b> Burka\'nın kayıp havyası. Gözünü dört aç.' }], G);
    S.flags.mystery = 1;
  },
  '0:2': async ({ G, S, apply, say }) => {
    const r = await dialog([
      { text: `${H('Kapıda biri var')}<br>SKS\'den Memur Nazmi Bey elinde şerit metreyle içeri giriyor ve sessizce duvarları ölçmeye başlıyor.` },
      { who: 'Memur Nazmi Bey', role: 'SKS', text: 'Rahatsız olmayın. Raf ölçüsü alıyorum. Şuraya 4 raf girer... şuraya da 2 dolap.' },
      { ...say('gorkem', 'Nazmi Bey, burası henüz depo değil. Henüz.'), choices: [
        { label: 'Nazmi Bey\'e çay ikram et', eff: '−₺30 · SKS\'de dost kazan', value: 'tea' },
        { label: 'Metrenin ucunu kediye ver', eff: 'kaos · +moral', value: 'cat' },
        { label: 'Bir şey yapma', value: 'none' }] }], G);
    if (r === 'tea') { S.flags.nazmiFriend = true; await dialog([{ who: 'Memur Nazmi Bey', text: 'Tavşan kanı... Valla eskiden SKS\'de de böyle demlerdik. Dilekçeniz olursa bana getirin, kaşeyi bulurum.' }], G); toast('Nazmi Bey artık dostun: dilekçe şansı arttı. ' + apply({ budget: -30 }), 'ok'); }
    if (r === 'cat') { await dialog([{ text: 'Kara kedi metreyi kaptı ve dolabın altına kaçtı. Nazmi Bey 20 dakika metresini aradı, sonra pes edip gitti.' }], G); toast(apply({ morale: 9 }), 'ok'); }
  },
  'enter:sks': async ({ G, S, say }) => {
    if (S.flags.sawSks) return; S.flags.sawSks = true;
    await dialog([{ text: `${H('SKS Daire Başkanlığı')}<br>Duvarda elle yazılmış bir kâğıt: <b>"ÖDENEK YOKTUR."</b> Sıra numaratörü 147\'de takılı kalmış. Köşede biri uyuyor.` },
      { who: 'Memur Nazmi Bey', text: 'Dilekçe bankoya, şikâyet başkana, sitem Allah\'a.' }], G);
  },
  'enter:kampus': async ({ G, S, say }) => {
    if (S.flags.sawKampus) return; S.flags.sawKampus = true;
    await dialog([{ text: `${H('ATÜ · Sarıçam yerleşkesi')}<br>Selviler, dolu otopark, garaj gibi girişinin üstünde siyah tabelasıyla KAAN Teknoloji Atölyesi. Solda Rektörlük (SKS ve Öğrenci İşleri), ileride yemekhane, yolun karşısında ring durağı ve tel örgünün arkasında yasak bir hurdalık. Bahakan arabasının kaputuna yaslanmış.` }], G);
  },
  '1:3': async ({ G, S, apply, say }) => {
    const r = await dialog([
      { text: `${H('Klima yine kapalı')}<br>Sabah atölye 38 derece. Klima gece yine kapatılmış. Kumandanın üstünde... siyah tüyler var.` },
      say('ufuk', 'Ben değilim! Benim montum kahverengi, bu tüyler siyah.'),
      { ...say('yigit', 'Bu iş soruşturma ister.'), choices: [
        { label: 'Kumandayı kilitli dolaba koy', eff: '+moral', value: 'lock' },
        { label: 'Gece atölyede nöbet tut', eff: '1 mesai · ipucu', value: 'watch' }] }], G);
    if (r === 'lock') toast('Kumanda dolapta: ' + apply({ morale: 4 }), 'ok');
    if (r === 'watch') { S.ap = Math.max(0, S.ap - 1); S.flags.klimaClue = true; await dialog([{ text: 'Gece 03.10. Karanlıkta iki sarı göz kumandaya doğru süzüldü... Sonra uyuyakaldın.' }], G); toast('🔍 Klima gizemi için ipucu buldun.', 'warn'); }
    S.flags.mystery = Math.max(S.flags.mystery || 0, 2);
  },
  '1:4': async ({ G, S, apply, say }) => {
    const osmo = (S.flags.osmo || 0) > 0 && !S.flags.osmoBought;
    const ch = [{ label: 'Faturayı öde', eff: '−₺350', value: 'pay' }, { label: 'SKS\'ye itiraz dilekçesi', eff: '%50 · olmazsa −₺450', value: 'object' }];
    if (osmo) ch.push({ label: 'Mehmet\'in Osmo kumbarasından öde', eff: 'Mehmet üzülür', value: 'osmo' });
    const r = await dialog([{ text: `${H('Elektrik faturası')}<br>SKS, atölyenin bu ayki elektrik faturasını kulübe kesmiş: <b>₺350</b>. Notta "lehim makinesi çok yakıyor" yazıyor.` }, { ...say('gorkem', 'Ne yapalım?'), choices: ch }], G);
    if (r === 'pay') toast(apply({ budget: -350 }), 'bad');
    if (r === 'object') { if (Math.random() < .5) toast('İtiraz kabul edildi! Fatura iptal.', 'ok'); else toast('İtiraz reddedildi, gecikme faizi de eklendi: ' + apply({ budget: -450, morale: -5 }), 'bad'); }
    if (r === 'osmo') { const take = Math.min(350, S.flags.osmo); S.flags.osmo -= take; await dialog([say('mehmet', 'Benim kameram... Peki. Takım için.')], G); toast(apply({ budget: -(350 - take), morale: -4 }), 'warn'); }
  },
  '2:2': async ({ G, S, apply, say }) => {
    await dialog([{ text: `${H('Gece 03.00 · görüntülü arama')}<br>Türkhan ekibi Amerika\'dan arıyor. Arkalarında dev bir hangar.` },
      { who: 'Türkhan ekibi', role: 'Amerika\'dan', text: 'Uyandırdık mı? Saat farkını yine unuttuk. Bir tavsiye: ODTÜ\'de rüzgâr öğleden sonra artıyor, otopilotu ona göre ayarlayın. Bir de... şalgam yollayın.' },
      say('burka', 'Rüzgâr profili... tamam, bunu hesaba katarım.')], G);
    toast('Türkhan\'ın tavsiyesi: ' + apply({ xp: 25, morale: 6 }), 'ok');
  },
  '2:3': async ({ G, S, apply, say }) => {
    const r = await dialog([say('ufuk', 'Duydum ki İTÜ ekibi ODTÜ için yeni bir kargo mekanizması getirmiş. Ben gidip... bir bakabilirim. Sadece bakarım.'),
      { ...say('gorkem', 'Ufuk, bu casusluk olur.'), choices: [{ label: 'Git ama sadece bak Ufuk', eff: '%60 istihbarat', value: 'spy' }, { label: 'Hayır, kendi işimize bakalım', eff: '+XP', value: 'no' }] }], G);
    if (r === 'spy') {
      if (Math.random() < .6) { S.flags.intel = true; await dialog([say('ufuk', 'Mekanizmaları bizimkinin aynısı, sadece Alman vidası kullanmışlar. Bir de... bunu buldum.'), { text: 'Ufuk\'un montundan Kerem\'in adı yazan bir pense çıktı. Geri götürmesi için ikna etmen 20 dakika sürdü.' }], G); toast('İstihbarat: jüride +3 puan. ' + apply({ morale: 4 }), 'ok'); }
      else { await dialog([{ text: 'Ufuk İTÜ standında yakalandı. Kerem Instagram\'a "Adanalı casus" diye story attı.' }], G); toast(apply({ morale: -8, followers: 30 }), 'bad'); }
    } else toast(apply({ xp: 15 }), 'ok');
  },
  '2:4': async ({ G, S, apply, say }) => {
    await dialog([say('mehmet', 'Felaket! Dans ayakkabılarım kayıp! Yarışmadan önce şans dansımı yapamazsam...'),
      { text: 'Herkes atölyeyi aradı. Ayakkabılar sonunda Ufuk\'un montunun iç cebinden çıktı. Nasıl sığdığını kimse anlamadı.' },
      say('ufuk', 'Montum... çok geniş bir mont.')], G);
    S.coat.push('dans ayakkabısı'); toast(apply({ morale: 6 }), 'ok');
  },
  '3:2': async ({ G, S, apply, say }) => {
    const r = await dialog([{ text: `${H('DEPO etiketleri')}<br>Sabah geldiğinizde masaların üstüne sarı etiketler yapıştırılmış: <b>"DEPO — RAF 3"</b>, <b>"DEPO — RAF 4"</b>...` },
      say('yigit', 'Ben bunları sökerim.'),
      { ...say('gorkem', 'Yiğit, dur. Resmî evrak bu.'), choices: [{ label: 'Bırak Yiğit söksün', eff: '+moral · SKS kızar', value: 'rip' }, { label: 'Etiketleri bırak, motivasyon olsun', eff: '+XP', value: 'keep' }] }], G);
    if (r === 'rip') { S.sks.petitions = Math.min(3, S.sks.petitions + 1); toast('Yiğit 14 etiketi 9 saniyede söktü: ' + apply({ morale: 14 }), 'ok'); }
    else { await dialog([say('burka', 'Her sabah bu etiketlere bakıp kanadı bir derece daha iyi yapacağım.')], G); toast(apply({ xp: 25 }), 'ok'); }
  },
  '3:3': async ({ G, S, apply, say }) => {
    await dialog([{ text: `${H('Gizem çözüldü')}<br>Kara kedinin yatağını değiştirirken altından iki şey çıktı:` },
      { text: '🔍 Burka\'nın kayıp lehim havyası... ve klimanın yedek kumandası. Kedi aylardır kumandanın üstünde uyuyormuş. Her döndüğünde klima kapanıyormuş.' },
      say('burka', 'HAVYAM! Sana kızamam kedi. Kanadı bu gece baştan yapıyorum.'),
      say('ufuk', 'Gördünüz mü? Ben değildim! Bu sefer.')], G);
    S.flags.mysterySolved = true;
    if (S.drone.aero < 6) { S.drone.aero++; toast(`Burka coştu: <b>Aerodinamik Sv. ${S.drone.aero}</b> ` + apply({ morale: 10 }), 'ok'); } else toast(apply({ morale: 12 }), 'ok');
  },
  '3:4': async ({ G, S, apply, say }) => {
    const r = await dialog([{ text: `${H('Yatılı hafta')}<br>TEKNOFEST\'e az kaldı. Atölyede uyku tulumları, sönmeyen çaydanlık ve gece 4\'te hâlâ dönen 3D yazıcı.` },
      { ...say('gorkem', 'Bu hafta nasıl çalışıyoruz?'), choices: [{ label: 'Sabaha kadar çalışalım', eff: '+2 mesai · −15 moral', value: 'grind' }, { label: 'Herkes uyusun, kafalar dinç olsun', eff: '+15 moral', value: 'rest' }] }], G);
    if (r === 'grind') { S.ap += 2; toast('Bu hafta 2 ekstra mesai: ' + apply({ morale: -15 }), 'warn'); }
    else toast(apply({ morale: 15 }), 'ok');
  },
  '3:5': async ({ G, S, apply, say }) => {
    await dialog([{ text: `${H('Finalden önceki gece')}<br>Atölye sessiz. Araç hazır. Herkes masanın etrafında.` },
      say('gorkem', `Bir yıl önce kapının altından bir zarf geldi. Bugün bu atölyede ${S.drone.frame + S.drone.soft + S.drone.aero + S.drone.battery} seviyelik bir araç var. Sonuç ne olursa olsun, ben sizinle gurur duyuyorum.`),
      say('mehmet', 'Kazanırsak üç gün dans ederim. Kaybedersek... yine dans ederim. Ama hüzünlü.'),
      say('yigit', 'KAAN! KAAN! KAAN!')], G);
    toast(apply({ morale: 12 }), 'ok');
  }
};

export async function runBeat(ctx, key) {
  const { S } = ctx; const f = BEATS[key];
  if (!f || S.flags['beat_' + key]) return;
  S.flags['beat_' + key] = true;
  try { await f(ctx); } finally { ctx.hud?.(); ctx.G.save(); }
}
