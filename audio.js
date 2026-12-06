/* Original synthesized score. All parts are generated with Web Audio. */
(() => {
  'use strict';

  const KEY = 'olympus-audio-v1';
  const settings = { enabled: true, volume: 25 };
  try {
    const stored = JSON.parse(localStorage.getItem(KEY));
    if (stored && typeof stored.enabled === 'boolean' && Number.isFinite(stored.volume)) {
      settings.enabled = stored.enabled;
      settings.volume = Math.min(100, Math.max(0, stored.volume));
    }
  } catch {}

  const chords = [
    [38, 50, 53, 57], [34, 46, 50, 53], [31, 43, 46, 50], [33, 45, 49, 52],
    [38, 50, 53, 57], [39, 51, 55, 58], [34, 46, 50, 53], [33, 45, 49, 55]
  ];
  const melody = [
    [62, null, 65, 64], [60, null, 57, null], [58, 62, 65, null], [61, null, 64, 67],
    [69, null, 65, 62], [67, 70, 67, null], [65, null, 62, 58], [61, null, 57, 61]
  ];
  const themes = {
    '제우스': { transpose: -2, bpm: 104, lead: [69, 67, 73, 70] },
    '헤라': { transpose: -1, bpm: 84, lead: [65, 69, 68, 62] },
    '포세이돈': { transpose: -4, bpm: 94, lead: [62, 65, 69, 65] },
    '데메테르': { transpose: 2, bpm: 82, lead: [62, 67, 65, 69] },
    '아테나': { transpose: 0, bpm: 100, lead: [62, 64, 69, 65] },
    '아폴론': { transpose: 3, bpm: 92, lead: [62, 69, 74, 72] },
    '아르테미스': { transpose: 5, bpm: 98, lead: [69, null, 65, 67] },
    '아레스': { transpose: -5, bpm: 112, lead: [62, 63, 57, 62] },
    '아프로디테': { transpose: 1, bpm: 84, lead: [65, 64, 69, 67] },
    '헤파이스토스': { transpose: -6, bpm: 106, lead: [62, 57, 63, 62] },
    '헤르메스': { transpose: 2, bpm: 108, lead: [62, 65, 64, 69] },
    '디오니소스': { transpose: -1, bpm: 96, lead: [62, 63, 66, 65] }
  };

  const voices = new Set();
  let context, master, timer;
  let next = 0;
  let bar = 0;
  let generation = 0;
  let theme = null;
  const hz = midi => 440 * 2 ** ((midi - 69) / 12);

  function save() {
    try { localStorage.setItem(KEY, JSON.stringify(settings)); } catch {}
  }

  function voice(time, duration, level, type, frequency, attack, decay, tailPitch) {
    const oscillator = context.createOscillator();
    const envelope = context.createGain();
    oscillator.type = type;
    oscillator.frequency.setValueAtTime(frequency, time);
    if (tailPitch) {
      oscillator.frequency.exponentialRampToValueAtTime(tailPitch, time + duration * .65);
    }
    const gain = envelope.gain;
    gain.setValueAtTime(0, time);
    gain.linearRampToValueAtTime(level, time + attack);
    gain.linearRampToValueAtTime(level * .48, time + decay);
    gain.linearRampToValueAtTime(0, time + duration);

    oscillator.connect(envelope);
    envelope.connect(master);
    voices.add(oscillator);
    oscillator.onended = () => {
      voices.delete(oscillator);
      oscillator.disconnect();
      envelope.disconnect();
    };
    oscillator.start(time);
    oscillator.stop(time + duration + .01);
  }

  function playBar(time, beat) {
    const transpose = theme?.transpose ?? 0;
    const chord = chords[bar].map(note => note + transpose);
    const [bass, low, middle, high] = chord;

    // Held voices surround a short, low string figure.
    for (const note of [low, middle, high]) {
      voice(time, beat * 3.95, .025, 'triangle', hz(note), .25, beat * 2.85);
      voice(time, beat * 3.95, .010, 'sine', hz(note + 12) * 1.004, .38, beat * 3.1);
    }
    voice(time, beat * 3.9, .065, 'sine', hz(bass - 12), .08, beat * 2.9);
    const rhythm = [bass, bass, low, bass, bass, high, low, bass];
    rhythm.forEach((note, step) => {
      const accent = step % 4 === 0 ? .053 : .028;
      voice(time + step * beat / 2, beat * .42, accent, 'sawtooth', hz(note), .018, beat * .18);
    });

    // Low drum hits and a dry upper strike emphasize the march.
    const hits = bar % 2 ? [0, 1.5, 2, 3.5] : [0, 2, 3];
    hits.forEach(hit => {
      const accent = hit === 0 ? .17 : .105;
      const at = time + beat * hit;
      voice(at, .34, accent, 'sine', 118, .009, .080, 41);
      voice(at, .13, accent * .27, 'triangle', 225, .006, .030, 68);
    });

    const phrase = theme && bar % 2 === 0 ? theme.lead : melody[bar];
    phrase.forEach((note, step) => {
      if (note === null) return;
      const at = time + beat * (step + .09);
      const pitch = hz(note + transpose);
      voice(at, beat * .9, .043, 'triangle', pitch, .085, beat * .53);
      voice(at, beat * .9, .012, 'sine', pitch * 2, .11, beat * .6);
    });
  }

  function schedule() {
    if (!context || context.state !== 'running') return;
    if (next < context.currentTime) next = context.currentTime + .035;
    while (next < context.currentTime + .55) {
      const beat = 60 / (theme?.bpm ?? 90);
      playBar(next, beat);
      next += beat * 4;
      bar = (bar + 1) % chords.length;
    }
  }

  function stop() {
    generation++;
    if (timer !== undefined) clearInterval(timer);
    timer = undefined;
    if (!context) return;
    for (const oscillator of voices) {
      try { oscillator.stop(); } catch {}
    }
    voices.clear();
    context.suspend().catch(() => {});
  }

  async function start() {
    if (!settings.enabled || document.hidden) return;
    const requested = generation;
    try {
      if (!context) {
        const Audio = window.AudioContext || window.webkitAudioContext;
        if (!Audio) return;
        context = new Audio();
        master = context.createGain();
        master.gain.setValueAtTime(settings.volume / 100, context.currentTime);
        master.connect(context.destination);
      }
      await context.resume();
      if (requested !== generation || !settings.enabled || document.hidden) return;
      master.gain.setTargetAtTime(settings.volume / 100, context.currentTime, .05);
      if (timer === undefined) {
        next = context.currentTime + .04;
        schedule();
        timer = setInterval(schedule, 120);
      }
    } catch {}
  }

  window.OlympusAudio = {
    settings,
    start,
    stop,
    setTheme(name) {
      const selected = Object.hasOwn(themes, name) ? themes[name] : null;
      if (selected === theme) return;
      theme = selected;
      bar = 0;
      // Replace queued voices only when music is already active.
      // Otherwise the first user gesture will start the selected theme.
      if (timer !== undefined) {
        stop();
        start();
      }
    },
    setEnabled(enabled) {
      settings.enabled = Boolean(enabled);
      save();
      if (settings.enabled) start();
      else stop();
    },
    setVolume(volume) {
      settings.volume = Math.min(100, Math.max(0, Number(volume) || 0));
      save();
      if (context) master.gain.setTargetAtTime(settings.volume / 100, context.currentTime, .05);
    }
  };
  document.addEventListener('pointerdown', start);
  document.addEventListener('keydown', start);
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) stop();
    else start();
  });
  window.addEventListener('pagehide', stop);
})();
