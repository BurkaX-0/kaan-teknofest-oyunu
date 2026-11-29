// Atölye sakinlerini dünyaya yerleştirir ve basit davranışlar verir.
import { PEOPLE, playerLook } from '../data/characters.js';

const IDLE_STATE = { yusuf: 'phone', ela: 'idle', mehmet: 'idle' };
const LINES = {
  mehmet: ['Müzik yok mu?', 'Bir figür buldum!', 'Hadi biraz moral!'],
  ufuk: ['Ben bir şey almadım.', 'Bu multimetre kimin?', 'Cebim mi? Normal.'],
  yusuf: ['Şu videoya bak...', 'Bunu bir abi yapmış', 'Bir dakika, bitiyor'],
  bahakan: ['Benzin yok ama', 'Anahtar nerede ya?', 'Sanayi kapanmadan...'],
  ela: ['Bir daha çekelim', 'Işık güzel şimdi', 'Kameraya bakma!'],
  gorkem: ['Toplantı 5\'te', 'Rapor bitti mi?', 'Bütçe dar arkadaşlar'],
  burka: ['Bu kanat uçmaz', 'CL/CD düşük kanka', 'XFLR5 açık'],
  yigit: ['Bitiricez bunu!', 'Pes yok!', 'Masa sağlam mı?']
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
  kedi: ['Miyav', 'Mrrr', '...', 'Mrrrav?']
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

function catBrain(a, dt, w) {
  a.wait = (a.wait ?? 2) - dt; if (a.wait > 0) return;
  a.wait = 4 + Math.random() * 8;
  if (Math.random() < .5) { a.anim.state = 'sit'; return; }
  for (let k = 0; k < 10; k++) { const ti = Math.floor(Math.random() * 9), tj = Math.floor(Math.random() * 8); if (w.walkable(ti, tj)) { a.speed = 1.4; w.walkTo(a, [ti, tj], () => { a.anim.state = 'sit'; }); break; } }
}

export function populate(world, state) {
  world.actors = [];
  for (const [id, p] of Object.entries(PEOPLE)) {
    const a = world.add({ id, name: p.name, role: p.role, look: (id === 'mehmet' && state?.flags?.osmoBought) ? { ...p.look, item: 'camera' } : p.look, home: p.home, x: p.home[0] + .5, y: p.home[1] + .5, speed: 1.6 + Math.random() * .5, brain: wander });
    a.anim.facing = Math.random() < .5 ? 1 : -1;
    if (id === 'mehmet') a.special = (m, dt) => { m.danceT = (m.danceT ?? 6) - dt; if (m.danceT < 0 && !m.path.length) { m.anim.state = m.anim.state === 'dance' ? 'idle' : 'dance'; m.danceT = m.anim.state === 'dance' ? 5 : 10 + Math.random() * 10; } return m.anim.state === 'dance'; };
  }
  world.add({ id: 'kedi', kind: 'cat', name: 'Kara Kedi', x: 2.5, y: 6.5, home: [2, 6], speed: 1.4, brain: catBrain, anim: { state: 'sit', t: 0, facing: 1 } });
  if (state) {
    const pl = world.add({ id: 'player', name: state.name, look: playerLook(state.team), x: 4.5, y: 7.3, speed: 2.6 });
    world.follow = pl;
  }
  return world;
}
