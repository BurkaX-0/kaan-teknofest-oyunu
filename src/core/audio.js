// Web Audio ile ses efektleri ve hafif bir arka plan müziği (dosya indirmeden).
export class Audio {
  constructor(settings) { this.ctx = null; this.settings = settings; this.musicOn = false; this.timer = null; this.step = 0; this.mode = 'atolye'; }
  init() {
    if (this.ctx) { if (this.ctx.state === 'suspended') this.ctx.resume(); return; }
    const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return;
    this.ctx = new AC();
    this.master = this.ctx.createGain(); this.master.connect(this.ctx.destination);
    this.mBus = this.ctx.createGain(); this.mBus.connect(this.master);
    this.sBus = this.ctx.createGain(); this.sBus.connect(this.master);
    this.apply();
  }
  apply() { if (!this.ctx) return; this.mBus.gain.value = this.settings.music * .35; this.sBus.gain.value = this.settings.sfx * .6; }
  tone(f, d = .12, type = 'sine', v = .3, bus = 'sfx', when = 0, slide = 0) {
    if (!this.ctx) return; const t = this.ctx.currentTime + when;
    const o = this.ctx.createOscillator(), g = this.ctx.createGain();
    o.type = type; o.frequency.setValueAtTime(f, t); if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(30, f + slide), t + d);
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + .01); g.gain.exponentialRampToValueAtTime(.0001, t + d);
    o.connect(g); g.connect(bus === 'music' ? this.mBus : this.sBus); o.start(t); o.stop(t + d + .05);
  }
  noise(d = .3, v = .2, freq = 800) {
    if (!this.ctx) return; const t = this.ctx.currentTime;
    const b = this.ctx.createBuffer(1, Math.floor(this.ctx.sampleRate * d), this.ctx.sampleRate), ch = b.getChannelData(0);
    for (let i = 0; i < ch.length; i++) ch[i] = Math.random() * 2 - 1;
    const s = this.ctx.createBufferSource(), f = this.ctx.createBiquadFilter(), g = this.ctx.createGain();
    s.buffer = b; f.type = 'bandpass'; f.frequency.value = freq; g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.0001, t + d);
    s.connect(f); f.connect(g); g.connect(this.sBus); s.start(t);
  }
  click() { this.tone(660, .05, 'triangle', .15); }
  ok() { [523, 659, 784].forEach((f, i) => this.tone(f, .16, 'triangle', .22, 'sfx', i * .07)); }
  bad() { this.tone(220, .25, 'sawtooth', .12, 'sfx', 0, -90); }
  alarm() { [0, .18, .36].forEach(w => { this.tone(880, .12, 'square', .1, 'sfx', w); this.tone(660, .12, 'square', .1, 'sfx', w + .09); }); }
  coin() { this.tone(988, .08, 'square', .1); this.tone(1319, .18, 'square', .1, 'sfx', .07); }
  whoosh() { this.noise(.35, .25, 1200); }
  step2() { this.noise(.05, .05, 300); }
  // Müzik: yumuşak akor + pluck melodisi
  setMode(m) { this.mode = m; }
  startMusic() {
    if (this.musicOn || !this.ctx) return; this.musicOn = true;
    const prog = { atolye: [[220, 277, 330], [196, 247, 294], [174, 220, 262], [196, 247, 330]], ucus: [[247, 311, 370], [220, 277, 330], [196, 247, 294], [220, 277, 370]], menu: [[262, 330, 392], [220, 262, 330], [175, 220, 262], [196, 247, 294]] };
    const mel = [0, 2, 4, 2, 5, 4, 2, 1];
    this.timer = setInterval(() => {
      if (!this.ctx || this.ctx.state !== 'running') return;
      const P = prog[this.mode] || prog.atolye, chord = P[Math.floor(this.step / 8) % 4], i = this.step % 8;
      if (i === 0) chord.forEach(f => this.tone(f / 2, 2.6, 'sine', .12, 'music'));
      if (i % 2 === 0) this.tone(chord[0] / 4, .5, 'triangle', .16, 'music');
      if (Math.random() < .7) { const n = chord[mel[i] % 3] * (mel[i] > 2 ? 2 : 1); this.tone(n, .3, 'triangle', .07, 'music'); }
      this.step++;
    }, 330);
  }
  stopMusic() { clearInterval(this.timer); this.musicOn = false; }
}
