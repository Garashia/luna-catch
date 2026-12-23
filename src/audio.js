// Every sound is synthesized locally. Call unlock() from a user interaction.
export function createAudio() {
  let ctx, master, drive, rotor, overtone;
  let enabled = true,
    speed = 0;

  function oscillator(type, hz, destination) {
    const osc = ctx.createOscillator();
    osc.type = type;
    osc.frequency.value = hz;
    osc.connect(destination);
    return osc;
  }

  function unlock() {
    if (!enabled) return;
    if (!ctx) {
      const Audio = globalThis.AudioContext || globalThis.webkitAudioContext;
      if (!Audio) return;
      try {
        ctx = new Audio();
      } catch {
        return;
      }
      master = ctx.createGain();
      master.gain.value = 0.66;
      master.connect(ctx.destination);
      drive = ctx.createGain();
      drive.gain.value = 0;
      drive.connect(master);
      rotor = oscillator('triangle', 86, drive);
      overtone = oscillator('sine', 174, drive);
      rotor.start();
      overtone.start();
    }
    if (ctx.state !== 'running') ctx.resume().catch(() => {});
  }

  function enable(value) {
    const wasEnabled = enabled;
    enabled = Boolean(value);
    if (enabled && !wasEnabled) unlock();
    if (!ctx) return;
    if (!enabled) motor(0);
    master.gain.setTargetAtTime(enabled ? 0.66 : 0, ctx.currentTime, 0.008);
  }

  function motor(value) {
    if (!ctx) return;
    const next = enabled ? Math.min(1, Math.max(0, value || 0)) : 0;
    if (next === speed || (next && Math.abs(next - speed) < 0.01)) return;
    speed = next;
    const t = ctx.currentTime;
    const hz = 86 + 83 * speed;
    rotor.frequency.setTargetAtTime(hz, t, 0.045);
    overtone.frequency.setTargetAtTime(2 * hz + 5, t, 0.052);
    drive.gain.setTargetAtTime(0.038 * speed, t, speed ? 0.025 : 0.045);
  }

  function tone(hz, endHz, length, delay, level, type = 'sine') {
    const t = ctx.currentTime + delay;
    const envelope = ctx.createGain();
    envelope.connect(master);
    const osc = oscillator(type, hz, envelope);
    osc.frequency.setValueAtTime(hz, t);
    osc.frequency.exponentialRampToValueAtTime(endHz, t + length * 0.75);
    envelope.gain.setValueAtTime(0, t);
    envelope.gain.linearRampToValueAtTime(level, t + 0.007);
    envelope.gain.exponentialRampToValueAtTime(0.0001, t + length);
    osc.onended = () => {
      osc.disconnect();
      envelope.disconnect();
    };
    osc.start(t);
    osc.stop(t + length);
  }

  // A short, slightly sharp partial gives each ceramic bell its initial ping.
  function bells(notes, gap, sustain = 0.32) {
    notes.forEach((hz, i) => {
      const t = i * gap;
      tone(hz, hz, sustain, t, 0.16);
      tone(hz * 2.017, hz * 2, 0.1, t, 0.038);
    });
  }

  function play(key) {
    if (!enabled || !ctx) return;
    switch (key) {
      case 'tap':
        tone(620, 910, 0.1, 0, 0.13);
        break;
      case 'dice':
        bells([784, 988, 1175, 1568], 0.042, 0.21);
        break;
      case 'drop':
        tone(500, 155, 0.62, 0, 0.13, 'triangle');
        tone(760, 245, 0.52, 0.065, 0.052);
        break;
      case 'close':
        tone(440, 140, 0.08, 0, 0.17, 'triangle');
        tone(620, 230, 0.12, 0.23, 0.16, 'triangle');
        break;
      case 'grab':
        bells([659, 988], 0.085);
        break;
      case 'slip':
        tone(720, 185, 0.34, 0, 0.14);
        break;
      case 'miss':
        bells([494, 392], 0.135, 0.27);
        break;
      case 'win':
        bells([659, 784, 988, 1175, 1568], 0.093, 0.64);
        break;
      case 'ready':
        tone(784, 988, 0.18, 0, 0.07);
        break;
    }
  }

  return { unlock, enable, play, motor };
}
