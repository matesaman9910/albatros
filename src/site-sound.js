import './site-sound.css';

const storageKey = 'albatros-sound-muted';
const labels = {
  cs: { sound: 'Zvuky webu', mute: 'Vypnout zvuky', unmute: 'Zapnout zvuky' },
  en: { sound: 'Site sounds', mute: 'Mute sounds', unmute: 'Enable sounds' },
};

export function startSiteSound(button, tickUrl, launchUrl) {
  let muted = false;
  let language = document.documentElement.lang;
  let audio;
  let output;
  let tickSample;
  let tickRequest;
  let launchSample;
  let launchRequest;
  try { muted = localStorage.getItem(storageKey) === 'true'; } catch { /* Optional storage. */ }

  function render(nextLanguage = language) {
    language = nextLanguage;
    const text = labels[language];
    button.hidden = !window.AudioContext;
    button.setAttribute('aria-pressed', String(!muted));
    button.setAttribute('aria-label', text.sound);
    button.title = muted ? text.unmute : text.mute;
  }

  async function unlock() {
    if (muted || !window.AudioContext) return;
    try {
      if (!audio) {
        audio = new AudioContext();
        output = audio.createGain();
        output.connect(audio.destination);
      }
      if (audio.state !== 'running') await audio.resume();
      launchRequest ??= fetch(launchUrl).then(response => {
        if (!response.ok) throw new Error('Launch sample unavailable');
        return response.arrayBuffer();
      }).then(bytes => audio.decodeAudioData(bytes)).then(buffer => { launchSample = buffer; })
        .catch(() => { /* Keep the reveal working if audio is unavailable. */ });
    } catch { /* Audio can be blocked by browser settings. */ }
  }

  function play(pitches, duration, volume) {
    if (muted || audio?.state !== 'running') return;
    const now = audio.currentTime;
    pitches.forEach((pitch, index) => {
      const time = now + index * (duration + .015);
      const wave = audio.createOscillator();
      const note = audio.createGain();
      wave.frequency.value = pitch;
      note.gain.setValueAtTime(0, time);
      note.gain.linearRampToValueAtTime(volume, time + duration * .2);
      note.gain.linearRampToValueAtTime(0, time + duration);
      wave.connect(note);
      note.connect(output);
      wave.start(time);
      wave.stop(time + duration);
    });
  }

  function countdownTick() {
    if (muted || audio?.state !== 'running') return;
    if (!tickSample) {
      tickRequest ??= fetch(tickUrl).then(response => {
        if (!response.ok) throw new Error('Clock sample unavailable');
        return response.arrayBuffer();
      }).then(bytes => audio.decodeAudioData(bytes)).then(buffer => { tickSample = buffer; })
        .catch(() => { /* Keep the countdown working if audio is unavailable. */ });
      return;
    }
    playSample(tickSample, 1);
  }

  function playSample(buffer, volume) {
    if (!buffer || muted || audio?.state !== 'running') return;
    const source = audio.createBufferSource();
    const gain = audio.createGain();
    source.buffer = buffer;
    gain.gain.value = volume;
    source.connect(gain);
    gain.connect(output);
    source.onended = () => {
      source.disconnect();
      gain.disconnect();
    };
    source.start();
  }

  document.addEventListener('click', event => {
    if (!button.contains(event.target)) void unlock();
  }, { capture: true });

  button.addEventListener('click', () => {
    muted = !muted;
    if (output) output.gain.value = Number(!muted);
    try { localStorage.setItem(storageKey, String(muted)); } catch { /* Optional storage. */ }
    render();
    if (!muted) void unlock();
  });

  return {
    render,
    countdownTick,
    launchCue() { playSample(launchSample, .4); },
    warCue(previous, next) { play(next < previous ? [370, 555] : [555, 370], .15, .055); },
  };
}
