export {};
const slides = [...document.querySelectorAll<HTMLElement>('[data-slide]')];
const controls = document.querySelector<HTMLElement>('.display-controls');
const pause = document.querySelector<HTMLButtonElement>('[data-display-pause]');
const status = document.querySelector<HTMLElement>('[data-display-status]');
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
if (slides.length && controls && pause && status) {
  let index = -1;
  let paused = reduced.matches;
  let remaining = 10000;
  let lastTick = performance.now();
  let hideTimer: ReturnType<typeof setTimeout>;
  let transitions: Animation[] = [];
  const countdown = document.querySelector<HTMLElement>('[data-countdown]')!;
  const progress =
    document.querySelector<HTMLProgressElement>('[data-progress]')!;
  const nextLabel = document.querySelector<HTMLElement>('[data-up-next]')!;
  const clockState = document.querySelector<HTMLElement>('[data-clock-state]')!;
  const duration = () => Number(slides[index]?.dataset.duration || 18) * 1000;
  function updateClock() {
    countdown.textContent = String(Math.ceil(remaining / 1000));
    progress.value = Math.max(0, Math.min(1, 1 - remaining / duration()));
    progress.setAttribute(
      'aria-valuetext',
      `${Math.ceil(remaining / 1000)} seconds until ${nextLabel.textContent}`,
    );
    clockState.textContent = paused
      ? 'Paused'
      : document.hidden
        ? 'Waiting for screen'
        : 'Autoplay';
  }
  function show(next: number) {
    const previous = index;
    transitions.forEach((a) => a.cancel());
    transitions = [];
    index = (next + slides.length) % slides.length;
    const tile =
      previous >= 0 && slides[previous].dataset.kind === 'overview'
        ? slides[previous]
            .querySelector<HTMLElement>(
              `[data-overview-project="${slides[index].dataset.project}"] img`,
            )
            ?.getBoundingClientRect()
        : null;
    slides.forEach((slide, i) => {
      slide.hidden = i !== index;
      slide.inert = i !== index;
      slide.classList.toggle('is-current', i === index);
      slide.classList.remove('is-leaving');
      slide.setAttribute('aria-hidden', String(i !== index));
    });
    const incoming = slides[index];
    if (previous >= 0 && previous !== index && !reduced.matches && !paused) {
      const outgoing = slides[previous];
      outgoing.hidden = false;
      outgoing.classList.add('is-leaving');
      const poster = incoming.dataset.kind === 'poster';
      const exit = outgoing.animate(
        [
          { opacity: 1, transform: 'scale(1)' },
          {
            opacity: 0,
            transform: poster
              ? 'translateX(-18%) scale(.94)'
              : 'scale(.82) translateY(-24px)',
          },
        ],
        {
          duration: 1000,
          easing: 'cubic-bezier(.65,0,.35,1)',
          fill: 'forwards',
        },
      );
      const enter = incoming.animate(
        [
          {
            opacity: 0,
            transform: poster
              ? 'translateX(35%)'
              : 'translateY(45px) scale(1.08)',
            clipPath: poster ? 'inset(0 0 0 100%)' : 'inset(0)',
          },
          {
            opacity: 1,
            transform: 'translateX(0) scale(1)',
            clipPath: 'inset(0)',
          },
        ],
        { duration: 1200, easing: 'cubic-bezier(.16,1,.3,1)' },
      );
      transitions.push(exit, enter);
      const art = incoming.querySelector<HTMLElement>('.spotlight-body img');
      if (tile && art) {
        const box = art.getBoundingClientRect();
        const scale = Math.min(
          tile.width / box.width,
          tile.height / box.height,
        );
        transitions.push(
          art.animate(
            [
              {
                transformOrigin: '0 0',
                transform: `translate(${tile.left - box.left}px,${tile.top - box.top}px) scale(${scale})`,
                opacity: 0.5,
              },
              {
                transformOrigin: '0 0',
                transform: 'translate(0,0) scale(1)',
                opacity: 1,
              },
            ],
            { duration: 1400, easing: 'cubic-bezier(.16,1,.3,1)' },
          ),
        );
      }
      exit.finished
        .then(() => {
          if (index !== previous) {
            outgoing.hidden = true;
            outgoing.classList.remove('is-leaving');
          }
          exit.cancel();
        })
        .catch(() => {});
    }
    if (!reduced.matches && !paused) {
      incoming
        .querySelectorAll<HTMLElement>('.title-word')
        .forEach((word, i) => {
          transitions.push(
            word.animate(
              [
                { opacity: 0, transform: 'translateY(55px) rotate(5deg)' },
                { opacity: 1, transform: 'translateY(0) rotate(0deg)' },
              ],
              {
                duration: 900,
                delay: 250 + Math.min(i, 12) * 70,
                easing: 'cubic-bezier(.16,1,.3,1)',
                fill: 'backwards',
              },
            ),
          );
        });
    }
    remaining = duration();
    lastTick = performance.now();
    nextLabel.textContent =
      slides[(index + 1) % slides.length].dataset.label || 'Next project';
    status!.textContent = `${index + 1} / ${slides.length} · ${incoming.dataset.label}`;
    updateClock();
  }
  function setPaused(value: boolean) {
    paused = value;
    pause!.textContent = paused ? 'Play' : 'Pause';
    document.body.classList.toggle('display-paused', paused);
    lastTick = performance.now();
    if (paused) transitions.forEach((a) => a.finish());
    updateClock();
  }
  function revealControls() {
    document.body.classList.add('controls-visible');
    clearTimeout(hideTimer);
    hideTimer = setTimeout(
      () => document.body.classList.remove('controls-visible'),
      4500,
    );
  }
  controls.hidden = false;
  document.querySelector<HTMLElement>('[data-clock]')!.hidden = false;
  document.body.classList.add('display-ready');
  show(0);
  setPaused(paused);
  revealControls();
  setInterval(() => {
    const now = performance.now();
    const elapsed = now - lastTick;
    lastTick = now;
    if (!paused && !document.hidden) {
      remaining = Math.max(0, remaining - elapsed);
      if (remaining === 0) show(index + 1);
      else updateClock();
    }
  }, 100);
  pause.addEventListener('click', () => setPaused(!paused));
  const move = (offset: number) => {
    show(index + offset);
    revealControls();
  };
  document
    .querySelector('[data-display-next]')
    ?.addEventListener('click', () => move(1));
  document
    .querySelector('[data-display-prev]')
    ?.addEventListener('click', () => move(-1));
  document
    .querySelector('[data-display-home]')
    ?.addEventListener('click', () => {
      show(0);
      revealControls();
    });
  const full = document.querySelector<HTMLButtonElement>(
    '[data-display-fullscreen]',
  );
  if (full) {
    full.hidden = !document.fullscreenEnabled;
    full.addEventListener('click', async () => {
      try {
        if (document.fullscreenElement) await document.exitFullscreen();
        else await document.documentElement.requestFullscreen();
      } catch {
        status!.textContent =
          'Fullscreen unavailable. Use your browser’s fullscreen command.';
      }
    });
    document.addEventListener(
      'fullscreenchange',
      () =>
        (full.textContent = document.fullscreenElement
          ? 'Exit fullscreen'
          : 'Fullscreen'),
    );
  }
  document.addEventListener('keydown', (e) => {
    revealControls();
    if ((e.target as HTMLElement).closest('button,a,input,select,textarea'))
      return;
    if (e.key === 'ArrowRight') {
      e.preventDefault();
      move(1);
    }
    if (e.key === 'ArrowLeft') {
      e.preventDefault();
      move(-1);
    }
    if (e.key === ' ') {
      e.preventDefault();
      setPaused(!paused);
    }
  });
  document.addEventListener('pointermove', revealControls);
  document.addEventListener('focusin', revealControls);
  document.addEventListener('visibilitychange', () => {
    lastTick = performance.now();
    document.body.classList.toggle('display-background', document.hidden);
    transitions.forEach((a) => {
      if (document.hidden) a.pause();
      else if (!paused && a.playState === 'paused') a.play();
    });
    updateClock();
  });
  reduced.addEventListener('change', () => {
    if (reduced.matches) setPaused(true);
  });
}
