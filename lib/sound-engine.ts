let ctx: AudioContext | undefined;
let enabled = false;
let bed: GainNode | undefined;
let ambient = false;
export function ambience(on: boolean) {
  ambient = on;
  if (!ctx) return;
  if (on && !bed) {
    bed = ctx.createGain();
    bed.gain.value = 0;
    bed.connect(ctx.destination);
    for (const hz of [73.42, 110, 146.83, 147.1]) {
      const source = ctx.createOscillator();
      source.frequency.value = hz;
      source.connect(bed);
      source.start();
    }
  }
  bed?.gain.setTargetAtTime(on && enabled ? 0.009 : 0, ctx.currentTime, 0.18);
}
export function audio(on: boolean) {
  enabled = on;
  if (on && window.AudioContext) {
    ctx ??= new AudioContext();
    void ctx.resume();
    play();
  }
  ambience(ambient);
}
export function play(notes = [520, 780]) {
  if (!ctx || !enabled) return;
  const c = ctx;
  notes.forEach((f, i) => {
    const o = c.createOscillator(),
      g = c.createGain(),
      t = c.currentTime + i * 0.075;
    o.frequency.value = f;
    g.gain.setValueAtTime(0.032, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.21);
    o.connect(g).connect(c.destination);
    o.start(t);
    o.stop(t + 0.22);
  });
}
