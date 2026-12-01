// [waveform, start Hz, end Hz, duration (s), peak gain, optional onset delay (s)]
const timbres = {
  invalid: [
    ['sine', 365, 344, .07, .29],
    ['sine', 275, 246, .11, .22, .082],
  ],
  gallery: [
    ['noise', 1850, 600, .10, .18],
    ['triangle', 290, 170, .042, .22, .074],
  ],
  wheel: [
    ['triangle', 760, 190, .034, .52],
    ['sine', 132, 84, .055, .48],
  ],
  coin: [
    ['sine', 1170, 1135, .19, .46],
    ['sine', 1830, 1780, .12, .22],
    ['sine', 2860, 2770, .07, .09],
  ],
  pop: [
    ['sine', 540, 310, .074, .70],
  ],
  bioTitle: [
    ['sine', 440, 625, .21, .27],
  ],
  bioLines: [
    ['triangle', 540, 395, .74, .22],
    ['sine', 810, 595, .64, .08, .025],
  ],
  popup: [
    ['sine', 410, 810, .085, .42],
    ['triangle', 840, 920, .065, .12, .035],
  ],
  message: [
    ['sine', 690, 750, .10, .42],
    ['sine', 1030, 990, .15, .37, .078],
  ],
  swoosh: [
    ['noise', 1700, 440, .15, .50],
  ],
  send: [
    ['noise', 420, 2200, .20, .44],
    ['sine', 600, 1110, .135, .23, .055],
  ],
};

export function createSounds(context) {
  const master = context.createGain();
  master.connect(context.destination);
  const voices = new Map();
  let noise;

  function noiseSource() {
    if (!noise) {
      noise = context.createBuffer(1, Math.ceil(context.sampleRate * .25), context.sampleRate);
      const samples = noise.getChannelData(0);
      for (let i = 0; i < samples.length; i++) samples[i] = Math.random() * 2 - 1;
    }
    const source = context.createBufferSource();
    source.buffer = noise;
    return source;
  }

  function play(cue) {
    const tones = timbres[cue];
    if (!tones || voices.size + tones.length > 6) return;
    const now = context.currentTime;
    master.gain.value = .12;
    for (const [type, startHz, endHz, duration, peak, delay = 0] of tones) {
      const start = now + delay;
      const end = start + duration;
      const airy = type === 'noise';
      const source = airy ? noiseSource() : context.createOscillator();
      const tone = airy ? context.createBiquadFilter() : source;
      if (airy) source.connect(tone);
      tone.type = airy ? 'bandpass' : type;
      tone.frequency.setValueAtTime(startHz, start);
      tone.frequency.exponentialRampToValueAtTime(endHz, end);
      const envelope = context.createGain();
      envelope.gain.setValueAtTime(.0001, start);
      envelope.gain.exponentialRampToValueAtTime(peak, start + (airy ? .045 : .004));
      envelope.gain.exponentialRampToValueAtTime(.0001, end);
      tone.connect(envelope);
      envelope.connect(master);
      const release = () => {
        source.onended = null;
        if (airy) source.disconnect();
        tone.disconnect();
        envelope.disconnect();
        voices.delete(source);
      };
      voices.set(source, release);
      source.onended = release;
      source.start(start);
      source.stop(end);
    }
  }

  function silence() {
    master.gain.value = 0;
    for (const [source, release] of voices) {
      source.stop();
      release();
    }
  }

  return {play, silence};
}
