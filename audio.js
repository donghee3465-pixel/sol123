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

  // Original twelve-bar score. Each harmony gives bass, tenor, alto and soprano.
  const harmonies = [
    [36, 48, 55, 63], [32, 48, 55, 60], [41, 48, 56, 62], [38, 50, 55, 59],
    [36, 51, 55, 62], [33, 48, 53, 60], [39, 51, 58, 62], [31, 47, 53, 60],
    [36, 48, 55, 63], [32, 51, 60, 67], [41, 53, 59, 65], [31, 50, 55, 62]
  ];
  // [beat offset, MIDI pitch, length in beats]
  const mainMotif = [
    [[2, 55, 1.6]],
    [[0, 60, 1.25], [1.5, 63, .65], [2.5, 62, 1.1]],
    [[0, 56, 1.65], [2, 60, .75], [3, 67, .75]],
    [[0, 65, 1.5], [2, 62, .8], [3, 59, .8]],
    [[0, 67, 1.45], [1.5, 70, .8], [2.5, 72, 1.25]],
    [[0, 68, 1.4], [2, 65, .8], [3, 60, .8]],
    [[0, 63, 1.4], [1.5, 67, .7], [2.5, 70, 1.2]],
    [[0, 71, 1.3], [1.5, 65, .8], [2.5, 62, 1.25]],
    [[0, 72, 1.75], [2, 75, .7], [3, 74, .75]],
    [[0, 72, 1.45], [2, 67, .7], [3, 68, .75]],
    [[0, 65, 1.3], [1.5, 71, .75], [2.5, 70, 1.05]],
    [[0, 67, 1.75], [2, 62, 1.75]]
  ];
  const profiles = {
    choir: [[710, 235, .74], [1200, 340, .33], [2480, 600, .14]],
    horn: [[360, 200, .42], [780, 360, .61], [1500, 560, .28]],
    strings: [[300, 185, .24], [970, 525, .62], [2280, 670, .25]]
  };
  const passages = [[0, 2.5], [0, 1.5, 3], [0, 1.5, 2.5, 3.5]];
  const themes = {
    '제우스': { transpose: -2, bpm: 106, offset: 8 },
    '헤라': { transpose: 1, bpm: 91, offset: 4 },
    '포세이돈': { transpose: -4, bpm: 98, offset: 5 },
    '데메테르': { transpose: 2, bpm: 89, offset: 2 },
    '아테나': { transpose: 0, bpm: 102, offset: 6 },
    '아폴론': { transpose: 3, bpm: 96, offset: 1 },
    '아르테미스': { transpose: 5, bpm: 99, offset: 3 },
    '아레스': { transpose: -5, bpm: 110, offset: 9 },
    '아프로디테': { transpose: 1, bpm: 88, offset: 2 },
    '헤파이스토스': { transpose: -6, bpm: 104, offset: 10 },
    '헤르메스': { transpose: 2, bpm: 108, offset: 7 },
    '디오니소스': { transpose: -1, bpm: 97, offset: 11 }
  };

  const voices = new Set();
  const waves = new Map();
  let context, master, bus, timer;
  let next = 0;
  let bar = 0;
  let generation = 0;
  let theme = null;
  const hz = midi => 440 * 2 ** ((midi - 69) / 12);

  function save() {
    try { localStorage.setItem(KEY, JSON.stringify(settings)); } catch {}
  }

  function waveFor(type, frequency) {
    const key = type + ':' + frequency;
    if (waves.has(key)) return waves.get(key);
    const real = new Float32Array(33);
    const imaginary = new Float32Array(33);
    for (let harmonic = 1; harmonic < imaginary.length; harmonic++) {
      const partial = frequency * harmonic;
      const formants = profiles[type].reduce((sum, [centre, width, strength]) =>
        sum + strength * Math.exp(-.5 * ((partial - centre) / width) ** 2), 0);
      const fundamental = type === 'choir' ? .12 : .2;
      imaginary[harmonic] = ((harmonic === 1 ? fundamental : .025) + formants) / harmonic ** .8;
    }
    const wave = context.createPeriodicWave(real, imaginary);
    waves.set(key, wave);
    return wave;
  }

  function voice(time, duration, level, type, frequency, attack, release, { detune = 0, pan = 0, fall = 0 } = {}) {
    const oscillator = context.createOscillator();
    const envelope = context.createGain();
    if (Object.hasOwn(profiles, type)) oscillator.setPeriodicWave(waveFor(type, frequency));
    else oscillator.type = type;
    oscillator.detune.value = detune;
    oscillator.frequency.setValueAtTime(frequency, time);
    if (fall) oscillator.frequency.exponentialRampToValueAtTime(fall, time + duration * .6);

    const gain = envelope.gain;
    gain.setValueAtTime(0, time);
    gain.linearRampToValueAtTime(level, time + attack);
    gain.linearRampToValueAtTime(level * .72, time + duration - release);
    gain.linearRampToValueAtTime(0, time + duration);

    oscillator.connect(envelope);
    const panner = context.createStereoPanner?.();
    if (panner) {
      panner.pan.value = pan;
      envelope.connect(panner);
      panner.connect(bus);
    } else envelope.connect(bus);
    voices.add(oscillator);
    oscillator.onended = () => {
      voices.delete(oscillator);
      oscillator.disconnect();
      envelope.disconnect();
      panner?.disconnect();
    };
    oscillator.start(time);
    oscillator.stop(time + duration + .015);
  }

  function playBar(time, beat, index) {
    const transpose = theme?.transpose ?? 0;
    const [bass, tenor, alto, soprano] = harmonies[index].map(note => note + transpose);
    const energy = index < 2 ? 0 : index < 7 ? 1 : 2;
    const long = beat * 3.95;

    voice(time, long, .10, 'strings', hz(bass), .17, .40, { pan: -.18 });
    voice(time, long, .064, 'sine', hz(bass - 12), .10, .35);
    for (const [part, note] of [tenor, alto, soprano].entries()) {
      const pan = (part - 1) * .38;
      const weight = [.033, .052, .069][energy];
      voice(time, long, weight, 'choir', hz(note), .31, .43, { detune: -5, pan });
      voice(time + .06, long - .06, weight * .48, 'choir', hz(note + 12), .39, .42, { detune: 6, pan: -pan });
    }

    const figure = [bass, tenor, alto, tenor, bass + 12, tenor, soprano, alto];
    const subdivision = energy ? .5 : 1;
    const count = energy ? figure.length : 4;
    for (let i = 0; i < count; i++) {
      const accents = i % 3 === 0 ? .054 : .029;
      voice(time + i * subdivision * beat, beat * subdivision * .93, accents, 'strings',
        hz(figure[i]), .026, .09, { detune: i % 2 ? 3 : -3, pan: i % 2 ? .30 : -.24 });
    }

    for (const at of passages[energy]) {
      const accent = at === 0 ? .18 : .104;
      const hit = time + at * beat;
      voice(hit, .42, accent, 'sine', 125, .007, .31, { fall: 44 });
      voice(hit, .22, accent * .38, 'triangle', 235, .008, .13, { fall: 87, pan: at ? .25 : 0 });
      if (energy === 2) voice(hit + .022, .17, .037, 'triangle', 415, .006, .12, { fall: 127, pan: -.32 });
    }

    for (const [at, note, beats] of mainMotif[index]) {
      const when = time + at * beat;
      const duration = beats * beat;
      const pitch = note + transpose;
      voice(when, duration, [.059, .084, .106][energy], 'horn', hz(pitch),
        .075, .18, { pan: -.12 });
      if (energy) voice(when + .03, duration - .03, energy === 2 ? .067 : .039, 'horn',
        hz(pitch - 12), .10, .16, { detune: 5, pan: .32 });
    }
  }

  function schedule() {
    if (!context || context.state !== 'running') return;
    if (next < context.currentTime) next = context.currentTime + .035;
    while (next < context.currentTime + .55) {
      const beat = 60 / (theme?.bpm ?? 94);
      playBar(next, beat, bar);
      next += beat * 4;
      bar = (bar + 1) % harmonies.length;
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
        bus = context.createGain();
        bus.connect(master);
        if (typeof context.createConvolver === 'function') {
          const frames = Math.ceil(context.sampleRate * 1.8);
          const impulse = context.createBuffer(2, frames, context.sampleRate);
          let seed = 7201;
          for (let channel = 0; channel < impulse.numberOfChannels; channel++) {
            const samples = impulse.getChannelData(channel);
            let smoothed = 0;
            for (let i = Math.floor(.025 * context.sampleRate); i < frames; i++) {
              seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
              smoothed = .70 * smoothed + .30 * (seed / 2147483648 - 1);
              samples[i] = smoothed * (1 - i / frames) ** 3;
            }
          }
          const room = context.createConvolver();
          const wet = context.createGain();
          room.buffer = impulse;
          wet.gain.value = .24;
          bus.connect(room);
          room.connect(wet);
          wet.connect(master);
        }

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
      bar = selected?.offset ?? 0;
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
