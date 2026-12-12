export function timeRemaining(startsAt, now) {
  const total = Math.max(0, Math.ceil((Date.parse(startsAt) - now) / 1000));
  return {
    days: Math.floor(total / 86400),
    hours: Math.floor(total / 3600) % 24,
    minutes: Math.floor(total / 60) % 60,
    seconds: total % 60,
  };
}

export function wireEventCountdowns(container, { onElapsed, onTick, onStart } = {}) {
  const events = [...container.querySelectorAll('[data-event-start]')].map(card => ({
    card,
    startsAt: card.dataset.eventStart,
    countdown: card.querySelector('[data-countdown]'),
    elapsed: card.querySelector('[data-elapsed]'),
    audible: card.hasAttribute('data-event-sound'),
  }));
  function tick(playTick) {
    const now = Date.now();
    let pending = false;
    let audible = false;
    for (const event of events) {
      const { startsAt, countdown, elapsed } = event;
      const started = Date.parse(startsAt) <= now;
      countdown.hidden = started;
      if (elapsed) elapsed.hidden = !started;
      if (started) {
        if (event.wasPending) {
          event.wasPending = false;
          onStart?.(event.card);
        }
        continue;
      }
      event.wasPending = true;
      pending = true;
      const remaining = timeRemaining(startsAt, now);
      if (event.audible && event.seconds !== remaining.seconds) audible = true;
      event.seconds = remaining.seconds;
      for (const [unit, value] of Object.entries(remaining)) {
        countdown.querySelector('[data-unit="' + unit + '"]').textContent = String(value).padStart(2, '0');
      }
    }
    if (playTick && audible && !document.hidden) onTick?.();
    return pending;
  }
  let timer;
  const update = () => {
    if (tick(timer !== undefined)) timer = window.setTimeout(update, 1000 - Date.now() % 1000);
    else if (onElapsed) timer = window.setTimeout(onElapsed, 0);
  };
  update();
  return () => window.clearTimeout(timer);
}
