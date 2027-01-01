// Four calm tunes for the television. Notes are piano keys (60 is middle C);
// each bar has a bass note, a chord, and a melody in even steps (0: a rest).
var TUNES = [
  { // Film night: a slow waltz on a music box, curtains closed.
    beat: 60 / 88, beats: 3, steps: 6, lead: "box", pad: "strings", gain: 1.0,
    bars: [
      [41, [57, 60, 64], [72, 0, 76, 0, 79, 0]], [38, [57, 60, 65], [74, 0, 0, 0, 72, 0]], [43, [58, 62, 65], [70, 0, 74, 0, 77, 0]], [36, [58, 60, 64], [76, 0, 0, 0, 0, 0]],
      [45, [57, 60, 64], [72, 0, 69, 0, 72, 0]], [38, [57, 60, 65], [77, 0, 0, 0, 76, 0]], [43, [58, 62, 65], [74, 0, 72, 0, 70, 0]], [36, [58, 60, 64], [67, 0, 0, 0, 0, 0]],
      [46, [58, 62, 65], [77, 0, 0, 0, 74, 0]], [45, [57, 60, 64], [76, 0, 0, 0, 72, 0]], [43, [58, 62, 65], [74, 0, 70, 0, 67, 0]], [36, [58, 60, 64], [72, 0, 0, 0, 0, 0]],
      [38, [57, 62, 65], [69, 0, 74, 0, 77, 0]], [43, [59, 62, 65], [79, 0, 77, 0, 74, 0]], [36, [58, 60, 64], [72, 0, 70, 0, 67, 0]], [41, [57, 60, 65], [69, 0, 0, 0, 0, 0]],
    ],
  },
  { // The Star Road: slow lights going by, far above the earth.
    beat: 60 / 76, beats: 4, steps: 8, lead: "star", pad: "space", gain: 1.0,
    bars: [
      [45, [57, 64, 71], [69, 76, 83, 76, 81, 76, 71, 76]], [41, [57, 64, 67], [69, 72, 79, 76, 72, 76, 69, 0]], [48, [55, 64, 71], [67, 74, 79, 76, 83, 79, 74, 71]], [43, [59, 62, 69], [71, 74, 81, 0, 79, 74, 0, 0]],
      [45, [57, 64, 71], [76, 81, 84, 83, 0, 76, 71, 0]], [41, [57, 60, 67], [79, 76, 72, 69, 0, 72, 76, 0]], [38, [57, 60, 64], [74, 77, 81, 0, 76, 72, 69, 0]], [40, [55, 59, 64], [71, 0, 74, 0, 76, 0, 0, 0]],
      [41, [57, 64, 67], [84, 0, 0, 79, 0, 76, 0, 0]], [43, [59, 62, 69], [83, 0, 0, 79, 0, 74, 0, 0]], [40, [55, 62, 67], [79, 0, 76, 0, 71, 0, 74, 0]], [45, [57, 64, 67], [76, 0, 0, 0, 69, 72, 76, 0]],
      [41, [57, 60, 64], [81, 0, 0, 76, 0, 72, 0, 0]], [43, [59, 62, 67], [79, 0, 74, 0, 83, 0, 79, 0]], [48, [55, 64, 71], [76, 0, 0, 0, 79, 0, 0, 0]], [48, [55, 62, 67], [74, 0, 0, 0, 0, 0, 0, 0]],
    ],
  },
  { // The old PC: a small computer humming to itself.
    beat: 60 / 92, beats: 4, steps: 8, lead: "chip", pad: "hum", gain: 1.4,
    bars: [
      [48, [60, 64, 67], [76, 0, 79, 0, 81, 79, 76, 0]], [45, [57, 60, 64], [72, 0, 76, 0, 74, 0, 72, 0]], [41, [57, 60, 65], [69, 0, 72, 0, 77, 76, 72, 0]], [43, [55, 59, 62], [74, 0, 0, 71, 67, 0, 0, 0]],
      [48, [60, 64, 67], [76, 0, 79, 0, 84, 81, 79, 0]], [45, [57, 60, 64], [81, 0, 76, 0, 72, 0, 74, 0]], [41, [57, 60, 65], [77, 0, 76, 74, 72, 0, 69, 0]], [43, [55, 60, 62], [72, 0, 0, 0, 0, 0, 0, 0]],
      [41, [57, 60, 65], [81, 0, 0, 79, 77, 0, 72, 0]], [43, [55, 59, 62], [79, 0, 0, 77, 74, 0, 71, 0]], [40, [55, 59, 64], [76, 0, 79, 0, 71, 0, 74, 0]], [45, [57, 60, 64], [72, 0, 0, 0, 0, 76, 79, 0]],
      [41, [57, 60, 65], [81, 0, 0, 84, 81, 0, 77, 0]], [43, [55, 59, 62], [79, 0, 74, 0, 71, 0, 74, 0]], [48, [55, 60, 64], [72, 0, 0, 0, 67, 0, 0, 0]], [48, [55, 60, 64], [0, 0, 0, 0, 0, 0, 0, 0]],
    ],
  },
  { // Echo City: a vibraphone at an open window, evening traffic below.
    beat: 60 / 72, beats: 4, steps: 8, swing: 0.16, lead: "vibes", pad: "keys", walk: true, gain: 1.15,
    bars: [
      [38, [60, 65, 69, 76], [0, 69, 72, 0, 76, 0, 74, 0]], [43, [59, 65, 69, 76], [0, 0, 71, 74, 0, 72, 69, 0]], [36, [59, 64, 67, 74], [71, 0, 0, 67, 0, 64, 0, 0]], [45, [55, 60, 64, 71], [0, 0, 72, 0, 76, 0, 0, 0]],
      [38, [60, 65, 69, 76], [74, 0, 76, 72, 0, 69, 0, 0]], [43, [59, 65, 69, 76], [0, 74, 0, 71, 69, 0, 65, 0]], [36, [59, 64, 67, 74], [67, 0, 0, 0, 64, 0, 67, 0]], [36, [59, 64, 67, 74], [0, 0, 0, 0, 0, 0, 0, 0]],
      [41, [57, 64, 67, 72], [0, 79, 0, 76, 72, 0, 0, 0]], [40, [55, 62, 67, 71], [0, 74, 0, 71, 67, 0, 0, 0]], [38, [57, 60, 65, 72], [0, 72, 74, 0, 77, 0, 74, 0]], [36, [55, 59, 64, 71], [71, 0, 0, 0, 0, 67, 0, 0]],
      [41, [57, 64, 67, 72], [0, 0, 76, 79, 0, 76, 72, 0]], [40, [55, 62, 67, 71], [74, 0, 0, 71, 0, 0, 67, 0]], [38, [57, 60, 65, 72], [69, 0, 72, 0, 77, 0, 76, 0]], [43, [57, 59, 65, 76], [74, 0, 0, 0, 0, 0, 0, 0]],
    ],
  },
];
const hz = (n) => 440 * 2 ** ((n - 69) / 12);
// [wave, times the pitch, loudness], how quickly it comes, and how long it rings.
const VOICES = {
  box: { parts: [["sine", 1, 1], ["sine", 3.01, 0.16], ["sine", 6.1, 0.04]], in: 0.004, ring: 1.9, loud: 0.17 },
  star: { parts: [["sine", 1, 1], ["triangle", 2, 0.12], ["sine", 1.004, 0.5]], in: 0.03, ring: 1.6, loud: 0.095 },
  chip: { parts: [["triangle", 1, 1], ["square", 1, 0.14]], in: 0.008, ring: 0.62, loud: 0.13 },
  vibes: { parts: [["sine", 1, 1], ["sine", 4, 0.14]], in: 0.006, ring: 2.1, loud: 0.15, shake: 4.6 },
  bass: { parts: [["sine", 1, 1], ["triangle", 1, 0.25]], in: 0.02, ring: 1.5, loud: 0.17 },
};
const PADS = {
  strings: { parts: [["triangle", 1, 0.8], ["triangle", 1.006, 0.6]], in: 0.5, loud: 0.03 },
  space: { parts: [["sawtooth", 1, 0.22], ["sine", 1.005, 1], ["sine", 0.5, 0.5]], in: 1.2, loud: 0.036 },
  hum: { parts: [["triangle", 1, 0.8]], in: 0.25, loud: 0.026 },
  keys: { parts: [["sine", 1, 1], ["sine", 2, 0.22]], in: 0.03, loud: 0.05, ring: 2.6 },
};

/** Soft room: one for each place the music plays into. */
function hall(ac, to) {
  const into = ac.createGain(), dry = ac.createGain(), wet = ac.createGain(), room = ac.createConvolver(), low = ac.createBiquadFilter();
  const n = Math.floor(ac.sampleRate * 2.4), b = ac.createBuffer(2, n, ac.sampleRate);
  for (let c = 0; c < 2; c++) { const d = b.getChannelData(c); for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / n) ** 3.2; }
  room.buffer = b; low.type = "lowpass"; low.frequency.value = 3800; dry.gain.value = 0.8; wet.gain.value = 0.32;
  into.connect(low); low.connect(dry).connect(to); low.connect(room).connect(wet).connect(to);
  return into;
}
function sing(ac, to, v, key, at, long, loud = 1, side = 0) {
  const g = ac.createGain(), top = v.loud * loud, end = at + long;
  g.gain.setValueAtTime(0, at);
  g.gain.linearRampToValueAtTime(top, at + v.in);
  if (v.ring) g.gain.exponentialRampToValueAtTime(top * 0.001, at + v.in + long);
  else { g.gain.setValueAtTime(top, Math.max(at + v.in, end - 0.9)); g.gain.linearRampToValueAtTime(0, end); }
  if (v.shake) { const w = ac.createOscillator(), d = ac.createGain(); w.frequency.value = v.shake; d.gain.value = top * 0.22; w.connect(d).connect(g.gain); w.start(at + 0.15); w.stop(end); }
  for (const [type, times, part] of v.parts) {
    const o = ac.createOscillator(), p = ac.createGain();
    o.type = type; o.frequency.value = hz(key) * times; p.gain.value = part;
    o.connect(p).connect(g); o.start(at); o.stop(end + v.in + 0.05);
  }
  if (side) { const p = ac.createStereoPanner(); p.pan.value = side; g.connect(p).connect(to); } else g.connect(to);
}
const barLength = (t) => t.beat * t.beats;
/** How much later or softer than written: nobody plays like a clock. */
const about = (n) => (Math.random() - 0.5) * 2 * n;
function playBar(ac, to, t, i, at) {
  const again = Math.floor(i / t.bars.length), half = Math.floor((i % t.bars.length) / 8);
  const [low, chord, line] = t.bars[i % t.bars.length], long = barLength(t), step = long / t.steps, pad = PADS[t.pad];
  sing(ac, to, VOICES.bass, low, at, 1.5 + long * 0.3, 0.9);
  if (t.walk) sing(ac, to, VOICES.bass, low + 7, at + t.beat * 2, 1.4, 0.5);
  // The waltz answers on two and three; the others hold their chord.
  if (t.beats === 3) for (const b of [1, 2]) for (const k of chord) sing(ac, to, VOICES.box, k, at + b * t.beat + 0.01 + Math.random() * 0.02, 0.9, 0.15 + Math.random() * 0.04, -0.35);
  chord.forEach((k, n) => sing(ac, to, pad, k, at + (pad.ring ? n * 0.028 : 0), pad.ring || long + 0.9, 1, (n / (chord.length - 1) - 0.5) * 0.9));
  line.forEach((k, s) => {
    if (!k) return;
    const v = VOICES[t.lead], when = at + s * step + (s % 2 ? (t.swing || 0) * step * 2 : 0) + 0.012 + about(0.011);
    // The line swells towards the middle of its four bars, and sinks again.
    const arch = 0.8 + 0.22 * Math.sin((((i % 4) + s / t.steps) / 4) * Math.PI), loud = arch * (s % 4 === 0 ? 1 : 0.8) * (1 + about(0.09));
    sing(ac, to, v, k, when, v.ring, loud, about(0.12) + 0.12);
    // Second time round, and in the second part, a far answer an octave up.
    if ((half || again) && s % 4 === 0 && (i + s) % 3 !== 1) sing(ac, to, v, k + 12, when + step * 1.5, v.ring, loud * 0.2, -0.55);
  });
}
/** Plays one tune at a time; going to another, or to null, is a soft change. */
function jukebox(ac, to) {
  let now = null, timer = 0;
  return (i, loud = 1) => {
    if (now?.i === i) return;
    if (now) { const { out } = now, t = ac.currentTime; clearInterval(timer); out.gain.cancelScheduledValues(t); out.gain.setTargetAtTime(0, t, 0.22); setTimeout(() => out.disconnect(), 1800); now = null; }
    if (i === null) return;
    const t = TUNES[i], out = ac.createGain(), into = hall(ac, out);
    out.gain.setValueAtTime(0, ac.currentTime); out.gain.linearRampToValueAtTime(t.gain * loud * 0.85, ac.currentTime + 1.2); out.connect(to);
    let bar = 0, next = ac.currentTime + 0.25;
    const fill = () => { if (next < ac.currentTime) next = ac.currentTime + 0.1; while (next < ac.currentTime + 1.6) { playBar(ac, into, t, bar++, next); next += barLength(t); } };
    fill(); timer = setInterval(fill, 250); now = { i, out };
  };
}
