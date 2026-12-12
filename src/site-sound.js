import './site-sound.css';

const storageKey = 'albatros-sound-muted';
const warVolume = 10 ** (2.5 / 20);
const labels = {
  cs: { sound: 'Zvuky webu', mute: 'Vypnout zvuky', unmute: 'Zapnout zvuky' },
  en: { sound: 'Site sounds', mute: 'Mute sounds', unmute: 'Enable sounds' },
};

export function startSiteSound(button, tickUrl, launchUrl, warUrl) {
  let muted = false;
  let language = document.documentElement.lang;
  let audio;
  let output;
  let tickSample;
  let tickRequest;
  let launchSample;
  let launchRequest;
  let warRequest;
  let warSource;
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
      warRequest ??= fetch(warUrl).then(response => {
        if (!response.ok) throw new Error('War alert sample unavailable');
        return response.arrayBuffer();
      }).then(bytes => audio.decodeAudioData(bytes)).catch(() => undefined);
      if (preview) return;
      if (pendingWarCue && audio.state === 'running' && !document.hidden) {
        const { expires } = pendingWarCue;
        pendingWarCue = undefined;
        if (Date.now() <= expires) void playWar();
      }
      launchRequest ??= fetch(launchUrl).then(response => {
        if (!response.ok) throw new Error('Launch sample unavailable');
        return response.arrayBuffer();
      }).then(bytes => audio.decodeAudioData(bytes)).then(buffer => { launchSample = buffer; })
        .catch(() => { /* Keep the reveal working if audio is unavailable. */ });
    } catch { /* Audio can be blocked by browser settings. */ }
  }

  async function playWar(preview = false) {
    const buffer = await warRequest;
    if (!buffer || (!preview && (muted || document.hidden)) || audio?.state !== 'running') return false;
    warSource?.stop();
    warSource = playSample(buffer, warVolume, preview);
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

  function playSample(buffer, volume, preview = false) {
    if (!buffer || (!preview && muted) || audio?.state !== 'running') return;
    const source = audio.createBufferSource();
    const gain = audio.createGain();
    source.buffer = buffer;
    gain.gain.value = volume;
    source.connect(gain);
    gain.connect(preview ? audio.destination : output);
    source.onended = () => {
      source.disconnect();
      gain.disconnect();
      if (warSource === source) warSource = undefined;
    };
    source.start();
    return source;
  }

  document.addEventListener('click', event => {
    if (!button.contains(event.target) && !event.target.closest('.war-preview')) void unlock();
  }, { capture: true });

  button.addEventListener('click', () => {
    muted = !muted && audio?.state === 'running';
    if (muted) {
      pendingWarCue = undefined;
      warSource?.stop();
      warSource = undefined;
    }
    if (output) output.gain.value = Number(!muted);
    try { localStorage.setItem(storageKey, String(muted)); } catch { /* Optional storage. */ }
    render();
    if (!muted) void unlock();
  });

  return {
    render,
    countdownTick,
    launchCue() { playSample(launchSample, .4); },
    warCue() {
      if (muted) return;
      if (audio?.state === 'running') void playWar();
      else pendingWarCue = { expires: Date.now() + 60_000 };
    },
    async previewWarCue() {
      pendingWarCue = undefined;
      await unlock(true);
      return playWar(true);
    },
  };
}
