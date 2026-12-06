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
    choir: [[605, 205, .65], [1080, 270, .28], [1960, 520, .07]],
    strings: [[260, 180, .55], [660, 395, .48], [1510, 700, .16]],
    lyre: [[300, 185, .62], [680, 320, .29], [1240, 420, .09]],
    flute: [[400, 195, .63], [790, 315, .22]]
  };
  const passages = [[0, 2.5], [0, 1.5, 3], [0, 1.5, 2.5, 3.5]];
  // Each boss has its own title, tempo, harmonic roots, voicing, melody, lead and rhythm.
  const bossScores = {
    "헤르메스": ["The Winged Herald",116,43,[0,2,-3,5],[12,19,22],[[12,19,17,21],[14,17,22,19],[12,15,19,24],[14,21,19,17]],"lyre",0.58,0.35,"quick"],
    "데메테르": ["The Withered Harvest",84,40,[0,-3,-5,-2],[12,19,27],[[12,15,19],[17,15,12],[10,12,17],[14,19,15]],"strings",0.83,0.54,"swell"],
    "헤파이스토스": ["Iron of the Undying Forge",103,36,[0,-2,1,-5],[12,18,22],[[12,12,18,15],[14,12,20,15],[13,16,19,13],[12,17,19,14]],"strings",0.36,1.02,"forge"],
    "아르테미스": ["The Silver Hunt",98,45,[0,-2,-5,-4],[12,19,26],[[19,24,22],[21,17,19],[15,22,19],[17,21,24,22]],"flute",0.48,0.53,"hunt"],
    "아폴론": ["The Unblinking Sun",101,41,[0,2,-3,-5],[12,19,28],[[16,19,24,26],[18,21,23],[15,22,24,27],[14,19,23,24]],"flute",0.62,0.61,"solar"],
    "아레스": ["The Red Phalanx",110,35,[0,1,0,-5],[12,18,24],[[12,12,18,15],[13,19,16,13],[12,15,22,18],[14,12,17,21]],"strings",0.4,1.12,"march"],
    "아테나": ["Beneath the Aegis",97,43,[0,-3,2,-5],[12,19,26],[[12,17,19,22],[15,19,24],[14,18,21,26],[17,22,19]],"strings",0.71,0.72,"guard"],
    "포세이돈": ["Beneath the Ninth Wave",91,33,[0,-2,-5,2],[12,19,25],[[12,19,18],[10,15,19],[7,14,17,19],[14,22,20,13]],"strings",0.8,0.93,"swell"],
    "헤라": ["The Peacock Throne",90,40,[0,3,-2,-5],[12,19,27],[[17,20,16],[19,22,17],[15,18,23,20],[19,16,14]],"choir",0.97,0.63,"court"],
    "제우스": ["Judgment of the Thunder Throne",106,34,[0,3,-3,-1],[12,19,27],[[19,24,27,26],[22,26,31,29],[24,27,29,34],[26,29,25,31]],"choir",1.07,1.18,"thunder"],
    "아프로디테": ["Rose Behind the Mirror",86,46,[0,4,-3,-5],[12,19,28],[[19,23,24],[20,24,27],[17,21,25,24],[14,19,22]],"lyre",0.94,0.38,"court"],
    "디오니소스": ["Masque of the Vine",108,38,[0,3,-1,1],[12,18,27],[[12,15,21,18],[15,22,18,25],[14,17,23,19],[13,19,16,24]],"flute",0.64,0.8,"revel"]
  };
  const themes = Object.fromEntries(Object.entries(bossScores).map(([god,
    [title, bpm, root, roots, voicing, melody, lead, choirLevel, drumLevel, rhythm]]) =>
    [god, { title, bpm, root, roots, voicing, melody, lead, choirLevel, drumLevel, rhythm }]));

  // [lead beat offsets, percussion beat offsets, plucked string beat offsets]
  const grooves = {
    quick: [[0, .5, 1.5, 2.75], [0, 2.5, 3.5], [0, .5, 1, 1.5, 2, 2.5, 3, 3.5]],
    swell: [[.4, 1.9, 3, 3.5], [0, 2.25], [0, 1, 2, 3]],
    forge: [[0, .85, 2.25, 3.25], [0, .75, 1.5, 2.5, 3.25], [0, .75, 1.5, 2.5, 3]],
    hunt: [[.35, 1.25, 2.1, 3.15], [.5, 2.75], [0, .75, 1.5, 2.5, 3.25]],
    solar: [[0, 1.15, 2.05, 3.05], [0, 2, 3.1], [0, .5, 1.5, 2, 2.5, 3.5]],
    march: [[0, .75, 1.75, 2.75], [0, .5, 1.5, 2, 2.75, 3.5], [0, .5, 1, 1.5, 2, 2.5, 3, 3.5]],
    guard: [[0, 1.25, 2.35, 3.15], [0, 1.75, 3.15], [0, .5, 1.5, 2, 2.75, 3.5]],
    court: [[.10, 1.45, 2.55, 3.15], [0, 2.85], [0, 1, 2, 2.75, 3.5]],
    thunder: [[0, .80, 1.75, 3.05], [0, 1.5, 2.25, 3, 3.5], [0, .5, 1, 1.5, 2, 2.5, 3, 3.5]],
    revel: [[0, .75, 1.5, 2.8], [0, .75, 1.5, 2.25, 3.3], [0, .5, 1.5, 2.25, 2.75, 3.5]]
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
    const real = new Float32Array(25);
    const imaginary = new Float32Array(25);
    for (let harmonic = 1; harmonic < imaginary.length; harmonic++) {
      const partial = frequency * harmonic;
      const formants = profiles[type].reduce((sum, [centre, width, strength]) =>
        sum + strength * Math.exp(-.5 * ((partial - centre) / width) ** 2), 0);
      const fundamental = type === 'choir' ? .23 : .37;
      const rolloff = 1 / (1 + (partial / 1850) ** 3);
      const strength = ((harmonic === 1 ? fundamental : .012) + formants) * rolloff / harmonic ** .95;
      const phase = harmonic === 1 ? 0 : Math.sin(harmonic * 1.79) * 1.25;
      real[harmonic] = Math.sin(phase) * strength;
      imaginary[harmonic] = Math.cos(phase) * strength;
    }
    const wave = context.createPeriodicWave(real, imaginary);
    waves.set(key, wave);
    return wave;
  }

  function voice(time, duration, level, type, frequency, attack, release, { detune = 0, pan = 0 } = {}) {
    const oscillator = context.createOscillator();
    const envelope = context.createGain();
    if (Object.hasOwn(profiles, type)) oscillator.setPeriodicWave(waveFor(type, frequency));
    else oscillator.type = type;
    oscillator.detune.value = detune;
    oscillator.frequency.setValueAtTime(frequency, time);
    if (duration > .38 && type !== 'lyre' && Object.hasOwn(profiles, type)) {
      const bend = type === 'choir' ? 8 : type === 'strings' ? 6 : 4;
      for (let t = .17, i = 0; t < duration - .06; t += .10, i++) {
        oscillator.detune.linearRampToValueAtTime(detune + (i % 2 ? -bend : bend), time + t);
      }
      oscillator.detune.linearRampToValueAtTime(detune, time + duration);
    }

    const gain = envelope.gain;
    gain.setValueAtTime(0, time);
    const peak = type === 'lyre' || type === 'sine' ? attack : Math.max(attack, Math.min(.18, duration * .37));
    const sustain = Math.max(peak, duration - release);
    gain.linearRampToValueAtTime(level * .52, time + peak * .55);
    gain.linearRampToValueAtTime(level, time + peak);
    gain.linearRampToValueAtTime(level * (type === 'lyre' ? .36 : .68), time + sustain);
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

  // Fixed, inharmonic resonances make a drum strike without electronic pitch sweeps.
  function drum(time, level, pan = 0, accent = false) {
    voice(time, .56, level, 'sine', 49, .035, .47, { pan });
    voice(time + .008, .37, level * .54, 'sine', 71, .018, .30, { pan });
    voice(time + .015, .23, level * .36, 'sine', 113, .013, .18, { pan });
    voice(time + .021, .15, level * .20, 'sine', 181, .009, .12, { pan });
    if (accent) voice(time + .028, .24, level * .16, 'sine', 247, .014, .18, { pan });
  }

  function playBar(time, beat, index) {
    const [bass, tenor, alto, soprano] = harmonies[index];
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
      const accents = i % 3 === 0 ? .041 : .024;
      voice(time + i * subdivision * beat, beat * subdivision * 1.34, accents, 'strings',
        hz(figure[i]), .073, .14, { detune: i % 2 ? 4 : -4, pan: i % 2 ? .30 : -.24 });
    }

    for (const at of passages[energy]) {
      const accent = at === 0 ? .18 : .104;
      const hit = time + at * beat;
      drum(hit, accent, at ? .15 : 0, energy === 2);
    }

    for (const [at, note, beats] of mainMotif[index]) {
      const when = time + at * beat;
      const duration = beats * beat;
      const pitch = note;
      voice(when, duration, [.067, .093, .117][energy], 'strings', hz(pitch),
        .075, .18, { pan: -.12 });
      if (energy) voice(when + .03, duration - .03, energy === 2 ? .064 : .036, 'choir',
        hz(pitch - 12), .10, .16, { detune: 5, pan: .32 });
    }
  }

  function playBossBar(time, beat, index, score) {
    const measure = index % score.roots.length;
    const bass = score.root + score.roots[measure];
    const chord = score.voicing.map(note => bass + note);
    const [entrances, drumHits, strings] = grooves[score.rhythm];
    const intensity = index >= 4 ? 1.19 : 1;
    voice(time, beat * 3.94, .086, 'strings', hz(bass), .16, .39, { pan: -.14 });
    voice(time, beat * 3.95, .094, 'sine', hz(bass - 12), .10, .38);
    chord.forEach((note, i) => {
      const pan = (i - 1) * .34;
      voice(time, beat * 3.90, .065 * score.choirLevel * intensity, 'choir', hz(note), .29, .41, { detune: -5, pan });
      if (score.choirLevel >= .7) voice(time + .055, beat * 3.83, .025 * intensity, 'choir',
        hz(note + 12), .30, .39, { detune: 6, pan: -pan });
    });
    const stringFigure = [bass, ...chord, chord[0] + 12, chord[1]];
    strings.forEach((at, i) => {
      const timbre = score.lead === 'lyre' ? 'lyre' : 'strings';
      voice(time + beat * at, beat * (timbre === 'lyre' ? .56 : .78), i % 3 === 0 ? .054 : .033, timbre,
        hz(stringFigure[i % stringFigure.length]), .032, .12, { pan: i % 2 ? .32 : -.28 });
    });
    drumHits.forEach((at, i) => {
      const hit = time + at * beat;
      const level = (i === 0 ? .195 : .114) * score.drumLevel * intensity;
      drum(hit, level, i % 2 ? .17 : -.17, score.rhythm === 'forge' || score.rhythm === 'thunder');
    });
    score.melody[measure].forEach((interval, i, phrase) => {
      const beatAt = entrances[i];
      const span = (entrances[i + 1] ?? 4.06) - beatAt;
      const length = Math.min(1.30, span * .92) * beat;
      const when = time + beatAt * beat;
      const pitch = score.root + interval;
      const attack = score.lead === 'lyre' ? .018 : .074;
      voice(when, length, .118 * intensity, score.lead, hz(pitch), attack, Math.min(.17, length * .37), { pan: -.10 });
      if ((score.lead === 'strings' || score.rhythm === 'thunder') && (i === 0 || i === phrase.length - 1)) {
        const harmony = score.lead === 'choir' ? 'strings' : 'choir';
        voice(when + .025, length - .025, .047, harmony, hz(pitch - 12), .075, .10, { detune: 5, pan: .32 });
      }
    });
  }

  function schedule() {
    if (!context || context.state !== 'running') return;
    if (next < context.currentTime) next = context.currentTime + .035;
    while (next < context.currentTime + .55) {
      const beat = 60 / (theme?.bpm ?? 94);
      if (theme) playBossBar(next, beat, bar, theme);
      else playBar(next, beat, bar);
      next += beat * 4;
      bar = (bar + 1) % (theme ? theme.roots.length * 2 : harmonies.length);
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
          const frames = Math.ceil(context.sampleRate * 2.15);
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
          wet.gain.value = .29;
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
    get trackName() { return theme?.title ?? 'The Oath of Olympus'; },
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
