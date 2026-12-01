// Frequency in Hz, duration in seconds, peak gain before the master volume.
const timbres = {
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
};

export function createSounds(context) {
  const master = context.createGain();
  master.connect(context.destination);
  const voices = new Map();

  function release(oscillator, envelope) {
    oscillator.onended = null;
    oscillator.disconnect();
    envelope.disconnect();
    voices.delete(oscillator);
  }

  function play(cue) {
    const tones = timbres[cue];
    if (!tones || voices.size + tones.length > 6) return;
    const now = context.currentTime;
    master.gain.value = .12;
    for (const [type, startHz, endHz, duration, peak] of tones) {
      const oscillator = context.createOscillator();
      const envelope = context.createGain();
      oscillator.type = type;
      oscillator.frequency.setValueAtTime(startHz, now);
      oscillator.frequency.exponentialRampToValueAtTime(endHz, now + duration);
      envelope.gain.setValueAtTime(.0001, now);
      envelope.gain.exponentialRampToValueAtTime(peak, now + .004);
      envelope.gain.exponentialRampToValueAtTime(.0001, now + duration);
      oscillator.connect(envelope);
      envelope.connect(master);
      voices.set(oscillator, envelope);
      oscillator.onended = () => release(oscillator, envelope);
      oscillator.start(now);
      oscillator.stop(now + duration);
    }
  }

  function silence() {
    master.gain.value = 0;
    for (const [oscillator, envelope] of voices) {
      oscillator.stop();
      release(oscillator, envelope);
    }
  }

  return {play, silence};
}
