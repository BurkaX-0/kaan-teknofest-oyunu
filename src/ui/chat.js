// Kulüp WhatsApp grubu: ara sıra düşen mesaj bildirimleri ve grup geçmişi.
import { h, layer, removeLayer, panel } from './ui.js';

const WHO = {
  gorkem: ['Görkem', '#c8231f'], mehmet: ['Mehmet', '#e0a12a'], ela: ['Ela', '#3a8f8a'], yusuf: ['Yusuf', '#7d8590'],
  ufuk: ['Ufuk', '#8a7a3a'], burka: ['Burka', '#7a2e2e'], yigit: ['Yiğit', '#444'], bahakan: ['Bahakan', '#2c3e50'],
  turkhan: ['Türkhan 🇺🇸', '#2f5f9e'], ertugrul: ['ERTUĞRUL İDA', '#1d6b8a']
};
// [kimden, mesaj, koşul?]
const DAY = [
  ['gorkem', 'Arkadaşlar akşam 5\'te toplantı. Gelmeyen çay demler.'],
  ['mehmet', '[video] yeni dans 🕺'], ['mehmet', 'Bu dansı TEKNOFEST\'te jüriye yapacağım, kimse beni durduramaz'],
  ['ela', 'Bugünkü story 2 bin izlendi, Mehmet\'in yüzünden'], ['yusuf', '[reels] "Bu adam evde füze yapmış" bakın'],
  ['yusuf', 'Bir video gördüm, drone 4 saat havada kalıyormuş. Biz neden yapmıyoruz'],
  ['ufuk', 'Kimse benim pensemi gördü mü'], ['ufuk', 'Pensemi buldum. Montumun içindeymiş. Kimse sormasın neden'],
  ['burka', 'XFLR5 yine çöktü. Kanat değil program kırıldı.'], ['burka', 'Kanat profilini değiştirdim. Sormayın neden, uçar.'],
  ['yigit', 'Bugün kimse yorgunum demeyecek. Ben de demeyeceğim.'], ['yigit', 'Sabah 7 koşu, kim geliyor'],
  ['bahakan', 'Sanayiye gidecek varsa 10 dakikaya çıkıyorum. Benzin parası ayrı'],
  ['ertugrul', 'Komşular havuz bugün bizde, gürültü olursa kusura bakmayın 🚤'],
  ['gorkem', 'SKS\'den yine yazı geldi. Okumadım. Okuyacak olan var mı'],
  ['ela', 'Atölyede kim var, logo arkası çekim yapacağım'],
  ['mehmet', 'Osmo Pocket 4 indirime girmiş... yani diyorum sadece'],
  ['gorkem', 'Mehmet kasaya dokunma.'],
  ['turkhan', 'Burada saat sabahın 4\'ü ama yarışma yerinde kahve bedava 😎'],
  ['turkhan', 'Amerikalılar çay demlemeyi bilmiyor. Biri bize çaydanlık yollasın'],
  ['turkhan', 'Jüri "Adana nerede" diye sordu. Haritada gösterdik, alkışladılar']
];
const NIGHT = [
  ['gorkem', 'Atölyede hâlâ kim var? Işık açık görünüyor'], ['mehmet', 'Ben. Dans pratiği. Kimse görmesin.'],
  ['burka', 'Saat 2. Kanat uçuyor. Ben uyuyorum.'], ['ufuk', 'Son çıkan kapıyı kilitlesin. Geçen sefer kedi kaçtı'],
  ['yusuf', 'Uyuyamadım, 3 saat reels izledim. Şimdi drone ustasıyım'], ['ela', 'Gece çekimi muhteşem oldu, yarın atarım']
];
let t = 25, n = 0;
export function chatPush(S, from, text, G) {
  S.chat = S.chat || []; S.chat.push({ from, text, w: S.week, c: S.chapter }); if (S.chat.length > 40) S.chat.shift();
  const [name, col] = WHO[from] || [from, '#555'];
  G?.audio?.tone?.(1320, .06, 'sine', .05); setTimeout(() => G?.audio?.tone?.(1760, .08, 'sine', .05), 90);
  const el = h('button', { class: 'wa', onclick: () => { removeLayer('wa'); chatPanel(S); } },
    h('div', { class: 'wah' }, h('span', {}, '💬 KAAN Kulüp 🛩️'), h('i', {}, 'şimdi')),
    h('div', { class: 'wab' }, h('b', { style: `color:${col}` }, name + ': '), text));
  layer('wa', el); clearTimeout(chatPush.tm); chatPush.tm = setTimeout(() => el.classList.add('out'), 5200); setTimeout(() => { if (el.isConnected && el.classList.contains('out')) removeLayer('wa'); }, 5800);
}
export function chatTick(dt, S, G) {
  if (S.chapter === 0 && S.week === 1 && !S.flags.tutorial) return;
  t -= dt; if (t > 0) return; t = 45 + Math.random() * 45;
  const pool = S.hour >= 21 ? NIGHT : DAY.filter(([w]) => w !== 'turkhan' || S.chapter >= 1);
  const m = pool[(n++ * 7 + S.week * 3 + Math.floor(Math.random() * pool.length)) % pool.length];
  chatPush(S, m[0], m[1], G);
}
export function chatPanel(S) {
  const list = h('div', { class: 'walist' }, (S.chat || []).slice(-25).map(m => { const [name, col] = WHO[m.from] || [m.from, '#555'];
    return h('div', { class: 'wam' }, h('b', { style: `color:${col}` }, name), h('span', {}, m.text)); }));
  panel({ tape: 'WhatsApp', title: 'KAAN Kulüp 🛩️', sub: '47 üye · 46 kişi sessize almış', body: [list], actions: [{ label: 'Kapat', cls: 'ghost' }] });
  setTimeout(() => { list.scrollTop = list.scrollHeight; }, 30);
}
