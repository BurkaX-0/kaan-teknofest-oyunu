// Geçici: uçuş görevi (bir sonraki aşamada sahte-3D uçuşla değişecek)
import { panel } from '../ui/ui.js';
export function enter(game, { mission }) {
  const s = game.state, score = Math.round(40 + (s.drone.frame + s.drone.soft + s.drone.aero + s.drone.battery) * 5 + Math.random() * 15);
  panel({ title: 'Uçuş', sub: 'Uçuş sahnesi yapım aşamasında.', dismiss: false,
    actions: [{ label: 'Atölyeye dön', cls: 'red', onClick: () => game.go('workshop', { result: { mission, score, rank: 5, prize: 0 } }) }] });
}
export function draw() {}
