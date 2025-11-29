// Advanced Synthesizer for 8-bit Sound Effects & Music
class AudioService {
  private ctx: AudioContext | null = null;
  private isMuted: boolean = false;
  
  // Music State
  private bgmNodes: AudioScheduledSourceNode[] = [];
  private nextNoteTime: number = 0;
  private currentNote: number = 0;
  private timerID: number | null = null;
  private currentTrack: 'menu' | 'battle' | null = null;

  init() {
    if (!this.ctx) {
      this.ctx = new (window.AudioContext || (window as any).webkitAudioContext)();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
  }

  toggleMute() {
    this.isMuted = !this.isMuted;
    if (this.isMuted) {
      this.stopBGM();
    } else {
      if (this.currentTrack === 'menu') this.startMenuBGM();
      if (this.currentTrack === 'battle') this.startBattleBGM();
    }
    return this.isMuted;
  }

  getMuteStatus() {
    return this.isMuted;
  }

  // --- Sound Effects ---

  playAttackSound() {
    if (this.isMuted || !this.ctx) return;
    const t = this.ctx.currentTime;

    // 1. Whoosh (Noise)
    const bufferSize = this.ctx.sampleRate * 0.1;
    const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) data[i] = Math.random() * 2 - 1;
    
    const noise = this.ctx.createBufferSource();
    noise.buffer = buffer;
    const noiseFilter = this.ctx.createBiquadFilter();
    noiseFilter.type = 'bandpass';
    noiseFilter.frequency.value = 800;
    const noiseGain = this.ctx.createGain();
    noiseGain.gain.setValueAtTime(0.1, t);
    noiseGain.gain.exponentialRampToValueAtTime(0.01, t + 0.1);
    
    noise.connect(noiseFilter);
    noiseFilter.connect(noiseGain);
    noiseGain.connect(this.ctx.destination);
    noise.start(t);

    // 2. Strike Tone (Square)
    const osc = this.ctx.createOscillator();
    osc.type = 'square';
    osc.frequency.setValueAtTime(150, t);
    osc.frequency.exponentialRampToValueAtTime(40, t + 0.15);
    
    const oscGain = this.ctx.createGain();
    oscGain.gain.setValueAtTime(0.1, t);
    oscGain.gain.exponentialRampToValueAtTime(0.001, t + 0.15);
    
    osc.connect(oscGain);
    oscGain.connect(this.ctx.destination);
    osc.start(t);
    osc.stop(t + 0.2);
  }

  playHitSound() {
    if (this.isMuted || !this.ctx) return;
    const t = this.ctx.currentTime;

    // Heavy Impact Noise
    const bufferSize = this.ctx.sampleRate * 0.3;
    const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) data[i] = Math.random() * 2 - 1;

    const noise = this.ctx.createBufferSource();
    noise.buffer = buffer;
    
    const filter = this.ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(800, t);
    filter.frequency.linearRampToValueAtTime(100, t + 0.2);

    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(0.3, t);
    gain.gain.exponentialRampToValueAtTime(0.01, t + 0.2);

    noise.connect(filter);
    filter.connect(gain);
    gain.connect(this.ctx.destination);

    noise.start(t);
  }

  playVictorySound() {
    if (this.isMuted || !this.ctx) return;
    // Don't stop BGM completely, maybe dim it? For now, we interrupt.
    this.stopBGM(); 
    
    const now = this.ctx.currentTime;
    // Victory Fanfare: G4 C5 E5 G5 C6 E6 C6
    const notes = [392.00, 523.25, 659.25, 783.99, 1046.50, 1318.51, 1046.50]; 
    const timing = [0, 0.15, 0.3, 0.45, 0.6, 0.75, 1.0];

    notes.forEach((freq, i) => {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'square';
      osc.frequency.value = freq;
      
      const t = now + timing[i];
      const dur = 0.1;
      
      gain.gain.setValueAtTime(0.1, t);
      gain.gain.exponentialRampToValueAtTime(0.01, t + dur);
      
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(t);
      osc.stop(t + dur);
    });
  }

  playLevelUpSound() {
    if (this.isMuted || !this.ctx) return;
    const now = this.ctx.currentTime;
    // Ascending arpeggio
    const notes = [523.25, 659.25, 783.99, 1046.50];
    notes.forEach((freq, i) => {
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.value = freq;
        const t = now + i * 0.1;
        gain.gain.setValueAtTime(0.1, t);
        gain.gain.linearRampToValueAtTime(0, t + 0.2);
        osc.connect(gain);
        gain.connect(this.ctx.destination);
        osc.start(t);
        osc.stop(t + 0.2);
    });
  }

  playDefeatSound() {
    if (this.isMuted || !this.ctx) return;
    this.stopBGM();

    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(300, now);
    osc.frequency.linearRampToValueAtTime(50, now + 1.5); // Slow slide down
    
    gain.gain.setValueAtTime(0.1, now);
    gain.gain.linearRampToValueAtTime(0, now + 1.5);
    
    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start(now);
    osc.stop(now + 1.5);
  }

  // --- Background Music Scheduler ---

  startMenuBGM() {
    this.currentTrack = 'menu';
    if (this.isMuted || !this.ctx) return;
    this.stopBGM(false); // Clear previous intervals but keep track state

    const tempo = 120;
    const secondsPerBeat = 60.0 / tempo;
    this.nextNoteTime = this.ctx.currentTime;
    this.timerID = window.setInterval(() => this.scheduler(this.playMenuNote.bind(this), secondsPerBeat), 25);
  }

  startBattleBGM() {
    this.currentTrack = 'battle';
    if (this.isMuted || !this.ctx) return;
    this.stopBGM(false);

    const tempo = 150;
    const secondsPerBeat = 60.0 / tempo;
    this.nextNoteTime = this.ctx.currentTime;
    this.timerID = window.setInterval(() => this.scheduler(this.playBattleNote.bind(this), secondsPerBeat), 25);
  }

  stopBGM(clearTrack = true) {
    if (this.timerID) {
      window.clearInterval(this.timerID);
      this.timerID = null;
    }
    if (clearTrack) this.currentTrack = null;
    this.currentNote = 0;
  }

  private scheduler(playCallback: () => void, scheduleAheadTime: number) {
    if (!this.ctx) return;
    while (this.nextNoteTime < this.ctx.currentTime + 0.1) {
        playCallback();
        this.nextNoteTime += 0.25; // 16th notes approx
        this.currentNote++;
    }
  }

  private playMenuNote() {
    if (!this.ctx) return;
    // Simple happy sequence
    const sequence = [
        392.00, null, 523.25, 659.25, 
        783.99, null, 659.25, 523.25
    ];
    const freq = sequence[this.currentNote % sequence.length];
    
    if (freq) {
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = 'sine';
        osc.frequency.value = freq;
        gain.gain.setValueAtTime(0.05, this.nextNoteTime);
        gain.gain.exponentialRampToValueAtTime(0.001, this.nextNoteTime + 0.2);
        osc.connect(gain);
        gain.connect(this.ctx.destination);
        osc.start(this.nextNoteTime);
        osc.stop(this.nextNoteTime + 0.2);
    }
  }

  private playBattleNote() {
    if (!this.ctx) return;
    // Driving bass line
    const sequence = [
        110, 110, 146.83, 110, 
        110, 110, 164.81, 146.83
    ];
    const freq = sequence[this.currentNote % sequence.length];

    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    
    // Use sawtooth for grittier battle sound
    osc.type = 'sawtooth';
    osc.frequency.value = freq;
    
    // Add low pass filter for bass sound
    const filter = this.ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 400;

    gain.gain.setValueAtTime(0.05, this.nextNoteTime);
    gain.gain.exponentialRampToValueAtTime(0.001, this.nextNoteTime + 0.15);

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(this.ctx.destination);
    
    osc.start(this.nextNoteTime);
    osc.stop(this.nextNoteTime + 0.2);
  }
}

export const audioService = new AudioService();
