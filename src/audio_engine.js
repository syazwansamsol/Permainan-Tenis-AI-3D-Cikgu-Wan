export const LYRIA_TRACKS = {
  menu_theme: {
    id: 'menu_theme',
    title: 'Bayu Kelab Tenis (Lyria 3)',
    subtitle: 'Tema Menu & Kelab',
    src: 'https://www.gstatic.com/aistudio/starter-apps/tennis/audio/menu_theme.mp3',
    loop: true,
    baseVolume: 0.42,
  },
  court_intro: {
    id: 'court_intro',
    title: 'Lagu Pembukaan Gelanggang (Lyria 3)',
    subtitle: 'Muzik Pengenalan Stadium',
    src: 'https://www.gstatic.com/aistudio/starter-apps/tennis/audio/court_intro.mp3',
    loop: false,
    baseVolume: 0.48,
  },
  match_rally: {
    id: 'match_rally',
    title: 'Rali Ceria (Lyria 3)',
    subtitle: 'Suasana Perlawanan Aktif',
    src: 'https://www.gstatic.com/aistudio/starter-apps/tennis/audio/match_rally.mp3',
    loop: true,
    baseVolume: 0.34,
  },
  victory_fanfare: {
    id: 'victory_fanfare',
    title: 'Trofi Kejuaraan (Lyria 3)',
    subtitle: 'Sambutan Kemenangan Perlawanan',
    src: 'https://www.gstatic.com/aistudio/starter-apps/tennis/audio/victory_fanfare.mp3',
    loop: false,
    baseVolume: 0.5,
  },
};

const STATE_TO_TRACK = {
  title: 'menu_theme',
  menu: 'menu_theme',
  select: 'menu_theme',
  intro: 'court_intro',
  court_intro: 'court_intro',
  flyover: 'court_intro',
  start: 'court_intro',
  serve: 'match_rally',
  serve_wait: 'match_rally',
  serve_toss: 'match_rally',
  rally: 'match_rally',
  playing: 'match_rally',
  match: 'match_rally',
  point: 'match_rally',
  gamepoint: 'match_rally',
  replay: 'match_rally',
  victory: 'victory_fanfare',
  win: 'victory_fanfare',
  game_won: 'victory_fanfare',
  match_over: 'victory_fanfare',
  celebration: 'victory_fanfare',
  menu_theme: 'menu_theme',
  match_rally: 'match_rally',
  victory_fanfare: 'victory_fanfare',
};

export const MALAY_ANNOUNCER_TEXT = {
  start: 'Perlawanan bermula! Sedia untuk servis.',
  match_start: 'Perlawanan bermula! Sedia untuk servis.',
  'mula!': 'Perlawanan bermula! Sedia untuk servis.',
  'game point': 'Mata penentu set!',
  game_point: 'Mata penentu set!',
  'mata set': 'Mata penentu set!',
  'break point': 'Mata pecah servis!',
  break_point: 'Mata pecah servis!',
  'mata pecah servis': 'Mata pecah servis!',
  'match point': 'Mata akhir perlawanan!',
  match_point: 'Mata akhir perlawanan!',
  'mata perlawanan': 'Mata akhir perlawanan!',
  game: 'Set dimenangi!',
  'game!': 'Set dimenangi!',
  game_won: 'Set dimenangi!',
  'set!': 'Set dimenangi!',
  'game set and match': 'Tamat perlawanan! Tahniah kepada pemenang!',
  game_set_match: 'Tamat perlawanan! Tahniah kepada pemenang!',
  out: 'Bola keluar!',
  call_out: 'Bola keluar!',
  'keluar!': 'Bola keluar!',
  net: 'Sangkut di jaring!',
  call_net: 'Sangkut di jaring!',
  'tersangkut jaring!': 'Sangkut di jaring!',
  'nice shot!': 'Pukulan mantap!',
  'nice shot': 'Pukulan mantap!',
  call_nice_shot: 'Pukulan mantap!',
  'pukulan hebat!': 'Pukulan mantap!',
  'power serve': 'Servis padu!',
  'power serve!': 'Servis padu!',
  call_power_serve: 'Servis padu!',
  smash: 'Smasy kencang!',
  call_power_smash: 'Smasy kencang!',
  replay: 'Ulang tayang segera.',
  call_replay: 'Ulang tayang segera.',
  point: 'Mata!',
  'mata!': 'Mata!',
  '15 - 00': 'Lima belas, kosong.',
  '30 - 00': 'Tiga puluh, kosong.',
  '40 - 00': 'Empat puluh, kosong.',
  '00 - 15': 'Kosong, lima belas.',
  '00 - 30': 'Kosong, tiga puluh.',
  '00 - 40': 'Kosong, empat puluh.',
  '15 - 15': 'Lima belas sama.',
  '30 - 15': 'Tiga puluh, lima belas.',
  '40 - 15': 'Empat puluh, lima belas.',
  '15 - 30': 'Lima belas, tiga puluh.',
  '30 - 30': 'Tiga puluh sama.',
  '40 - 30': 'Empat puluh, tiga puluh.',
  '15 - 40': 'Lima belas, empat puluh.',
  '30 - 40': 'Tiga puluh, empat puluh.',
  deuce: 'Diuse! Mata terikat.',
  diuse: 'Diuse! Mata terikat.',
  'ad in': 'Kelebihan servis.',
  'ad out': 'Kelebihan penerima.',
};

export const GEMINI_TTS_CLIPS = Object.fromEntries(
  Object.keys(MALAY_ANNOUNCER_TEXT).map((k) => [
    k,
    `/api/tts/malay?key=${encodeURIComponent(k)}`,
  ])
);

export class AudioEngine {
  constructor(options = {}) {
    this.ctx = null;
    this.masterGain = null;
    this.sfxGain = null;
    this.reverbSend = null;
    this.muted = !!(options.muted ?? false);
    this.musicVolume = Number(options.musicVolume ?? 0.65);
    this.sfxVolume = Number(options.sfxVolume ?? 0.85);
    this.audioElements = new Map();
    this.ttsAudioElements = new Map();
    this.ttsBufferCache = new Map();
    this.ttsFetchInFlight = new Map();
    this._activeVoiceAudio = null;
    this._voiceTimers = [];
    this.currentTrackId = null;
    this.desiredTrackId = 'menu_theme';
    this.unlocked = false;
    this.onTrackChange =
      typeof options.onTrackChange === 'function' ? options.onTrackChange : null;
    this._noiseBuffer = null;
    this._pinkNoiseBuffer = null;
    this._fadeTimers = new Map();

    // Dynamic ambient crowd state
    this._ambientCrowdNodes = null;
    this._ambientTargetGain = 0.028;
    this._ambientCurrentGain = 0.028;
    this._ambientTargetFreq = 520;
    this._ambientCurrentFreq = 520;
    this._ambientSwellTimer = 0;
    this._lastRallyCrowdMilestone = 0;

    this._preloadTracks();
    this._preloadTtsClips();
    this._attachAutoplayUnlock();
  }

  _preloadTracks() {
    for (const [id, track] of Object.entries(LYRIA_TRACKS)) {
      const audio = new Audio();
      audio.src = track.src;
      audio.loop = track.loop;
      audio.preload = 'auto';
      audio.volume = 0;
      audio.crossOrigin = 'anonymous';
      if (id === 'court_intro') {
        audio.addEventListener('ended', () => {
          if (this.currentTrackId === 'court_intro') {
            this.playMusicForState('rally');
          }
        });
      }
      this.audioElements.set(id, audio);
    }
  }

  _preloadTtsClips() {
    const priorityKeys = [
      'start',
      'power serve',
      'nice shot!',
      'out',
      'net',
      'smash',
      '15 - 00',
      '00 - 15',
      '15 - 15',
      '30 - 00',
      '40 - 00',
      'game',
      'game set and match',
      'deuce',
    ];
    (async () => {
      for (const k of priorityKeys) {
        try {
          await this._fetchTtsClipUrl(k);
        } catch {}
        await new Promise((r) => setTimeout(r, 250));
      }
    })();
  }

  async _fetchTtsClipUrl(rawKey) {
    const norm = String(rawKey || 'start')
      .trim()
      .toLowerCase();
    const url =
      GEMINI_TTS_CLIPS[norm] || `/api/tts/malay?key=${encodeURIComponent(norm)}`;
    if (this.ttsBufferCache.has(url)) return this.ttsBufferCache.get(url);
    if (this.ttsFetchInFlight.has(url)) return await this.ttsFetchInFlight.get(url);

    const job = (async () => {
      const resp = await fetch(url);
      if (!resp.ok) throw new Error(`TTS HTTP ${resp.status}`);
      const blob = await resp.blob();
      const blobUrl = URL.createObjectURL(blob);
      this.ttsBufferCache.set(url, blobUrl);
      const audioEl = new Audio(blobUrl);
      audioEl.preload = 'auto';
      this.ttsAudioElements.set(url, audioEl);
      return blobUrl;
    })().finally(() => this.ttsFetchInFlight.delete(url));

    this.ttsFetchInFlight.set(url, job);
    return await job;
  }

  _speakMalayFallback(rawKey) {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    try {
      window.speechSynthesis.cancel();
      const norm = String(rawKey || '')
        .trim()
        .toLowerCase();
      const phrase =
        MALAY_ANNOUNCER_TEXT[norm] ||
        String(rawKey)
          .replace(/\b00\b/g, 'kosong')
          .replace(/\s*-\s*/g, ', ')
          .replace(/!/g, '');
      const u = new SpeechSynthesisUtterance(phrase);
      u.lang = 'ms-MY';
      u.rate = 1.02;
      u.pitch = 1.02;
      u.volume = Math.min(1, this.sfxVolume * 0.95);
      const voices = window.speechSynthesis.getVoices?.() || [];
      const msVoice =
        voices.find((v) => /ms[-_]MY|malay/i.test(v.lang || v.name)) ||
        voices.find((v) => /id[-_]ID|indones/i.test(v.lang || v.name));
      if (msVoice) u.voice = msVoice;
      window.speechSynthesis.speak(u);
    } catch {}
  }

  _attachAutoplayUnlock() {
    const unlockHandler = () => {
      this.unlock();
    };
    window.addEventListener('pointerdown', unlockHandler, { passive: true });
    window.addEventListener('keydown', unlockHandler, { passive: true });
    window.addEventListener('touchstart', unlockHandler, { passive: true });
  }

  _ensureContext() {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = this.muted ? 0 : 1;
      this.masterGain.connect(this.ctx.destination);

      this.sfxGain = this.ctx.createGain();
      this.sfxGain.gain.value = this.sfxVolume;
      this.sfxGain.connect(this.masterGain);

      const delay = this.ctx.createDelay(0.5);
      delay.delayTime.value = 0.095;
      const feedback = this.ctx.createGain();
      feedback.gain.value = 0.24;
      const lp = this.ctx.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.value = 3200;

      this.reverbSend = this.ctx.createGain();
      this.reverbSend.gain.value = 0.24;
      this.reverbSend.connect(delay);
      delay.connect(lp);
      lp.connect(feedback);
      feedback.connect(delay);
      lp.connect(this.masterGain);

      this._buildNoiseBuffers();
      this._startAmbientCrowdBed();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  _buildNoiseBuffers() {
    if (!this.ctx) return;
    const sr = this.ctx.sampleRate;
    const len = sr * 3;
    this._noiseBuffer = this.ctx.createBuffer(1, len, sr);
    const white = this._noiseBuffer.getChannelData(0);
    for (let i = 0; i < len; i++) {
      white[i] = Math.random() * 2 - 1;
    }

    this._pinkNoiseBuffer = this.ctx.createBuffer(1, len, sr);
    const pink = this._pinkNoiseBuffer.getChannelData(0);
    let b0 = 0,
      b1 = 0,
      b2 = 0,
      b3 = 0,
      b4 = 0,
      b5 = 0,
      b6 = 0;
    for (let i = 0; i < len; i++) {
      const w = Math.random() * 2 - 1;
      b0 = 0.99886 * b0 + w * 0.0555179;
      b1 = 0.99332 * b1 + w * 0.0750759;
      b2 = 0.969 * b2 + w * 0.153852;
      b3 = 0.8665 * b3 + w * 0.3104856;
      b4 = 0.55 * b4 + w * 0.5329522;
      b5 = -0.7616 * b5 - w * 0.016898;
      pink[i] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + w * 0.5362) * 0.045;
      b6 = w * 0.115926;
    }
  }

  _startAmbientCrowdBed() {
    if (!this.ctx || !this._pinkNoiseBuffer || this._ambientCrowdNodes) return;
    try {
      const src = this.ctx.createBufferSource();
      src.buffer = this._pinkNoiseBuffer;
      src.loop = true;

      // Dual formant filters for realistic open-air stadium crowd murmur
      const lowMurmurFilter = this.ctx.createBiquadFilter();
      lowMurmurFilter.type = 'bandpass';
      lowMurmurFilter.frequency.value = 380;
      lowMurmurFilter.Q.value = 0.85;

      const highBuzzFilter = this.ctx.createBiquadFilter();
      highBuzzFilter.type = 'bandpass';
      highBuzzFilter.frequency.value = 820;
      highBuzzFilter.Q.value = 1.25;

      const lowGain = this.ctx.createGain();
      lowGain.gain.value = 0.65;

      const highGain = this.ctx.createGain();
      highGain.gain.value = 0.35;

      const bedGain = this.ctx.createGain();
      bedGain.gain.value = 0.025;

      src.connect(lowMurmurFilter).connect(lowGain).connect(bedGain);
      src.connect(highBuzzFilter).connect(highGain).connect(bedGain);
      bedGain.connect(this.sfxGain);

      src.start(0);
      this._ambientCrowdNodes = {
        src,
        lowMurmurFilter,
        highBuzzFilter,
        highGain,
        bedGain,
      };
    } catch {}
  }

  /**
   * Continuously modulates the stadium crowd ambience based on match state,
   * rally length, high-stakes points, and post-point cheer energy.
   */
  updateCrowdAmbience({
    dt = 0.016,
    phase = 'RALLY',
    rallyCount = 0,
    isHighStakes = false,
    cheerEnergy = 0.25,
    autoPlay = false,
  } = {}) {
    if (this.muted || !this.unlocked || !this.ctx || !this._ambientCrowdNodes) return;

    this._ambientSwellTimer += dt;
    const organicWave =
      0.5 +
      0.3 * Math.sin(this._ambientSwellTimer * 1.35) +
      0.2 * Math.sin(this._ambientSwellTimer * 3.1);

    let targetGain = 0.022;
    let targetFreq = 460;
    let highRatio = 0.3;

    if (autoPlay) {
      targetGain = 0.012;
      targetFreq = 420;
    } else if (phase === 'SERVE_STANCE' || phase === 'SERVE_TOSS') {
      // Hushed anticipation before serve; slightly tense murmur on Game/Match Point
      targetGain = isHighStakes ? 0.036 + organicWave * 0.012 : 0.016 + organicWave * 0.006;
      targetFreq = isHighStakes ? 620 : 410;
      highRatio = isHighStakes ? 0.45 : 0.22;
      this._lastRallyCrowdMilestone = 0;
    } else if (phase === 'RALLY') {
      // Swells dynamically as the rally gets longer!
      const rallyBoost = Math.min(1, rallyCount / 10);
      targetGain =
        0.028 +
        rallyBoost * 0.058 +
        (isHighStakes ? 0.016 : 0) +
        organicWave * 0.012;
      targetFreq = 510 + rallyBoost * 460 + organicWave * 65;
      highRatio = 0.34 + rallyBoost * 0.38;

      // Trigger spontaneous crowd excitement gasps/cheers on long rally milestones (5, 8, 12 strokes)
      if (
        rallyCount >= 5 &&
        (rallyCount === 5 || rallyCount === 8 || rallyCount === 12) &&
        this._lastRallyCrowdMilestone !== rallyCount
      ) {
        this._lastRallyCrowdMilestone = rallyCount;
        this.playCrowdReaction('rally_gasp', {
          intensity: 0.75 + Math.min(0.45, rallyCount * 0.04),
        });
      }
    } else if (phase === 'POINT_OVER' || phase === 'MATCH_OVER') {
      targetGain = 0.048 + Math.max(0, cheerEnergy - 0.25) * 0.085;
      targetFreq = 720 + cheerEnergy * 340;
      highRatio = 0.58;
      this._lastRallyCrowdMilestone = 0;
    } else if (phase === 'REPLAY') {
      targetGain = 0.038 + organicWave * 0.014;
      targetFreq = 640;
      highRatio = 0.42;
    }

    const lerpFactor = 1 - Math.exp(-5.5 * dt);
    this._ambientCurrentGain += (targetGain - this._ambientCurrentGain) * lerpFactor;
    this._ambientCurrentFreq += (targetFreq - this._ambientCurrentFreq) * lerpFactor;

    const now = this.ctx.currentTime;
    const { lowMurmurFilter, highBuzzFilter, highGain, bedGain } = this._ambientCrowdNodes;
    bedGain.gain.setTargetAtTime(this._ambientCurrentGain, now, 0.05);
    lowMurmurFilter.frequency.setTargetAtTime(
      Math.max(280, this._ambientCurrentFreq * 0.68),
      now,
      0.06
    );
    highBuzzFilter.frequency.setTargetAtTime(
      Math.min(1650, this._ambientCurrentFreq * 1.45),
      now,
      0.06
    );
    highGain.gain.setTargetAtTime(highRatio, now, 0.06);
  }

  unlock() {
    this._ensureContext();
    this.unlocked = true;
    if (this.desiredTrackId && !this.muted) {
      const el = this.audioElements.get(this.currentTrackId || this.desiredTrackId);
      if (!el || el.paused) {
        this._crossfadeToTrack(this.desiredTrackId);
      }
    }
  }

  playMusicForState(state) {
    const norm = String(state || 'rally')
      .toLowerCase()
      .trim();
    const trackId = STATE_TO_TRACK[norm] || 'match_rally';
    this.desiredTrackId = trackId;
    if (this.currentTrackId === trackId) {
      const el = this.audioElements.get(trackId);
      if (el && el.paused && !this.muted) {
        el.play().catch(() => {});
      }
      return this.getCurrentTrackInfo();
    }
    this._crossfadeToTrack(trackId);
    return this.getCurrentTrackInfo();
  }

  _crossfadeToTrack(nextTrackId) {
    const prevId = this.currentTrackId;
    this.currentTrackId = nextTrackId;
    if (prevId && prevId !== nextTrackId) {
      const prevEl = this.audioElements.get(prevId);
      if (prevEl) this._fadeAudio(prevEl, 0, 420, true);
    }
    const nextEl = this.audioElements.get(nextTrackId);
    const meta = LYRIA_TRACKS[nextTrackId];
    if (nextEl && meta) {
      const targetVol = this.muted ? 0 : Math.min(1, meta.baseVolume * this.musicVolume);
      if (!meta.loop) {
        try {
          nextEl.currentTime = 0;
        } catch {}
      }
      nextEl
        .play()
        .then(() => {
          this._fadeAudio(nextEl, targetVol, 480, false);
        })
        .catch(() => {});
    }
    const info = this.getCurrentTrackInfo();
    this._updateHudMusicBadge(info);
    if (typeof this.onTrackChange === 'function') {
      this.onTrackChange(info);
    }
  }

  _fadeAudio(audioEl, targetVol, durationMs, pauseOnZero = false) {
    if (this._fadeTimers.has(audioEl)) {
      clearInterval(this._fadeTimers.get(audioEl));
    }
    const steps = 12;
    const stepMs = Math.max(16, Math.floor(durationMs / steps));
    const startVol = audioEl.volume;
    let step = 0;
    const timer = setInterval(() => {
      step++;
      const t = step / steps;
      audioEl.volume = Math.max(0, Math.min(1, startVol + (targetVol - startVol) * t));
      if (step >= steps) {
        clearInterval(timer);
        this._fadeTimers.delete(audioEl);
        audioEl.volume = Math.max(0, Math.min(1, targetVol));
        if (pauseOnZero && targetVol <= 0.001) {
          audioEl.pause();
        }
      }
    }, stepMs);
    this._fadeTimers.set(audioEl, timer);
  }

  getCurrentTrackInfo() {
    const id = this.currentTrackId || this.desiredTrackId || 'menu_theme';
    return {
      ...(LYRIA_TRACKS[id] || LYRIA_TRACKS.menu_theme),
      muted: this.muted,
      musicVolume: this.musicVolume,
    };
  }

  setMuted(muted) {
    this.muted = !!muted;
    if (this.masterGain && this.ctx) {
      this.masterGain.gain.setValueAtTime(this.muted ? 0 : 1, this.ctx.currentTime);
    }
    const activeId = this.currentTrackId || this.desiredTrackId;
    const el = this.audioElements.get(activeId);
    const meta = LYRIA_TRACKS[activeId];
    if (el && meta) {
      if (this.muted) {
        el.volume = 0;
      } else {
        el.volume = Math.min(1, meta.baseVolume * this.musicVolume);
        if (el.paused) el.play().catch(() => {});
      }
    }
    this._updateHudMusicBadge(this.getCurrentTrackInfo());
    return this.muted;
  }

  toggleMute() {
    return this.setMuted(!this.muted);
  }

  setMusicVolume(vol) {
    this.musicVolume = Math.max(0, Math.min(1, Number(vol)));
    if (!this.muted && this.currentTrackId) {
      const el = this.audioElements.get(this.currentTrackId);
      const meta = LYRIA_TRACKS[this.currentTrackId];
      if (el && meta) {
        el.volume = Math.min(1, meta.baseVolume * this.musicVolume);
      }
    }
  }

  setSfxVolume(vol) {
    this.sfxVolume = Math.max(0, Math.min(1, Number(vol)));
    if (this.sfxGain && this.ctx) {
      this.sfxGain.gain.setValueAtTime(this.sfxVolume, this.ctx.currentTime);
    }
  }

  _updateHudMusicBadge(info) {
    const el =
      document.getElementById('hud-music-title') ||
      document.getElementById('music-track-label');
    if (el && info) {
      el.textContent = info.muted ? `🔇 ${info.title}` : `♪ ${info.title}`;
    }
  }

  playSwingWhoosh(speed = 1) {
    if (this.muted) return;
    const ctx = this._ensureContext();
    if (!ctx || !this._pinkNoiseBuffer) return;
    const now = ctx.currentTime;
    const spd = Math.max(0.6, Math.min(1.8, Number(speed || 1)));
    const dur = 0.16;
    const src = ctx.createBufferSource();
    src.buffer = this._pinkNoiseBuffer;
    const bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.Q.setValueAtTime(1.6, now);
    bp.frequency.setValueAtTime(320 * spd, now);
    bp.frequency.exponentialRampToValueAtTime(1380 * spd, now + dur * 0.55);
    bp.frequency.exponentialRampToValueAtTime(420, now + dur);

    const g = ctx.createGain();
    g.gain.setValueAtTime(0.001, now);
    g.gain.linearRampToValueAtTime(0.11 * Math.min(1.2, spd), now + 0.025);
    g.gain.exponentialRampToValueAtTime(0.001, now + dur);
    src.connect(bp).connect(g).connect(this.sfxGain);
    src.start(now, Math.random() * 0.5, dur + 0.02);

    const osc = ctx.createOscillator();
    const og = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(175 * spd, now);
    osc.frequency.exponentialRampToValueAtTime(92, now + dur);
    og.gain.setValueAtTime(0.001, now);
    og.gain.linearRampToValueAtTime(0.055, now + 0.02);
    og.gain.exponentialRampToValueAtTime(0.001, now + dur);
    osc.connect(og).connect(this.sfxGain);
    osc.start(now);
    osc.stop(now + dur + 0.01);
  }

  playRacketHit(shotType = 'topspin', quality = 'good') {
    if (this.muted) return;
    const ctx = this._ensureContext();
    if (!ctx || !this._noiseBuffer) return;
    const now = ctx.currentTime;
    const st = String(shotType || 'topspin').toLowerCase();
    const isSmash = st === 'smash' || st === 'power_smash';
    const isSweet = quality === 'perfect' || quality === 'sweet_spot' || isSmash;

    const src = ctx.createBufferSource();
    src.buffer = this._noiseBuffer;
    const bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.setValueAtTime(st === 'slice' ? 3600 : 2450, now);
    bp.Q.setValueAtTime(1.75, now);

    const g = ctx.createGain();
    g.gain.setValueAtTime(0.001, now);
    g.gain.linearRampToValueAtTime(isSmash ? 0.15 : 0.1, now + 0.004);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.028);
    src.connect(bp).connect(g).connect(this.sfxGain);
    src.start(now, Math.random() * 0.5, 0.035);

    let fStart = 320,
      fEnd = 132,
      dur = 0.14;
    if (st === 'slice') {
      fStart = 460;
      fEnd = 185;
      dur = 0.16;
    } else if (st === 'lob') {
      fStart = 250;
      fEnd = 165;
      dur = 0.19;
    } else if (isSmash) {
      fStart = 415;
      fEnd = 88;
      dur = 0.22;
    }

    const osc1 = ctx.createOscillator();
    const osc2 = ctx.createOscillator();
    osc1.type = 'triangle';
    osc2.type = 'sine';
    osc2.detune.setValueAtTime(12, now);
    osc1.frequency.setValueAtTime(fStart, now);
    osc1.frequency.exponentialRampToValueAtTime(fEnd, now + dur);
    osc2.frequency.setValueAtTime(fStart * 1.5, now);
    osc2.frequency.exponentialRampToValueAtTime(fEnd, now + dur * 0.85);

    const og = ctx.createGain();
    og.gain.setValueAtTime(0.001, now);
    og.gain.linearRampToValueAtTime(isSmash ? 0.14 : 0.095, now + 0.006);
    og.gain.exponentialRampToValueAtTime(0.001, now + dur);
    osc1.connect(og);
    osc2.connect(og);
    og.connect(this.sfxGain);
    if (this.reverbSend) og.connect(this.reverbSend);
    osc1.start(now);
    osc2.start(now);
    osc1.stop(now + dur + 0.01);
    osc2.stop(now + dur + 0.01);

    if (isSweet) {
      [523.25, 659.25, 783.99, 1046.5].forEach((freq, idx) => {
        const t0 = now + idx * 0.026;
        const o1 = ctx.createOscillator();
        const o2 = ctx.createOscillator();
        o1.type = 'sine';
        o2.type = 'triangle';
        o2.detune.setValueAtTime(10, t0);
        o1.frequency.setValueAtTime(freq, t0);
        o2.frequency.setValueAtTime(freq, t0);
        const cg = ctx.createGain();
        cg.gain.setValueAtTime(0.001, t0);
        cg.gain.linearRampToValueAtTime(0.048, t0 + 0.006);
        cg.gain.exponentialRampToValueAtTime(0.0008, t0 + 0.24);
        o1.connect(cg);
        o2.connect(cg);
        cg.connect(this.sfxGain);
        if (this.reverbSend) cg.connect(this.reverbSend);
        o1.start(t0);
        o2.start(t0);
        o1.stop(t0 + 0.25);
        o2.stop(t0 + 0.25);
      });
    }
  }

  playBallBounce(intensity = 1) {
    if (this.muted) return;
    const ctx = this._ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const amp = Math.max(0.4, Math.min(1.2, Number(intensity || 1)));
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(140, now);
    osc.frequency.exponentialRampToValueAtTime(55, now + 0.095);
    g.gain.setValueAtTime(0.001, now);
    g.gain.linearRampToValueAtTime(0.11 * amp, now + 0.005);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.1);
    osc.connect(g).connect(this.sfxGain);
    osc.start(now);
    osc.stop(now + 0.11);

    if (this._pinkNoiseBuffer) {
      const src = ctx.createBufferSource();
      src.buffer = this._pinkNoiseBuffer;
      const lp = ctx.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.setValueAtTime(950, now);
      const ng = ctx.createGain();
      ng.gain.setValueAtTime(0.001, now);
      ng.gain.linearRampToValueAtTime(0.045 * amp, now + 0.004);
      ng.gain.exponentialRampToValueAtTime(0.001, now + 0.04);
      src.connect(lp).connect(ng).connect(this.sfxGain);
      src.start(now, Math.random() * 0.4, 0.05);
    }
  }

  playNetCord() {
    if (this.muted) return;
    const ctx = this._ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(98, now);
    osc.frequency.exponentialRampToValueAtTime(42, now + 0.13);
    const lp = ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.setValueAtTime(360, now);
    g.gain.setValueAtTime(0.001, now);
    g.gain.linearRampToValueAtTime(0.11, now + 0.006);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.14);
    osc.connect(lp).connect(g).connect(this.sfxGain);
    osc.start(now);
    osc.stop(now + 0.15);

    if (this._noiseBuffer) {
      const src = ctx.createBufferSource();
      src.buffer = this._noiseBuffer;
      const bp = ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.setValueAtTime(620, now);
      bp.Q.setValueAtTime(2.2, now);
      const ng = ctx.createGain();
      ng.gain.setValueAtTime(0.001, now);
      ng.gain.linearRampToValueAtTime(0.065, now + 0.005);
      ng.gain.exponentialRampToValueAtTime(0.001, now + 0.075);
      src.connect(bp).connect(ng).connect(this.sfxGain);
      src.start(now, 0.1, 0.085);
    }
  }

  playServeToss() {
    if (this.muted) return;
    const ctx = this._ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const dur = 0.22;
    const o1 = ctx.createOscillator();
    const o2 = ctx.createOscillator();
    o1.type = 'sine';
    o2.type = 'sine';
    o2.detune.setValueAtTime(9, now);
    o1.frequency.setValueAtTime(290, now);
    o1.frequency.exponentialRampToValueAtTime(680, now + dur);
    o2.frequency.setValueAtTime(290, now);
    o2.frequency.exponentialRampToValueAtTime(680, now + dur);
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.001, now);
    g.gain.linearRampToValueAtTime(0.075, now + 0.025);
    g.gain.exponentialRampToValueAtTime(0.001, now + dur);
    o1.connect(g);
    o2.connect(g);
    g.connect(this.sfxGain);
    o1.start(now);
    o2.start(now);
    o1.stop(now + dur + 0.01);
    o2.stop(now + dur + 0.01);
  }

  /**
   * Plays situational dynamic crowd reactions:
   * - 'smash_roar' / 'power_roar': Thunderous crowd gasp + roar on Smash or Power Serve
   * - 'point_win_roar' / 'cheer': Enthusiastic point-won stadium cheer + applause + whistles
   * - 'game_won_roar': Big set-winning stadium roar
   * - 'match_victory_ovation': Grand standing ovation roar with multi-wave applause & stadium horns
   * - 'high_stakes_buzz': Tense, excited crowd murmur & rhythmic claps on Game Point / Match Point / Deuce
   * - 'rally_gasp': Quick excited crowd 'Ooh!' during fast long rallies
   * - 'gasp' / 'ooh' / 'net_groan': Collective crowd 'OOHH / Aww' when ball hits net or goes out
   */
  playCrowdReaction(type = 'cheer', options = {}) {
    if (this.muted) return;
    const ctx = this._ensureContext();
    if (!ctx || !this._pinkNoiseBuffer || !this._noiseBuffer) return;

    const now = ctx.currentTime;
    const kind = String(type || 'cheer').toLowerCase();
    const intensity = Math.max(0.5, Math.min(1.65, Number(options.intensity ?? 1.0)));

    // 1. Collective Groan / Gasp on Net or Out or Opponent Point
    if (kind === 'gasp' || kind === 'ooh' || kind === 'net_groan') {
      const dur = kind === 'net_groan' ? 0.82 : 0.62;
      const src = ctx.createBufferSource();
      src.buffer = this._pinkNoiseBuffer;

      const f1 = ctx.createBiquadFilter();
      f1.type = 'bandpass';
      f1.Q.setValueAtTime(2.6, now);
      f1.frequency.setValueAtTime(840, now);
      f1.frequency.exponentialRampToValueAtTime(350, now + dur);

      const g = ctx.createGain();
      g.gain.setValueAtTime(0.001, now);
      g.gain.linearRampToValueAtTime(0.11 * intensity, now + 0.075);
      g.gain.exponentialRampToValueAtTime(0.001, now + dur);

      src.connect(f1).connect(g).connect(this.sfxGain);
      if (this.reverbSend) g.connect(this.reverbSend);
      src.start(now, Math.random() * 0.4, dur + 0.05);

      // Add light sympathetic claps after the groan
      this._spawnApplauseClaps(ctx, now + 0.18, 8, 0.55, 0.025 * intensity);
      return;
    }

    // 2. Quick Rally Excitement Gasp ('rally_gasp') during long rallies
    if (kind === 'rally_gasp') {
      const dur = 0.42;
      const src = ctx.createBufferSource();
      src.buffer = this._pinkNoiseBuffer;
      const bp = ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.Q.setValueAtTime(2.1, now);
      bp.frequency.setValueAtTime(520, now);
      bp.frequency.exponentialRampToValueAtTime(980, now + dur * 0.5);
      bp.frequency.exponentialRampToValueAtTime(620, now + dur);

      const g = ctx.createGain();
      g.gain.setValueAtTime(0.001, now);
      g.gain.linearRampToValueAtTime(0.075 * intensity, now + 0.06);
      g.gain.exponentialRampToValueAtTime(0.001, now + dur);

      src.connect(bp).connect(g).connect(this.sfxGain);
      if (this.reverbSend) g.connect(this.reverbSend);
      src.start(now, Math.random() * 0.6, dur + 0.04);
      return;
    }

    // 3. High-Stakes Point Anticipation Buzz ('high_stakes_buzz')
    if (kind === 'high_stakes_buzz') {
      const dur = 1.15;
      const src = ctx.createBufferSource();
      src.buffer = this._pinkNoiseBuffer;
      const bp = ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.Q.setValueAtTime(1.5, now);
      bp.frequency.setValueAtTime(580, now);
      bp.frequency.exponentialRampToValueAtTime(920, now + dur * 0.45);
      bp.frequency.exponentialRampToValueAtTime(540, now + dur);

      const g = ctx.createGain();
      g.gain.setValueAtTime(0.001, now);
      g.gain.linearRampToValueAtTime(0.08 * intensity, now + 0.15);
      g.gain.exponentialRampToValueAtTime(0.001, now + dur);

      src.connect(bp).connect(g).connect(this.sfxGain);
      if (this.reverbSend) g.connect(this.reverbSend);
      src.start(now, Math.random() * 0.5, dur + 0.05);

      this._spawnApplauseClaps(ctx, now + 0.05, 12, 0.85, 0.03 * intensity);
      return;
    }

    // 4. Thunderous Smash Roar ('smash_roar' / 'power_roar')
    if (kind === 'smash_roar' || kind === 'power_roar') {
      const dur = 1.45;
      this._spawnCrowdRoarLayer(ctx, now, dur, {
        peakGain: 0.145 * intensity,
        attackTime: 0.065,
        fStart: 480,
        fPeak: 1520,
        fEnd: 840,
      });
      this._spawnApplauseClaps(ctx, now + 0.04, 22, dur * 0.85, 0.042 * intensity);
      this._spawnCrowdWhistle(ctx, now + 0.12, 0.34, 2150, 2680, 0.022 * intensity);
      return;
    }

    // 5. Grand Match Victory Standing Ovation ('match_victory_ovation' or 'game_won_roar')
    if (kind === 'match_victory_ovation' || kind === 'game_won_roar') {
      const isMatch = kind === 'match_victory_ovation';
      const dur = isMatch ? 3.1 : 2.1;
      const peak = (isMatch ? 0.175 : 0.145) * intensity;

      // Primary & secondary stadium roar waves
      this._spawnCrowdRoarLayer(ctx, now, dur, {
        peakGain: peak,
        attackTime: 0.14,
        fStart: 540,
        fPeak: 1620,
        fEnd: 890,
      });
      if (isMatch) {
        this._spawnCrowdRoarLayer(ctx, now + 0.45, dur - 0.35, {
          peakGain: peak * 0.82,
          attackTime: 0.22,
          fStart: 680,
          fPeak: 1780,
          fEnd: 960,
        });
      }

      // Dense stadium applause
      this._spawnApplauseClaps(
        ctx,
        now + 0.03,
        isMatch ? 44 : 28,
        dur * 0.88,
        0.048 * intensity
      );

      // Celebratory crowd whistles
      this._spawnCrowdWhistle(ctx, now + 0.16, 0.38, 2200, 2820, 0.025 * intensity);
      if (isMatch) {
        this._spawnCrowdWhistle(ctx, now + 0.68, 0.42, 2400, 2960, 0.024 * intensity);
      }

      // Triumphant stadium brass chord
      const chord = isMatch ? [261.63, 329.63, 392.0, 523.25] : [261.63, 329.63, 392.0];
      chord.forEach((freq, idx) => {
        const osc = ctx.createOscillator();
        osc.type = 'triangle';
        osc.detune.setValueAtTime((idx - 1.5) * 10, now);
        osc.frequency.setValueAtTime(freq, now);
        const cg = ctx.createGain();
        cg.gain.setValueAtTime(0.001, now);
        cg.gain.linearRampToValueAtTime(0.032 * intensity, now + 0.15);
        cg.gain.exponentialRampToValueAtTime(0.0008, now + dur * 0.72);
        osc.connect(cg).connect(this.sfxGain);
        if (this.reverbSend) cg.connect(this.reverbSend);
        osc.start(now);
        osc.stop(now + dur * 0.75);
      });
      return;
    }

    // 6. Standard Point Won Roar / Cheer ('point_win_roar' / 'cheer' / 'polite_clap')
    const isPolite = kind === 'polite_clap';
    const dur = isPolite ? 0.95 : 1.65;
    this._spawnCrowdRoarLayer(ctx, now, dur, {
      peakGain: (isPolite ? 0.08 : 0.135) * intensity,
      attackTime: 0.11,
      fStart: 620,
      fPeak: isPolite ? 1120 : 1420,
      fEnd: 780,
    });

    const clapCount = isPolite ? 12 : 24;
    this._spawnApplauseClaps(ctx, now + 0.03, clapCount, dur * 0.82, 0.04 * intensity);

    if (!isPolite) {
      this._spawnCrowdWhistle(ctx, now + 0.18, 0.3, 2240, 2690, 0.018 * intensity);
      [261.63, 329.63, 392.0].forEach((freq, idx) => {
        const osc = ctx.createOscillator();
        osc.type = 'triangle';
        osc.detune.setValueAtTime((idx - 1) * 11, now);
        osc.frequency.setValueAtTime(freq, now);
        const cg = ctx.createGain();
        cg.gain.setValueAtTime(0.001, now);
        cg.gain.linearRampToValueAtTime(0.026 * intensity, now + 0.12);
        cg.gain.exponentialRampToValueAtTime(0.0008, now + 0.82);
        osc.connect(cg).connect(this.sfxGain);
        if (this.reverbSend) cg.connect(this.reverbSend);
        osc.start(now);
        osc.stop(now + 0.85);
      });
    }
  }

  _spawnCrowdRoarLayer(
    ctx,
    startTime,
    dur,
    { peakGain = 0.12, attackTime = 0.1, fStart = 600, fPeak = 1400, fEnd = 780 } = {}
  ) {
    const src = ctx.createBufferSource();
    src.buffer = this._pinkNoiseBuffer;

    // Formant 1 (warm chest roar)
    const bp1 = ctx.createBiquadFilter();
    bp1.type = 'bandpass';
    bp1.Q.setValueAtTime(1.05, startTime);
    bp1.frequency.setValueAtTime(fStart, startTime);
    bp1.frequency.exponentialRampToValueAtTime(fPeak, startTime + dur * 0.32);
    bp1.frequency.exponentialRampToValueAtTime(fEnd, startTime + dur);

    // Formant 2 (excited upper vocal vowel 'AAH / YEAH!')
    const bp2 = ctx.createBiquadFilter();
    bp2.type = 'bandpass';
    bp2.Q.setValueAtTime(1.8, startTime);
    bp2.frequency.setValueAtTime(fStart * 1.6, startTime);
    bp2.frequency.exponentialRampToValueAtTime(fPeak * 1.45, startTime + dur * 0.28);
    bp2.frequency.exponentialRampToValueAtTime(fEnd * 1.35, startTime + dur);

    const g = ctx.createGain();
    g.gain.setValueAtTime(0.001, startTime);
    g.gain.linearRampToValueAtTime(peakGain, startTime + attackTime);
    g.gain.setValueAtTime(peakGain * 0.92, startTime + dur * 0.42);
    g.gain.exponentialRampToValueAtTime(0.001, startTime + dur);

    src.connect(bp1).connect(g);
    src.connect(bp2).connect(g);
    g.connect(this.sfxGain);
    if (this.reverbSend) g.connect(this.reverbSend);
    src.start(startTime, Math.random() * 0.5, dur + 0.06);
  }

  _spawnApplauseClaps(ctx, startTime, count, spanSec, peakGain) {
    for (let i = 0; i < count; i++) {
      const t0 =
        startTime + (i / count) * spanSec + (Math.random() - 0.5) * 0.032;
      if (t0 < ctx.currentTime) continue;
      const src = ctx.createBufferSource();
      src.buffer = this._noiseBuffer;
      const bp = ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.setValueAtTime(1250 + Math.random() * 1150, t0);
      bp.Q.setValueAtTime(1.85, t0);

      const g = ctx.createGain();
      const env = Math.sin((i / Math.max(1, count - 1)) * Math.PI);
      const amp = peakGain * (0.55 + 0.45 * env);
      g.gain.setValueAtTime(0.001, t0);
      g.gain.linearRampToValueAtTime(amp, t0 + 0.003);
      g.gain.exponentialRampToValueAtTime(0.001, t0 + 0.028);
      src.connect(bp).connect(g).connect(this.sfxGain);
      src.start(t0, Math.random() * 0.8, 0.032);
    }
  }

  _spawnCrowdWhistle(ctx, startTime, dur, fStart, fEnd, peakGain) {
    const osc = ctx.createOscillator();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(fStart, startTime);
    osc.frequency.exponentialRampToValueAtTime(fEnd, startTime + dur * 0.65);
    osc.frequency.exponentialRampToValueAtTime(fEnd * 0.92, startTime + dur);

    const g = ctx.createGain();
    g.gain.setValueAtTime(0.001, startTime);
    g.gain.linearRampToValueAtTime(peakGain, startTime + 0.04);
    g.gain.exponentialRampToValueAtTime(0.0008, startTime + dur);

    osc.connect(g).connect(this.sfxGain);
    if (this.reverbSend) g.connect(this.reverbSend);
    osc.start(startTime);
    osc.stop(startTime + dur + 0.02);
  }

  announceScore(scoreText, { delayMs = 0, playChime = true } = {}) {
    if (this.muted || !scoreText) return;
    const text = String(scoreText).trim();
    const ctx = this._ensureContext();
    if (ctx && playChime) {
      const tBase = ctx.currentTime + delayMs / 1000;
      const notes = /game|match|deuce|win|nice|power|smash|set|perlawanan/i.test(text)
        ? [587.33, 739.99, 880]
        : [523.25, 659.25];
      notes.forEach((freq, idx) => {
        const t0 = tBase + idx * 0.065;
        const o1 = ctx.createOscillator();
        const o2 = ctx.createOscillator();
        o1.type = 'sine';
        o2.type = 'triangle';
        o2.detune.setValueAtTime(10, t0);
        o1.frequency.setValueAtTime(freq, t0);
        o2.frequency.setValueAtTime(freq, t0);
        const g = ctx.createGain();
        g.gain.setValueAtTime(0.001, t0);
        g.gain.linearRampToValueAtTime(0.055, t0 + 0.008);
        g.gain.exponentialRampToValueAtTime(0.0008, t0 + 0.24);
        o1.connect(g);
        o2.connect(g);
        g.connect(this.sfxGain);
        if (this.reverbSend) g.connect(this.reverbSend);
        o1.start(t0);
        o2.start(t0);
        o1.stop(t0 + 0.26);
        o2.stop(t0 + 0.26);
      });
    }
    this.playVoiceCallout(text, { delayMs, clearQueue: delayMs === 0 });
  }

  playVoiceCallout(rawKey, { delayMs = 0, clearQueue = false } = {}) {
    if (this.muted || !rawKey) return;
    const key = String(rawKey).trim().toLowerCase();
    if (clearQueue && this._voiceTimers.length > 0) {
      this._voiceTimers.forEach((id) => clearTimeout(id));
      this._voiceTimers = [];
    }
    const speakNow = async () => {
      if (this.muted) return;
      try {
        const blobUrl = await this._fetchTtsClipUrl(key);
        if (blobUrl && !this.muted) {
          if (this._activeVoiceAudio && !this._activeVoiceAudio.paused) {
            this._activeVoiceAudio.pause();
            this._activeVoiceAudio.currentTime = 0;
          }
          let audioEl = this.ttsAudioElements.get(blobUrl);
          if (!audioEl) {
            audioEl = new Audio(blobUrl);
            audioEl.preload = 'auto';
            this.ttsAudioElements.set(blobUrl, audioEl);
          }
          audioEl.currentTime = 0;
          audioEl.volume = Math.min(1, this.sfxVolume * 0.98);
          this._activeVoiceAudio = audioEl;
          await audioEl.play();
          return;
        }
      } catch {}
      this._speakMalayFallback(key);
    };

    if (delayMs > 0) {
      const timerId = setTimeout(speakNow, delayMs);
      this._voiceTimers.push(timerId);
    } else {
      speakNow();
    }
  }

  playUiClick() {
    if (this.muted) return;
    const ctx = this._ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(660, now);
    osc.frequency.exponentialRampToValueAtTime(920, now + 0.048);
    g.gain.setValueAtTime(0.001, now);
    g.gain.linearRampToValueAtTime(0.055, now + 0.004);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.052);
    osc.connect(g).connect(this.sfxGain);
    osc.start(now);
    osc.stop(now + 0.056);
  }
}

export default AudioEngine;
