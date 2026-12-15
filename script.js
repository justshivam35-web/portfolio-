const toggle = document.querySelector('.menu-toggle');
const nav = document.querySelector('.nav');
toggle.addEventListener('click', () => {
  const open = nav.classList.toggle('open');
  toggle.setAttribute('aria-expanded', String(open));
  toggle.setAttribute('aria-label', open ? 'Close navigation' : 'Open navigation');
});
nav.querySelectorAll('a').forEach(link => link.addEventListener('click', () => {
  nav.classList.remove('open');
  toggle.setAttribute('aria-expanded', 'false');
}));

// Reveal each element separately as it enters the viewport.
const motionTargets = document.querySelectorAll(
  '.hero .eyebrow, .hero h1, .hero .explore, .hero .visual-card, ' +
  '.section-kicker, .approach h2, .approach-content .body-copy p, ' +
  '.work-heading h2, .work-heading p, .project-art, .project-info > *, ' +
  '.statement-label, .statement h2, .vertical-project-frame, .vertical-project .project-more, .about h2, .stamp, ' +
  '.about-content .body-copy > *, .stats > div, .services h2, ' +
  '.services-content > div:first-child > p, .service-details > label, ' +
  '.software-pill, .craft-tags span, .service-list a, .package-card, ' +
  '.custom-note, .contact > label, .contact h2, .big-cta, .availability, .social-links a'
);

motionTargets.forEach((element, index) => {
  element.classList.add('reveal-item');
  const siblings = Array.from(element.parentElement.children).filter(child => child.matches('.reveal-item'));
  element.style.setProperty('--reveal-delay', `${Math.min(siblings.indexOf(element) * 75, 300)}ms`);
});

if ('IntersectionObserver' in window) {
  const revealObserver = new IntersectionObserver((entries, observer) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('is-visible');
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12, rootMargin: '0px 0px -35px 0px' });
  motionTargets.forEach(element => revealObserver.observe(element));
} else {
  motionTargets.forEach(element => element.classList.add('is-visible'));
}

// A tiny pointer accent on mouse devices; the native cursor stays visible.
if (window.matchMedia('(hover: hover) and (pointer: fine)').matches && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
  const cursorOrb = document.createElement('span');
  cursorOrb.className = 'cursor-orb';
  cursorOrb.setAttribute('aria-hidden', 'true');
  document.body.appendChild(cursorOrb);
  window.addEventListener('pointermove', event => {
    cursorOrb.style.transform = `translate3d(${event.clientX}px, ${event.clientY}px, 0) translate(-50%, -50%)`;
  }, { passive: true });
  document.querySelectorAll('a, button, .craft-tags span').forEach(element => {
    element.addEventListener('pointerenter', () => cursorOrb.classList.add('is-hovering'));
    element.addEventListener('pointerleave', () => cursorOrb.classList.remove('is-hovering'));
  });
}


// Play the documentary YouTube video inside its own project card.
document.querySelectorAll('.documentary-video-card .documentary-play').forEach(button => {
  button.addEventListener('click', () => {
    const card = button.closest('.documentary-video-card');
    if (!card || card.querySelector('iframe')) return;

    const videoId = card.dataset.youtubeId;
    const frame = document.createElement('iframe');
    frame.className = 'documentary-embed';
    frame.src = `https://www.youtube.com/embed/${encodeURIComponent(videoId)}?autoplay=1&rel=0`;
    frame.title = 'Documentary video';
    frame.allow = 'accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share';
    frame.allowFullscreen = true;
    frame.referrerPolicy = 'strict-origin-when-cross-origin';
    frame.setAttribute('referrerpolicy', 'strict-origin-when-cross-origin');

    card.classList.add('is-playing');
    card.querySelector('.sun')?.remove();
    card.querySelector('small')?.remove();
    button.remove();
    card.appendChild(frame);
  });
});

// Play the first vertical YouTube Short inside its own 9:16 card.
document.querySelectorAll('.vertical-video-card .vertical-video-play').forEach(button => {
  button.addEventListener('click', () => {
    const card = button.closest('.vertical-video-card');
    if (!card || card.querySelector('iframe')) return;

    const videoId = card.dataset.youtubeId;
    const frame = document.createElement('iframe');
    frame.className = 'vertical-video-embed';
    frame.src = `https://www.youtube.com/embed/${encodeURIComponent(videoId)}?autoplay=1&rel=0`;
    frame.title = 'Vertical YouTube Short';
    frame.allow = 'accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share';
    frame.allowFullscreen = true;
    frame.referrerPolicy = 'strict-origin-when-cross-origin';
    frame.setAttribute('referrerpolicy', 'strict-origin-when-cross-origin');

    card.classList.add('is-playing');
    card.querySelector('.vertical-project-placeholder')?.remove();
    button.remove();
    card.appendChild(frame);
  });
});

// Generate a tiny UI-style click only after an actual control interaction.
let clickAudioContext;
document.addEventListener('click', event => {
  const control = event.target.closest('a, button, summary, input, select, textarea, [role="button"]');
  if (!control || control.disabled || control.getAttribute('aria-disabled') === 'true') return;

  const AudioContextClass = window.AudioContext || window.webkitAudioContext;
  if (!AudioContextClass) return;

  clickAudioContext ||= new AudioContextClass();
  if (clickAudioContext.state === 'suspended') clickAudioContext.resume();

  const now = clickAudioContext.currentTime;
  const makeTone = (frequency, endFrequency, volume, type, duration) => {
    const oscillator = clickAudioContext.createOscillator();
    const gain = clickAudioContext.createGain();
    oscillator.type = type;
    oscillator.frequency.setValueAtTime(frequency, now);
    oscillator.frequency.exponentialRampToValueAtTime(endFrequency, now + duration);
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(volume, now + 0.004);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
    oscillator.connect(gain);
    gain.connect(clickAudioContext.destination);
    oscillator.start(now);
    oscillator.stop(now + duration + 0.005);
  };
  makeTone(1250, 680, 0.055, 'sine', 0.045);
  makeTone(780, 520, 0.018, 'triangle', 0.035);
}, true);

// Allow the orbit to trigger its UI click sound with keyboard activation too.
document.querySelectorAll('.dot-orbit[role="button"]').forEach(orbit => {
  orbit.addEventListener('keydown', event => {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      orbit.click();
    }
  });
});
