import './site-sound.css';

const storageKey = 'albatros-sound-muted';
const escalationPitches = [370, 555];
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
  let pendingWarCue;
  try { muted = localStorage.getItem(storageKey) === 'true'; } catch { /* Optional storage. */ }

  function render(nextLanguage = language) {
    language = nextLanguage;
    const text = labels[language];
    button.hidden = !window.AudioContext;
    const enabled = !muted && audio?.state === 'running';
    button.setAttribute('aria-pressed', String(enabled));
    button.setAttribute('aria-label', text.sound);
    button.title = enabled ? text.mute : text.unmute;
  }

  async function unlock(preview = false) {
    if ((!preview && muted) || !window.AudioContext) return;
    try {
      if (!audio) {
        audio = new AudioContext();
        audio.addEventListener('statechange', () => render());
        output = audio.createGain();
        output.gain.value = Number(!muted);
        output.connect(audio.destination);
      }
      if (audio.state !== 'running') await audio.resume();
      render();
      if (preview) return;
      if (pendingWarCue && audio.state === 'running' && !document.hidden) {
        const { pitches, expires } = pendingWarCue;
        pendingWarCue = undefined;
        if (Date.now() <= expires) play(pitches, .15, .09);
      }
      launchRequest ??= fetch(launchUrl).then(response => {
        if (!response.ok) throw new Error('Launch sample unavailable');
        return response.arrayBuffer();
      }).then(bytes => audio.decodeAudioData(bytes)).then(buffer => { launchSample = buffer; })
        .catch(() => { /* Keep the reveal working if audio is unavailable. */ });
    } catch { /* Audio can be blocked by browser settings. */ }
  }

  function play(pitches, duration, volume, preview = false) {
    if ((!preview && muted) || audio?.state !== 'running') return false;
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
      note.connect(preview ? audio.destination : output);
      wave.start(time);
      wave.stop(time + duration);
    });
    return true;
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
    if (!button.contains(event.target) && !event.target.closest('.war-preview')) void unlock();
  }, { capture: true });

  button.addEventListener('click', () => {
    muted = !muted && audio?.state === 'running';
    if (muted) pendingWarCue = undefined;
    if (output) output.gain.value = Number(!muted);
    try { localStorage.setItem(storageKey, String(muted)); } catch { /* Optional storage. */ }
    render();
    if (!muted) void unlock();
  });

  return {
    render,
    countdownTick,
    launchCue() { playSample(launchSample, .4); },
    warCue(previous, next) {
      if (muted) return;
      const pitches = next < previous ? escalationPitches : [...escalationPitches].reverse();
      if (audio?.state === 'running') play(pitches, .15, .09);
      else pendingWarCue = { pitches, expires: Date.now() + 60_000 };
    },
    async previewWarCue() {
      pendingWarCue = undefined;
      await unlock(true);
      return play(escalationPitches, .15, .09, true);
    },
  };
}
