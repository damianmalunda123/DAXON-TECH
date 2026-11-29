/* ============ DAXON Tech — interactions ============ */

/* Image fallbacks (hero.png / hero.PNG, logo.jpeg / logo.jpg) */
document.querySelectorAll('img[data-fallback]').forEach(img => {
  img.addEventListener('error', () => {
    const fb = img.dataset.fallback;
    if (fb) { img.dataset.fallback = ''; img.src = fb; }
  });
});

/* ---------- 3D card ring ---------- */
const cardData = [
  {
    icon: 'fa-solid fa-code',
    tag: 'WEB DESIGNING',
    title: 'Build Your Online Presence',
    subtitle: 'Fast, responsive websites and interactive 3D experiences that work on every device.'
  },
  {
    icon: 'fa-solid fa-robot',
    tag: 'MECHATRONICS',
    title: 'Automation & Robotics',
    subtitle: 'Precision actuators, sensors and embedded control boards that bring machines to life.'
  },
  {
    icon: 'fa-solid fa-screwdriver-wrench',
    tag: 'HOME APPLIANCES REPAIR',
    title: 'Repair, Don’t Replace',
    subtitle: 'Expert diagnosis and reliable fixes for fridges, TVs, washing machines and more.'
  },
  {
    icon: 'fa-solid fa-laptop-medical',
    tag: 'COMPUTER MAINTENANCE',
    title: 'Keep Your PC Fast',
    subtitle: 'Cleanup, upgrades, virus removal and tune-ups to restore peak performance.'
  },
  {
    icon: 'fa-solid fa-shield-halved',
    tag: 'CYBER SECURITY',
    title: 'Protect Your Privacy',
    subtitle: 'Strong encryption, secure networks and active threat protection for your data.'
  },
  {
    icon: 'fa-solid fa-wifi',
    tag: 'IOT SYSTEMS',
    title: 'Connect Everything',
    subtitle: 'Low-power smart sensor networks for homes, farms and industry.'
  },
  {
    icon: 'fa-solid fa-lightbulb',
    tag: 'INNOVATION LAB',
    title: 'Create the Future',
    subtitle: 'Rapid prototyping that turns bold ideas into working products.'
  }
];

const carouselEl = document.getElementById('cylinder-carousel');
const stageEl = document.getElementById('hero-stage');
const servicesGridEl = document.getElementById('services-grid');
const pageTrackEl = document.getElementById('page-track');
const STEP = 360 / cardData.length;

let wheelNavigating = false;
if (pageTrackEl) {
  window.addEventListener('wheel', event => {
    const horizontalWheel = Math.abs(event.deltaX) > Math.abs(event.deltaY);
    if (horizontalWheel && event.target instanceof Element && event.target.closest('.services-grid')) return;

    const delta = horizontalWheel ? event.deltaX : event.deltaY;
    if (Math.abs(delta) < 3) return;

    event.preventDefault();
    if (wheelNavigating) return;

    wheelNavigating = true;
    const nextLeft = pageTrackEl.scrollLeft + Math.sign(delta) * pageTrackEl.clientWidth;
    pageTrackEl.scrollTo({ left: nextLeft, behavior: 'smooth' });
    window.setTimeout(() => { wheelNavigating = false; }, 650);
  }, { passive: false });
}

let angle = STEP / 2;     // start with a gap in front so the architect is visible
let velocity = 0;         // degrees per frame
let hovering = false;
let hoverNorm = 0;        // -1 .. 1 cursor offset from stage centre
let dragging = false;
let lastX = 0;
let moved = 0;

const AUTO_SPEED = 0.025; // idle spin
const HOVER_SPEED = 0.12; // max spin from cursor offset

function buildCards() {
  carouselEl.innerHTML = '';
  cardData.forEach((item, i) => {
    const slot = document.createElement('div');
    slot.className = 'carousel-slot';
    slot.style.transform = `rotateY(${i * STEP}deg) translateZ(var(--radius))`;
    slot.innerHTML = `
      <div class="card-flipper">
        <div class="card-face card-front">
          <div class="card-top"><span class="card-tag">${item.tag}</span></div>
          <div class="card-mid">
            <div class="card-ico"><svg fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M14 10l-2 1m0 0l-2-1m2 1v2.5M20 7l-2 1m2-1l-2-1m2 1v2.5M14 4l-2-1-2 1M4 7l2-1M4 7l2 1M4 7v2.5M12 21l-2-1m2 1l2-1m-2 1v-2.5M6 18l-2-1v-2.5M18 18l2-1v-2.5"/></svg></div>
            <h3 class="card-title">${item.title}</h3>
            <p class="card-sub">${item.subtitle}</p>
          </div>
          <div class="card-bottom"><span>DAXON CORE</span></div>
        </div>
      </div>`;
    carouselEl.appendChild(slot);
  });
}

function buildServices() {
  if (!servicesGridEl) return;

  servicesGridEl.innerHTML = cardData.map(item => `
    <article class="service-card">
      <div class="service-icon" aria-hidden="true"><i class="${item.icon}"></i></div>
      <p class="service-tag">${item.tag}</p>
      <h3>${item.title}</h3>
      <p>${item.subtitle}</p>
      <a class="service-link" href="#contact">Ask about this service <span aria-hidden="true">→</span></a>
    </article>
  `).join('');
}

function render() {
  carouselEl.style.transform = `translate(-50%, -50%) rotateY(${angle}deg)`;
}

function loop() {
  if (!dragging) {
    // cursor offset from the centre spins the ring; outside hover it idles slowly
    const dead = 0.12;
    let target = AUTO_SPEED;
    if (hovering && Math.abs(hoverNorm) > dead) {
      const n = (Math.abs(hoverNorm) - dead) / (1 - dead);
      target = Math.sign(hoverNorm) * n * HOVER_SPEED;
    } else if (hovering) {
      target = 0;
    }
    velocity += (target - velocity) * 0.06;
    angle += velocity;
  }
  render();
  requestAnimationFrame(loop);
}

/* Cursor / pointer input */
stageEl.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse') hovering = true; });
stageEl.addEventListener('pointerleave', e => { if (e.pointerType === 'mouse') hovering = false; });

stageEl.addEventListener('pointermove', e => {
  if (e.pointerType !== 'mouse' || dragging) return;
  const r = stageEl.getBoundingClientRect();
  hoverNorm = ((e.clientX - r.left) / r.width) * 2 - 1;
});

stageEl.addEventListener('pointerdown', e => {
  if (e.pointerType === 'mouse' && e.button !== 0) return;
  dragging = true; moved = 0; lastX = e.clientX; velocity = 0;
  stageEl.classList.add('dragging');
});

window.addEventListener('pointermove', e => {
  if (!dragging) return;
  const dx = e.clientX - lastX;
  lastX = e.clientX;
  moved += Math.abs(dx);
  angle += dx * 0.4;
  velocity = dx * 0.4; // keeps momentum on release
});

window.addEventListener('pointerup', e => {
  if (!dragging) return;
  dragging = false;
  stageEl.classList.remove('dragging');
});
window.addEventListener('pointercancel', () => { dragging = false; stageEl.classList.remove('dragging'); });

/* ---------- Start ---------- */
if (carouselEl && stageEl) {
  buildCards();
  loop();
}
buildServices();
