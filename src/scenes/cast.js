// Atölye sakinlerini dünyaya yerleştirir ve basit davranışlar verir.
import { PEOPLE, EXTRAS, playerLook } from '../data/characters.js';
import { TEAM_STORY } from '../data/story.js';

const IDLE_STATE = { yusuf: 'phone', ela: 'idle', mehmet: 'idle' };
const LINES = {
  mehmet: ['Müzik yok mu?', 'Bir figür buldum!', 'Hadi biraz moral!'],
  ufuk: ['Ben bir şey almadım.', 'Bu multimetre kimin?', 'Cebim mi? Normal.'],
  yusuf: ['Şu videoya bak...', 'Bunu bir abi yapmış', 'Bir dakika, bitiyor'],
  bahakan: ['Benzin yok ama', 'Anahtar nerede ya?', 'Sanayi kapanmadan...'],
  ela: ['Bir daha çekelim', 'Işık güzel şimdi', 'Kameraya bakma!'],
  gorkem: ['Toplantı 5\'te', 'Rapor bitti mi?', 'Bütçe dar arkadaşlar'],
  burka: ['Bu kanat uçmaz', 'CL/CD düşük kanka', 'XFLR5 açık'],
  yigit: ['Bitiricez bunu!', 'Pes yok!', 'Masa sağlam mı?'],
  sksbaskan: ['Ödenek yok.', 'Dilekçenizi bırakın.', 'Bütçe dönemi bitti.'],
  memur: ['Sıra numaranız?', 'Kaşe nerede ya...', 'Öğle arası 12-13'],
  bekleyen1: ['147 ne zaman?', 'Sabahtan beri...'],
  bekleyen2: ['Zzz...', 'Beni de uyandırın'],
  ogrenci1: ['Tost hazır!', 'Ayran bitti', 'Kaşarlı mı karışık mı?'],
  ogrenci2: ['Alman karbon fiberi...', 'Burada ne işim var? Ziyaret.', 'Pistte görüşürüz'],
  ogrenci3: ['Hurdalığa girmek yasak!', 'Gözüm üstünde', 'Gece nöbetim var']
};

// Oyuncu yaklaşınca söylenenler
export const APPROACH = {
  yusuf: ['Dikkatimi dağıtma', 'Video bitince bakarım', 'Şşş, reels açık', 'Bu hesabı takip et'],
  burka: ['Kanadıma dokunma!', 'XFLR5 dönüyor, bekle', 'Hücum açısı 4°, unutma', 'Tahtayı silme sakın'],
  mehmet: ['Bir figür göstereyim mi?', 'Osmo olsa çekerdim bunu', 'Müziği aç kanka', 'Ritmi hissediyor musun?'],
  ufuk: ['Ben bir şey almadım', 'Cebime bakma', 'Bu pense benimdi zaten', 'Hayırdır?'],
  bahakan: ['Benzin parası?', 'Arabayı sorma', 'Anahtar cebimde... galiba', 'Sanayi 6\'da kapanıyor'],
  ela: ['Kadraja girme!', 'Bir daha yürü, çekiyorum', 'Işığın önünü kesme', 'Gülümse, yayındayız'],
  gorkem: ['Rapor ne durumda?', 'Toplantıyı unutma', 'Bütçeyi sorma', 'Hepimiz bir takımız'],
  yigit: ['Pes yok!', 'Bugün bitiriyoruz!', 'Omuzlar dik!', 'Masaya dikkat, vurabilirim'],
  kedi: ['Miyav', 'Mrrr', '...', 'Mrrrav?'],
  sksbaskan: ['Randevunuz var mı?', 'Ödenek kalmadı evladım'],
  memur: ['Numara alın lütfen', 'Kaşe yok, yarın gelin'],
  ogrenci2: ['Adana sıcağında erimeyin', 'Bizim pervaneler Alman malı'],
  ogrenci3: ['Gece burada ne arıyorsun?', 'Ben bakmıyorum, sen de girme'],
  ogrenci1: ['Tost mu?', 'Bir çay ver diyeyim mi?']
};
function wander(a, dt, w) {
  a.wait = (a.wait ?? (1 + Math.random() * 3)) - dt;
  if (a.special && a.special(a, dt, w)) return;
  if (a.wait > 0) return;
  a.wait = 3 + Math.random() * 6;
  if (a.anim.state !== 'dance') a.anim.state = IDLE_STATE[a.id] || 'idle';
  if (Math.random() < .25 && LINES[a.id]) { a.bubble = LINES[a.id][Math.floor(Math.random() * LINES[a.id].length)]; setTimeout(() => { a.bubble = null; }, 2600); }
  if (Math.random() < .55) {
    const [hi, hj] = a.home; const tries = 8;
    for (let k = 0; k < tries; k++) {
      const ti = hi + Math.round((Math.random() - .5) * 4), tj = hj + Math.round((Math.random() - .5) * 4);
      if (w.walkable(ti, tj) && !w.actors.some(o => o !== a && Math.floor(o.x) === ti && Math.floor(o.y) === tj)) { w.walkTo(a, [ti, tj], () => { a.anim.state = IDLE_STATE[a.id] || 'idle'; }); break; }
    }
  }
}

function idleOnly(a, dt) { a.wait = (a.wait ?? 3) - dt; if (a.wait < 0) { a.wait = 4 + Math.random() * 5; if (LINES[a.id] && Math.random() < .4) { a.bubble = LINES[a.id][Math.floor(Math.random() * LINES[a.id].length)]; setTimeout(() => { a.bubble = null; }, 2600); } } }
function catBrain(a, dt, w) {
  a.wait = (a.wait ?? 2) - dt; if (a.wait > 0) return;
  a.wait = 4 + Math.random() * 8;
  if (Math.random() < .5) { a.anim.state = 'sit'; return; }
  for (let k = 0; k < 10; k++) { const ti = Math.floor(Math.random() * 9), tj = Math.floor(Math.random() * 8); if (w.walkable(ti, tj)) { a.speed = 1.4; w.walkTo(a, [ti, tj], () => { a.anim.state = 'sit'; }); break; } }
}

const FEST_CREW = [['gorkem', [5, 6], ['Jüri bizi en son çağıracak. İyi; ortamı tanırız.', 'Kimse standı terk etmesin. Mehmet, sana diyorum.']],
  ['burka', [8, 6], ['Bu rüzgârda kanadın hücum açısı... tamam, sorun yok. Herhalde.', 'Sabancı\'nın kanadına baktım. Bizimki daha güzel. Bence.']],
  ['mehmet', [4, 6], ['Final dansı için sahne arıyorum.', 'Gönüllü abla "Burada dans yasak" dedi. Yasak olduğu yazmıyordu.']],
  ['ela', [7, 7], ['Her şeyi çekiyorum. Kazanırsak belgesel, kaybedersek... yine belgesel.', 'Sabahtan beri 400 takipçi geldi!']]];
const TENT_POS = { 'İTÜ ArıDrone': [2, 2], 'ODTÜ Rüzgâr': [5, 2], 'Sabancı Hawk': [8, 2], 'KTÜ Karadeniz': [11, 2] };
function festivalCrew(world, state) {
  for (const [id, home, lines] of FEST_CREW) {
    const p = PEOPLE[id]; const a = world.add({ id: 'f_' + id, name: p.name, role: p.role, look: p.look, home, lines, x: home[0] + .5, y: home[1] + .5, speed: 1.4, brain: id === 'mehmet' ? wander : idleOnly });
    if (id === 'mehmet') a.special = (m, dt) => { m.danceT = (m.danceT ?? 4) - dt; if (m.danceT < 0) { m.anim.state = m.anim.state === 'dance' ? 'idle' : 'dance'; m.danceT = m.anim.state === 'dance' ? 5 : 7; } return m.anim.state === 'dance'; };
  }
  const T = TEAM_STORY[state?.team]; if (!T) return;
  for (const [team, pos] of Object.entries(TENT_POS)) {
    const mine = team === T.rival;
    world.add({ id: mine ? 'rakip' : 'stand_' + pos[0], name: mine ? T.rivalCap : team + ' standı', role: mine ? T.rivalRole + ' ⚔️' : 'Rakip takım', home: pos, x: pos[0] + .5, y: pos[1] + .5, speed: 1, brain: idleOnly,
      look: { shirt: { 'İTÜ ArıDrone': '#e0b21c', 'ODTÜ Rüzgâr': '#c8231f', 'Sabancı Hawk': '#1d4e89', 'KTÜ Karadeniz': '#1f7a4d' }[team], pants: '#2b2f38', hair: mine ? '#1a1410' : '#3a2a1c', glasses: mine && team === 'İTÜ ArıDrone' },
      lines: mine ? null : ['Sizin araç VTOL mu? Bizimki de. Herkesinki de aslında.', 'Lehim teliniz var mı? Bizimki bitti. Valla iade ederiz.', 'Adana\'dan mı geldiniz? Otobüs kaç saat sürdü? 14 mü? Helal.'] });
  }
}

export function populate(world, state, roomId = 'atolye', at = null) {
  world.actors = [];
  if (roomId !== 'atolye') {
    for (const [id, p] of Object.entries(PEOPLE)) if (p.room === roomId) world.add({ id, name: p.name, role: p.role, look: p.look, home: p.home, x: p.home[0] + .5, y: p.home[1] + .5, speed: 1.6, brain: wander });
    if (roomId === 'festival') festivalCrew(world, state);
    for (const p of EXTRAS[roomId] || []) { const a = world.add({ id: p.id, name: p.name, role: p.role, look: p.look, home: p.home, lines: p.lines, reach: p.reach, x: p.home[0] + .5, y: p.home[1] + .5, speed: 1.4, brain: p.still ? idleOnly : wander }); a.anim.facing = p.still ? -1 : 1; if (p.look.item === 'phone') a.anim.state = 'phone'; }
    if (state) { const st = at || world.room.start; const pl = world.add({ id: 'player', name: state.name, look: playerLook(state.team, state.gender), x: st[0], y: st[1], speed: 2.6 }); world.follow = pl; }
    return world;
  }
  for (const [id, p] of Object.entries(PEOPLE)) {
    if (p.room && p.room !== 'atolye') continue;
    const a = world.add({ id, name: p.name, role: p.role, look: (id === 'mehmet' && state?.flags?.osmoBought) ? { ...p.look, item: 'camera' } : p.look, home: p.home, x: p.home[0] + .5, y: p.home[1] + .5, speed: 1.6 + Math.random() * .5, brain: wander });
    a.anim.facing = Math.random() < .5 ? 1 : -1;
    if (id === 'mehmet') a.special = (m, dt) => { m.danceT = (m.danceT ?? 6) - dt; if (m.danceT < 0 && !m.path.length) { m.anim.state = m.anim.state === 'dance' ? 'idle' : 'dance'; m.danceT = m.anim.state === 'dance' ? 5 : 10 + Math.random() * 10; } return m.anim.state === 'dance'; };
  }
  world.add({ id: 'kedi', kind: 'cat', name: 'Kara Kedi', x: 2.5, y: 6.5, home: [2, 6], speed: 1.4, brain: catBrain, anim: { state: 'sit', t: 0, facing: 1 } });
  if (state) {
    const st = at || world.room.start;
    const pl = world.add({ id: 'player', name: state.name, look: playerLook(state.team, state.gender), x: st[0], y: st[1], speed: 2.6 });
    world.follow = pl;
  }
  return world;
}
