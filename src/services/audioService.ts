import { useKnowledgeStore } from '../store/useKnowledgeStore';

export const TRACKS = [
  { path: '/audio/pulse.mp3', name: 'Pulse', artist: 'Christoffer Moe Ditlevsen', cover: '/images/pulse_cover.jpeg' },
  { path: '/audio/place_in_the_clouds.mp3', name: 'A Place in the Clouds', artist: 'Wild Wonder', cover: '/images/clouds_cover.jpeg' }
];

// ── Helpers ───────────────────────────────────────────────────────────────────

function getCtx(): AudioContext {
  const w = window as any;
  if (!w.__kgAudioCtx || w.__kgAudioCtx.state === 'closed') {
    w.__kgAudioCtx = new (window.AudioContext || w.webkitAudioContext)();
  }
  // NOTE: Do NOT call resume() here without awaiting — it causes race conditions.
  // Use resumeContext() (async) for all audio synthesis calls.
  return w.__kgAudioCtx;
}

function buildIR(ctx: AudioContext, duration: number, decay: number): AudioBuffer {
  const sr  = ctx.sampleRate;
  const len = Math.floor(sr * duration);
  const buf = ctx.createBuffer(2, len, sr);
  for (let ch = 0; ch < 2; ch++) {
    const d = buf.getChannelData(ch);
    for (let i = 0; i < len; i++) {
      d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, decay);
    }
  }
  return buf;
}

// ── AudioService ──────────────────────────────────────────────────────────────

class AudioService {
  // Ambient pad voices
  private oscs: OscillatorNode[] = [];
  private masterGain: GainNode | null = null;
  private chordTimer: ReturnType<typeof setInterval> | null = null;
  private twinkleTimer: ReturnType<typeof setTimeout> | null = null;
  private running = false;

  // Background Music
  private bgMusic: HTMLAudioElement | null = null;
  private currentTrackPath = '';
  private isMusicActive = false;

  private async resumeContext(): Promise<AudioContext> {
    const ctx = getCtx();
    if (ctx.state === 'suspended') {
      await ctx.resume();
    }
    return ctx;
  }

  // ── Public: start ambient hum ─────────────────────────────────────────────
  public async startAmbientHum() {
    if (this.running) return;
    this.running = true;

    try {
      const ctx = await this.resumeContext();
      const vol = useKnowledgeStore.getState().soundVolume;
      const now = ctx.currentTime;

      // ── Convolution reverb ──
      const reverb = ctx.createConvolver();
      reverb.buffer = buildIR(ctx, 6, 3);

      // ── Echo delay ──
      const delay    = ctx.createDelay(4);
      const feedback = ctx.createGain();
      delay.delayTime.setValueAtTime(2.2, now);
      feedback.gain.setValueAtTime(0.32, now);
      delay.connect(feedback);
      feedback.connect(delay);

      // ── Low-pass filter with slow LFO sweep ──
      const filter = ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(220, now);
      filter.Q.setValueAtTime(1.2, now);

      const fLfo    = ctx.createOscillator();
      const fLfoGn  = ctx.createGain();
      fLfo.type = 'sine';
      fLfo.frequency.setValueAtTime(0.018, now);
      fLfoGn.gain.setValueAtTime(90, now);
      fLfo.connect(fLfoGn);
      fLfoGn.connect(filter.frequency);
      fLfo.start();

      // ── Master output with slow fade-in ──
      this.masterGain = ctx.createGain();
      this.masterGain.gain.setValueAtTime(0, now);
      const targetVal = (this.isMusicActive ? 0.08 : 0.55) * vol;
      this.masterGain.gain.linearRampToValueAtTime(targetVal, now + 5.0);

      // Mix routing: filter → dry + reverb + delay
      const dry = ctx.createGain(); dry.gain.setValueAtTime(0.42, now);
      const wet = ctx.createGain(); wet.gain.setValueAtTime(0.58, now);

      filter.connect(dry);
      filter.connect(reverb);
      reverb.connect(wet);
      filter.connect(delay);
      delay.connect(wet);
      dry.connect(this.masterGain);
      wet.connect(this.masterGain);
      this.masterGain.connect(ctx.destination);

      // ── 6-voice chord pad ──
      // Am7 chord: A2=110, C3=130.81, E3=164.81, G3=196, B2=123.47, D3=146.83
      const startChord = { sub: 55, p1: 110, p2: 130.81, p3: 164.81, p4: 196, wind: 220 };

      const makeOsc = (type: OscillatorType, freq: number, gainAmt: number) => {
        const o = ctx.createOscillator();
        const g = ctx.createGain();
        o.type = type;
        o.frequency.setValueAtTime(freq, now);
        g.gain.setValueAtTime(gainAmt, now);
        o.connect(g);
        g.connect(filter);
        o.start();
        this.oscs.push(o);
        return o;
      };

      // Sub bass (sine, quieter)
      makeOsc('sine',     startChord.sub,  0.50);
      // Two detuned triangle pads (octave above sub)
      const pad1 = makeOsc('triangle', startChord.p1,  0.32);
      const pad2 = makeOsc('triangle', startChord.p1,  0.32);
      // Major-third harmonic
      const pad3 = makeOsc('sine',     startChord.p2,  0.18);
      // Perfect-fifth
      const pad4 = makeOsc('sine',     startChord.p3,  0.20);
      // Minor-seventh colour tone
      const pad5 = makeOsc('sine',     startChord.p4,  0.12);
      // Cosmic wind (high sine, very soft)
      const wind = makeOsc('sine',     startChord.wind, 0.05);

      // Detune the two pads slightly for chorus
      pad1.detune.setValueAtTime(-8, now);
      pad2.detune.setValueAtTime(+8, now);

      // Wind LFO: slow 35s sweep ±35 Hz
      const wLfo   = ctx.createOscillator();
      const wLfoGn = ctx.createGain();
      wLfo.type = 'sine';
      wLfo.frequency.setValueAtTime(0.028, now);
      wLfoGn.gain.setValueAtTime(35, now);
      wLfo.connect(wLfoGn);
      wLfoGn.connect(wind.frequency);
      wLfo.start();

      // ── Chord progressions: Am7 → Fmaj7 → Cmaj7 → Em7 ──
      const chords = [
        { sub: 55.00,  p1: 110.00, p2: 130.81, p3: 164.81, p4: 196.00, wind: 220.00 }, // Am7
        { sub: 43.65,  p1: 87.31,  p2: 110.00, p3: 130.81, p4: 174.61, wind: 174.61 }, // Fmaj7
        { sub: 65.41,  p1: 130.81, p2: 164.81, p3: 196.00, p4: 246.94, wind: 261.63 }, // Cmaj7
        { sub: 41.20,  p1: 82.41,  p2: 103.83, p3: 123.47, p4: 164.81, wind: 164.81 }, // Em7
      ];
      let ci = 0;

      const glide = (osc: OscillatorNode, freq: number, t: number) => {
        osc.frequency.setTargetAtTime(freq, t, 6);
      };

      this.chordTimer = setInterval(() => {
        if (!this.running) return;
        ci = (ci + 1) % chords.length;
        const c = chords[ci];
        const t = ctx.currentTime;
        // oscs order: sub, pad1, pad2, pad3, pad4, pad5, wind
        glide(this.oscs[0], c.sub,  t);
        glide(pad1,          c.p1,  t);
        glide(pad2,          c.p1,  t);
        glide(pad3,          c.p2,  t);
        glide(pad4,          c.p3,  t);
        glide(pad5,          c.p4,  t);
        glide(wind,          c.wind, t);
      }, 16000);

      // ── Pentatonic star-twinkle chimes ──
      const pentatonic = [523.25, 659.26, 783.99, 880.00, 1046.5, 1174.66];
      const scheduleTwinkle = () => {
        if (!this.running) return;
        const t = ctx.currentTime;
        const v = useKnowledgeStore.getState().soundVolume;
        const f = pentatonic[Math.floor(Math.random() * pentatonic.length)];

        const o  = ctx.createOscillator();
        const g  = ctx.createGain();
        const rv = ctx.createConvolver();
        try { rv.buffer = buildIR(ctx, 2.5, 2.2); } catch {}

        o.type = 'sine';
        o.frequency.setValueAtTime(f, t);
        g.gain.setValueAtTime(0, t);
        g.gain.linearRampToValueAtTime(v * (0.06 + Math.random() * 0.05), t + 0.012);
        g.gain.exponentialRampToValueAtTime(0.0001, t + 2.5);

        o.connect(g);
        g.connect(rv);
        rv.connect(ctx.destination);
        g.connect(ctx.destination);
        o.start(t);
        o.stop(t + 2.6);

        const delay = 5000 + Math.random() * 8000;
        this.twinkleTimer = setTimeout(scheduleTwinkle, delay);
      };
      this.twinkleTimer = setTimeout(scheduleTwinkle, 3000);

      console.log('[Audio] Ambient pad started ✓');
    } catch (err) {
      console.warn('[Audio] Failed to start ambient:', err);
      this.running = false;
    }
  }

  // ── Public: stop ──────────────────────────────────────────────────────────
  public stopAmbientHum() {
    this.running = false;

    if (this.chordTimer) { clearInterval(this.chordTimer); this.chordTimer = null; }
    if (this.twinkleTimer) { clearTimeout(this.twinkleTimer); this.twinkleTimer = null; }

    if (this.masterGain) {
      try {
        const ctx = getCtx();
        const now = ctx.currentTime;
        this.masterGain.gain.cancelScheduledValues(now);
        this.masterGain.gain.setValueAtTime(this.masterGain.gain.value, now);
        this.masterGain.gain.linearRampToValueAtTime(0, now + 1.2);
      } catch {}

      const mg = this.masterGain;
      setTimeout(() => {
        this.oscs.forEach(o => { try { o.stop(); o.disconnect(); } catch {} });
        this.oscs = [];
        try { mg.disconnect(); } catch {}
      }, 1300);
      this.masterGain = null;
    } else {
      this.oscs.forEach(o => { try { o.stop(); o.disconnect(); } catch {} });
      this.oscs = [];
    }
  }

  // ── Public: updateVolume ──────────────────────────────────────────────────
  public updateVolume(vol: number) {
    if (!this.masterGain) return;
    try {
      const ctx = getCtx();
      const now = ctx.currentTime;
      this.masterGain.gain.cancelScheduledValues(now);
      this.masterGain.gain.setValueAtTime(this.masterGain.gain.value, now);
      const targetVal = (this.isMusicActive ? 0.08 : 0.55) * vol;
      this.masterGain.gain.linearRampToValueAtTime(targetVal, now + 0.3);
    } catch {}
  }

  // ── Music Player Controls ──────────────────────────────────────────────────
  public getMusicPlayer(): HTMLAudioElement {
    if (!this.bgMusic) {
      this.bgMusic = new Audio();
      this.bgMusic.loop = true;
    }
    return this.bgMusic;
  }

  public updateMusic() {
    const state = useKnowledgeStore.getState();
    const track = TRACKS[state.currentTrackIndex];
    if (!track) return;

    const player = this.getMusicPlayer();
    const fullPath = track.path;

    if (this.currentTrackPath !== fullPath) {
      this.currentTrackPath = fullPath;
      player.src = fullPath;
      player.load();
    }

    player.volume = state.musicVolume;

    if (state.musicPlaying) {
      player.play().catch((err) => {
        console.log('[AudioService] Playback blocked by browser, waiting for gesture:', err);
      });
      this.dimAmbientHum(true);
    } else {
      player.pause();
      this.dimAmbientHum(false);
    }
  }

  public dimAmbientHum(active: boolean) {
    this.isMusicActive = active;
    if (!this.masterGain) return;
    try {
      const ctx = getCtx();
      const now = ctx.currentTime;
      const vol = useKnowledgeStore.getState().soundVolume;
      this.masterGain.gain.cancelScheduledValues(now);
      this.masterGain.gain.setValueAtTime(this.masterGain.gain.value, now);
      const target = active ? 0.08 * vol : 0.55 * vol;
      this.masterGain.gain.linearRampToValueAtTime(target, now + 1.5);
    } catch {}
  }

  // ── Public: playSwoosh (gentle zen whoosh — soft sine glide + wide reverb) ─
  public async playSwoosh() {
    if (!useKnowledgeStore.getState().soundEnabled) return;
    try {
      const ctx = await this.resumeContext();
      const t   = ctx.currentTime;
      const vol = useKnowledgeStore.getState().soundVolume;

      // Gentle sine glide — a soft breath of space
      const car = ctx.createOscillator();
      const tGn = ctx.createGain();
      car.type = 'sine';
      car.frequency.setValueAtTime(180, t);
      car.frequency.exponentialRampToValueAtTime(320, t + 0.6);
      car.frequency.exponentialRampToValueAtTime(140, t + 2.2);

      tGn.gain.setValueAtTime(0, t);
      tGn.gain.linearRampToValueAtTime(0.22 * vol, t + 0.25);
      tGn.gain.exponentialRampToValueAtTime(0.0001, t + 2.2);
      car.connect(tGn);

      // Sub-harmonic depth layer
      const sub = ctx.createOscillator();
      const sGn = ctx.createGain();
      sub.type = 'sine';
      sub.frequency.setValueAtTime(90, t);
      sub.frequency.exponentialRampToValueAtTime(70, t + 2.2);
      sGn.gain.setValueAtTime(0, t);
      sGn.gain.linearRampToValueAtTime(0.12 * vol, t + 0.4);
      sGn.gain.exponentialRampToValueAtTime(0.0001, t + 2.2);
      sub.connect(sGn);

      // Long, spacious reverb tail
      const rv  = ctx.createConvolver();
      rv.buffer = buildIR(ctx, 5.0, 1.8);
      const rvGn  = ctx.createGain(); rvGn.gain.setValueAtTime(0.55, t);
      const dryGn = ctx.createGain(); dryGn.gain.setValueAtTime(0.45, t);

      tGn.connect(dryGn); sGn.connect(dryGn);
      tGn.connect(rv);    sGn.connect(rv);
      rv.connect(rvGn);
      dryGn.connect(ctx.destination);
      rvGn.connect(ctx.destination);

      car.start(t); car.stop(t + 2.5);
      sub.start(t); sub.stop(t + 2.5);
    } catch {}
  }

  // ── Public: playChime (zen singing bowl — harmonic stack + long reverb) ────
  // Used for planets, moons, stars — gentle crystalline selection sound
  public async playChime() {
    if (!useKnowledgeStore.getState().soundEnabled) return;
    try {
      const ctx = await this.resumeContext();
      const t   = ctx.currentTime;
      const vol = useKnowledgeStore.getState().soundVolume;

      // Tibetan singing bowl fundamental harmonics (432 Hz tuning, warm)
      // Ratios: 1 : 2.756 : 5.404 (realistic bowl partials)
      const fundamental = 288; // Hz — warm, deep, meditative
      const freqs  = [fundamental, fundamental * 2.756, fundamental * 5.404, fundamental * 0.5];
      const gains  = [0.30, 0.18, 0.10, 0.20];
      const decays = [4.5, 3.2, 2.0, 5.0];

      const masterGain = ctx.createGain();
      masterGain.gain.setValueAtTime(0, t);
      masterGain.gain.linearRampToValueAtTime(0.85 * vol, t + 0.006);
      masterGain.gain.exponentialRampToValueAtTime(0.0001, t + 5.5);

      freqs.forEach((freq, idx) => {
        const osc = ctx.createOscillator();
        const og  = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, t);
        // Subtle pitch drift — bowls vibrate slightly as they ring
        osc.frequency.linearRampToValueAtTime(freq * 1.0008, t + decays[idx]);
        og.gain.setValueAtTime(0, t);
        og.gain.linearRampToValueAtTime(gains[idx], t + 0.004 + idx * 0.003);
        og.gain.exponentialRampToValueAtTime(0.0001, t + decays[idx]);
        osc.connect(og);
        og.connect(masterGain);
        osc.start(t);
        osc.stop(t + decays[idx] + 0.1);
      });

      // Long cathedral reverb for ethereal space feel
      const reverb = ctx.createConvolver();
      reverb.buffer = buildIR(ctx, 6.0, 2.0);

      const delayNode = ctx.createDelay(2);
      const fbGain    = ctx.createGain();
      delayNode.delayTime.setValueAtTime(0.55, t);
      fbGain.gain.setValueAtTime(0.22, t);
      delayNode.connect(fbGain);
      fbGain.connect(delayNode);

      const dry = ctx.createGain(); dry.gain.setValueAtTime(0.45, t);
      const wet = ctx.createGain(); wet.gain.setValueAtTime(0.62, t);

      masterGain.connect(dry);
      masterGain.connect(reverb);
      masterGain.connect(delayNode);
      reverb.connect(wet);
      delayNode.connect(wet);
      dry.connect(ctx.destination);
      wet.connect(ctx.destination);
    } catch {}
  }

  // ── Public: playDrone (deep cosmic meditation — gravitational resonance) ──
  // Used for black holes — slow, massive, awe-inspiring sub tones
  public async playDrone() {
    if (!useKnowledgeStore.getState().soundEnabled) return;
    try {
      const ctx = await this.resumeContext();
      const t   = ctx.currentTime;
      const vol = useKnowledgeStore.getState().soundVolume;

      // Sub-bass fundamental — pure sine, no distortion
      const sub = ctx.createOscillator();
      const subG = ctx.createGain();
      sub.type = 'sine';
      sub.frequency.setValueAtTime(36, t);  // deep, felt-not-just-heard
      subG.gain.setValueAtTime(0, t);
      subG.gain.linearRampToValueAtTime(0.55 * vol, t + 1.2);
      subG.gain.exponentialRampToValueAtTime(0.0001, t + 6.0);
      sub.connect(subG);

      // Slow beating second sine — creates mesmerizing tremolo
      const sub2 = ctx.createOscillator();
      const sub2G = ctx.createGain();
      sub2.type = 'sine';
      sub2.frequency.setValueAtTime(36.8, t); // 0.8 Hz beat frequency
      sub2G.gain.setValueAtTime(0, t);
      sub2G.gain.linearRampToValueAtTime(0.45 * vol, t + 1.5);
      sub2G.gain.exponentialRampToValueAtTime(0.0001, t + 6.0);
      sub2.connect(sub2G);

      // Upper harmonic shimmer — fifth above (54 Hz)
      const fifth = ctx.createOscillator();
      const fifthG = ctx.createGain();
      fifth.type = 'sine';
      fifth.frequency.setValueAtTime(54, t);
      fifthG.gain.setValueAtTime(0, t);
      fifthG.gain.linearRampToValueAtTime(0.20 * vol, t + 1.8);
      fifthG.gain.exponentialRampToValueAtTime(0.0001, t + 5.0);
      fifth.connect(fifthG);

      // Breathy whisper — filtered noise, very soft
      const bufSz = Math.ceil(ctx.sampleRate * 6.0);
      const nBuf  = ctx.createBuffer(1, bufSz, ctx.sampleRate);
      const nd    = nBuf.getChannelData(0);
      for (let i = 0; i < bufSz; i++) nd[i] = (Math.random() * 2 - 1);
      const noiseNode = ctx.createBufferSource();
      noiseNode.buffer = nBuf;
      const nFilt = ctx.createBiquadFilter();
      nFilt.type = 'lowpass';
      nFilt.frequency.setValueAtTime(120, t);
      const nGain = ctx.createGain();
      nGain.gain.setValueAtTime(0, t);
      nGain.gain.linearRampToValueAtTime(0.06 * vol, t + 2.0);
      nGain.gain.exponentialRampToValueAtTime(0.0001, t + 6.0);
      noiseNode.connect(nFilt);
      nFilt.connect(nGain);

      // Deep, long reverb
      const reverb = ctx.createConvolver();
      reverb.buffer = buildIR(ctx, 8.0, 1.5);
      const rvGain = ctx.createGain(); rvGain.gain.setValueAtTime(0.70, t);
      const dryGain = ctx.createGain(); dryGain.gain.setValueAtTime(0.30, t);

      [subG, sub2G, fifthG, nGain].forEach(g => {
        g.connect(dryGain);
        g.connect(reverb);
      });
      reverb.connect(rvGain);
      dryGain.connect(ctx.destination);
      rvGain.connect(ctx.destination);

      sub.start(t);      sub.stop(t + 6.5);
      sub2.start(t);     sub2.stop(t + 6.5);
      fifth.start(t);    fifth.stop(t + 6.0);
      noiseNode.start(t); noiseNode.stop(t + 6.5);
    } catch {}
  }

  // ── Public: playBirth (zen stellar selection — slow rising pentatonic with reverb) ─
  // Used for stars — a gentle ascending shimmer evoking a star waking up
  public async playBirth() {
    if (!useKnowledgeStore.getState().soundEnabled) return;
    try {
      const ctx  = await this.resumeContext();
      const t    = ctx.currentTime;
      const vol  = useKnowledgeStore.getState().soundVolume;

      // Pentatonic scale in high register — celestial, pure, meditative
      const notes = [392.00, 493.88, 587.33, 740.00, 880.00, 987.77, 1174.66];
      const masterGain = ctx.createGain();
      masterGain.gain.setValueAtTime(0.75 * vol, t);
      masterGain.gain.exponentialRampToValueAtTime(0.0001, t + 5.5);

      // Cathedral reverb for a huge, airy tail
      const reverb = ctx.createConvolver();
      reverb.buffer = buildIR(ctx, 5.5, 2.2);
      const rvGn = ctx.createGain(); rvGn.gain.setValueAtTime(0.65, t);
      const dryGn = ctx.createGain(); dryGn.gain.setValueAtTime(0.35, t);

      masterGain.connect(dryGn);
      masterGain.connect(reverb);
      reverb.connect(rvGn);
      dryGn.connect(ctx.destination);
      rvGn.connect(ctx.destination);

      notes.forEach((freq, idx) => {
        const nt = t + idx * 0.11; // slower stagger — more graceful
        const o  = ctx.createOscillator();
        const g  = ctx.createGain();
        o.type = 'sine'; // pure sine = celestial, not harp-plucky
        o.frequency.setValueAtTime(freq, nt);
        o.frequency.linearRampToValueAtTime(freq * 1.003, nt + 1.8); // gentle drift
        g.gain.setValueAtTime(0, nt);
        g.gain.linearRampToValueAtTime(0.22, nt + 0.018);
        g.gain.exponentialRampToValueAtTime(0.0001, nt + 2.0);
        o.connect(g);
        g.connect(masterGain);
        o.start(nt); o.stop(nt + 2.2);
      });
    } catch {}
  }
}

export const audioService = new AudioService();

// ── Zustand subscription ──────────────────────────────────────────────────────
// React to soundEnabled / soundVolume / music changes
useKnowledgeStore.subscribe((state, prev) => {
  if (state.soundEnabled !== prev.soundEnabled) {
    if (state.soundEnabled) {
      audioService.startAmbientHum();
    } else {
      audioService.stopAmbientHum();
    }
  }
  if (state.soundVolume !== prev.soundVolume && state.soundEnabled) {
    audioService.updateVolume(state.soundVolume);
  }
  if (
    state.musicPlaying !== prev.musicPlaying ||
    state.currentTrackIndex !== prev.currentTrackIndex ||
    state.musicVolume !== prev.musicVolume
  ) {
    audioService.updateMusic();
  }
});

// ── First-Gesture Audio Unlock ─────────────────────────────────────────────
// Browser autoplay policy suspends the AudioContext until the user interacts.
// We listen for ANY click/keydown/touch/pointer event on window (using capture phase)
// to immediately unlock the AudioContext and start the music properly.
const unlockAudio = () => {
  const ctx = getCtx();
  const resumeAndStart = () => {
    if (ctx.state === 'suspended') {
      ctx.resume().then(() => {
        const activeState = useKnowledgeStore.getState();
        if (activeState.musicPlaying) {
          audioService.updateMusic();
        }
        console.log('[Audio] AudioContext unlocked on first gesture ✓');
      }).catch((e) => console.warn('[Audio] Resume failed:', e));
    } else {
      // If already running or otherwise, still trigger updateMusic to start HTMLAudioElement
      const activeState = useKnowledgeStore.getState();
      if (activeState.musicPlaying) {
        audioService.updateMusic();
      }
    }

    // Clean up event listeners from window
    events.forEach(evt => {
      window.removeEventListener(evt, resumeAndStart, true);
    });
  };

  const events = ['click', 'pointerdown', 'keydown', 'touchstart'];
  events.forEach(evt => {
    window.addEventListener(evt, resumeAndStart, true);
  });
};
unlockAudio();

// Set initial source and load it so browser prebuffers the track immediately on page boot
try {
  audioService.updateMusic();
} catch {}
