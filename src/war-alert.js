import './war-alert.css';

const exerciseCodes = ['', 'Cocked Pistol', 'Fast Pace', 'Round House', 'Double Take', 'Fade Out'];
const words = {
  cs: {
    title: 'Riziko války na serveru', close: 'Zavřít', conflict: 'Zobrazit záznam konfliktu',
    preview: 'Přehrát zvuk výstrahy', unavailable: 'Zvuk se nepodařilo přehrát.',
    levels: ['', 'Rozsáhlá válka', 'Vysoké riziko širší války', 'Zvýšené riziko konfliktu', 'Rostoucí napětí', 'Klid'],
    meanings: [
      '', 'Na serveru probíhá rozsáhlá válka, která zasahuje více skupin, států nebo území.',
      'Hrozí širší válka. Mezi některými skupinami už může probíhat boj a konflikt se může rozšířit.',
      'Vážné spory nebo místní střety zvyšují riziko, že se do konfliktu zapojí další skupiny.',
      'Mezi skupinami roste napětí. Riziko širší války je zatím nízké.',
      'Mezi skupinami panuje klid a riziko širší války je nízké.',
    ],
  },
  en: {
    title: 'Server war risk', close: 'Close', conflict: 'View conflict record',
    preview: 'Play alert sound', unavailable: 'The alert sound could not play.',
    levels: ['', 'Major war underway', 'High risk of wider war', 'Elevated conflict risk', 'Rising tensions', 'Calm'],
    meanings: [
      '', 'A major war is underway and affects multiple groups, states, or territories on the server.',
      'A wider war is likely. Some groups may already be fighting, and the conflict could spread.',
      'Serious disputes or local clashes raise the risk of other groups joining the conflict.',
      'Tensions between groups are rising. The risk of wider war is still low.',
      'Relations between groups are calm and the risk of wider war is low.',
    ],
  },
};

function validStatus(value) {
  return value && Number.isInteger(value.level) && value.level >= 1 && value.level <= 5 &&
    (value.updatedAt === null || (typeof value.updatedAt === 'string' && Number.isFinite(Date.parse(value.updatedAt)))) &&
    typeof value.reason?.cs === 'string' && typeof value.reason?.en === 'string' &&
    (value.conflictId === null || (typeof value.conflictId === 'string' && /^[A-Z0-9-]+$/.test(value.conflictId)));
}

export function startWarAlert(endpoint, cue, previewCue) {
  const button = document.querySelector('#war-alert');
  const dialog = document.querySelector('#war-details');
  const cells = [...button.querySelectorAll('[data-level]')];
  const detailScale = dialog.querySelector('.war-detail-scale');
  const detailCells = cells.map(cell => {
    const control = document.createElement('button');
    control.type = 'button';
    control.dataset.level = cell.dataset.level;
    control.textContent = cell.textContent;
    return control;
  });
  detailScale.append(...detailCells);
  const scaleCells = [...cells, ...detailCells];
  const announcement = button.querySelector('[role="status"]');
  const pill = button.querySelector('.war-pill');
  const pillLevel = pill.querySelector('.war-pill-level');
  const pillStatus = pill.querySelector('.war-pill-status');
  const detailLevel = dialog.querySelector('.war-detail-level');
  const heading = dialog.querySelector('.war-heading');
  const meaning = dialog.querySelector('.war-meaning');
  const updated = dialog.querySelector('time');
  const link = dialog.querySelector('.war-link');
  const close = dialog.querySelector('.war-close');
  const preview = dialog.querySelector('.war-preview');
  const previewStatus = dialog.querySelector('.war-preview-status');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  let language = document.documentElement.lang;
  let status;
  let reading = false;
  let selectedLevel;
  let hoveredLevel;

  function showMeaning(level = hoveredLevel ?? selectedLevel ?? status.level) {
    const text = words[language];
    const description = 'DEFCON ' + level + ' · ' + exerciseCodes[level] + ' — ' + text.meanings[level];
    if (meaning.textContent !== description) meaning.textContent = description;
  }

  function render(nextLanguage = language) {
    language = nextLanguage;
    if (!status) return;
    const text = words[language];
    const { level, updatedAt, conflictId } = status;
    const levelName = exerciseCodes[level];
    const summary = 'DEFCON ' + level + ' · ' + levelName;
    button.hidden = false;
    button.dataset.level = dialog.dataset.level = level;
    if (announcement.textContent !== summary) announcement.textContent = summary;
    button.title = summary;
    pillLevel.textContent = detailLevel.textContent = level;
    pillStatus.textContent = levelName;
    heading.textContent = levelName + ' · ' + text.levels[level];
    heading.setAttribute('aria-label', text.title + ' ' + level + ' · ' + levelName);
    for (const cell of scaleCells) {
      const step = Number(cell.dataset.level);
      cell.title = exerciseCodes[step] + ' — ' + text.meanings[step];
      if (cell instanceof HTMLButtonElement) {
        cell.setAttribute('aria-label', 'DEFCON ' + step + ' · ' + exerciseCodes[step]);
        if (step === level) cell.setAttribute('aria-current', 'true');
        else cell.removeAttribute('aria-current');
      }
      cell.classList.toggle('active', step === level);
    }
    close.setAttribute('aria-label', text.close);
    preview.textContent = text.preview;
    showMeaning();
    updated.hidden = updatedAt === null;
    if (updatedAt) {
      updated.dateTime = updatedAt;
      updated.textContent = new Intl.DateTimeFormat(language, {
        dateStyle: 'medium', timeStyle: 'short', timeZone: 'Europe/Prague',
      }).format(new Date(updatedAt)) + ' · ' + (language === 'cs' ? 'Praha' : 'Prague');
    }
    link.hidden = conflictId === null;
    if (conflictId) link.href = '#conflicts/' + conflictId;
    link.textContent = text.conflict;
  }

  async function refresh() {
    if (reading || document.hidden) return;
    reading = true;
    try {
      const response = await fetch(endpoint, { cache: 'no-store', signal: AbortSignal.timeout(8000) });
      if (!response.ok) return;
      const next = await response.json();
      if (!validStatus(next)) return;
      const previous = status?.level;
      status = next;
      render();
      if (previous === undefined || previous === next.level || document.hidden) return;
      if (!reduced.matches) {
        const direction = Math.sign(next.level - previous);
        for (let level = previous + direction; level !== next.level + direction; level += direction) {
          for (const cell of scaleCells.filter(cell => Number(cell.dataset.level) === level)) {
            cell.animate([{ boxShadow: 'none' }, { boxShadow: 'inset 0 0 1rem var(--war-tone)' }, { boxShadow: 'none' }], {
              duration: 370, delay: (Math.abs(level - previous) - 1) * 100,
            });
          }
        }
        pill.animate([{ opacity: .48 }, { opacity: 1 }], { duration: 430 });
      }
      cue(previous, next.level);
    } catch { /* Keep the last valid status if the request fails. */ }
    finally { reading = false; }
  }

  for (const cell of detailCells) {
    const level = Number(cell.dataset.level);
    cell.addEventListener('pointerenter', () => {
      hoveredLevel = level;
      showMeaning();
    });
    cell.addEventListener('pointerleave', () => {
      hoveredLevel = undefined;
      showMeaning();
    });
    cell.addEventListener('focus', () => showMeaning(level));
    cell.addEventListener('blur', () => showMeaning());
    cell.addEventListener('click', () => {
      selectedLevel = level;
      showMeaning(level);
    });
  }
  button.addEventListener('click', () => {
    selectedLevel = hoveredLevel = undefined;
    showMeaning();
    dialog.showModal();
  });
  preview.addEventListener('click', async () => {
    previewStatus.textContent = '';
    if (!await previewCue()) previewStatus.textContent = words[language].unavailable;
  });
  link.addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', event => { if (event.target === dialog) dialog.close(); });
  document.addEventListener('visibilitychange', refresh);
  window.setInterval(refresh, 30_000);
  void refresh();
  return render;
}
