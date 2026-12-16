const menuToggle = document.querySelector('.menu-toggle');
const nav = document.querySelector('.site-nav');
const siteHeader = document.querySelector('.site-header');
const menuLabel = menuToggle?.querySelector('.menu-label');
const menuIcon = menuToggle?.querySelector('.menu-icon');
const setMenu = (open) => {
  if (!nav || !menuToggle) return;
  nav.classList.toggle('open', open);
  document.body.classList.toggle('menu-open', open);
  menuToggle.setAttribute('aria-expanded', String(open));
  if (menuLabel) menuLabel.textContent = open ? 'Close' : 'Menu';
  if (menuIcon) menuIcon.textContent = open ? '×' : '↗';
  document.querySelectorAll('main, .site-footer, .mobile-booking-cta, .section-rail').forEach((el) => { if (open) el.setAttribute('inert', ''); else el.removeAttribute('inert'); });
  if (open) nav.querySelector('a')?.focus({ preventScroll: true });
};
menuToggle?.addEventListener('click', () => setMenu(!nav.classList.contains('open')));
nav?.querySelectorAll('a').forEach((link) => link.addEventListener('click', () => setMenu(false)));
document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && nav?.classList.contains('open')) { setMenu(false); menuToggle.focus(); }
});
window.matchMedia('(min-width: 751px)').addEventListener('change', (event) => { if (event.matches) setMenu(false); });

// Keep the header reachable on mobile: it gets a solid background once the page is scrolled.
const updateHeader = () => siteHeader?.classList.toggle('is-scrolled', window.scrollY > 40);
window.addEventListener('scroll', updateHeader, { passive: true });
updateHeader();

const filters = document.querySelectorAll('.filter');
const cards = document.querySelectorAll('.work-card');
filters.forEach((filter) => filter.setAttribute('aria-selected', filter.classList.contains('active') ? 'true' : 'false'));
filters.forEach((filter) => filter.addEventListener('click', () => {
  filters.forEach((item) => item.classList.remove('active'));
  filter.classList.add('active');
  filters.forEach((item) => item.setAttribute('aria-selected', item === filter ? 'true' : 'false'));
  const selected = filter.dataset.filter;
  cards.forEach((card) => {
    const visible = selected === 'all' || card.dataset.category === selected;
    card.style.display = visible ? 'flex' : 'none';
  });
}));

document.getElementById('year').textContent = new Date().getFullYear();

const mobileBooking = document.querySelector('.mobile-booking-cta');
const heroSection = document.querySelector('.hero');
const siteFooter = document.querySelector('.site-footer');
const updateMobileBooking = () => {
  if (!mobileBooking || !heroSection) return;
  // Show after the hero; hide again once the footer reaches the bottom of the screen.
  const pastHero = heroSection.getBoundingClientRect().bottom <= 0;
  const atFooter = siteFooter ? siteFooter.getBoundingClientRect().top <= window.innerHeight : false;
  const contactSection = document.getElementById('contact');
  const atContact = contactSection ? contactSection.getBoundingClientRect().top <= window.innerHeight * 0.75 : false;
  const visible = pastHero && !atFooter && !atContact;
  mobileBooking.classList.toggle('is-visible', visible);
  mobileBooking.setAttribute('aria-hidden', String(!visible));
};
window.addEventListener('scroll', updateMobileBooking, { passive: true });
window.addEventListener('resize', updateMobileBooking);
updateMobileBooking();

// Lightweight gallery preview. Replace the placeholder art with final image sources later.
const lightbox = document.querySelector('.lightbox');
const lightboxTitle = document.querySelector('#lightbox-title');
const lightboxKicker = document.querySelector('#lightbox-kicker');
const lightboxImage = document.querySelector('#lightbox-image');
const lightboxClose = document.querySelector('.lightbox-close');
const lightboxPrev = document.querySelector('.lightbox-prev');
const lightboxNext = document.querySelector('.lightbox-next');
let lightboxIndex = 0;
const visibleCards = () => [...cards].filter((card) => card.style.display !== 'none');
const showCard = (card) => {
  const title = card.querySelector('h3')?.innerText.replace(/\s+/g, ' ').trim() || 'Selected work';
  const kicker = card.querySelector('small')?.textContent || '';
  const image = card.querySelector('.gallery-image');
  if (lightboxTitle) lightboxTitle.textContent = title;
  if (lightboxKicker) lightboxKicker.textContent = kicker;
  const lightboxCount = document.querySelector('#lightbox-count');
  if (lightboxCount) { const list = visibleCards(); const at = list.indexOf(card); lightboxCount.textContent = at >= 0 ? `${at + 1} / ${list.length}` : ''; }
  if (lightboxImage && image) {
    // Open the larger version of the photo (same file name inside /full/).
    lightboxImage.src = new URL(image.getAttribute('src').replace('gallery/', 'gallery/full/'), document.baseURI).href;
    lightboxImage.alt = image.alt;
  }
};
const stepLightbox = (direction) => {
  const list = visibleCards();
  if (!list.length) return;
  lightboxIndex = (lightboxIndex + direction + list.length) % list.length;
  showCard(list[lightboxIndex]);
};
cards.forEach((card) => {
  card.setAttribute('tabindex', '0');
  card.setAttribute('role', 'button');
  const openLightbox = () => {
    lightboxIndex = Math.max(0, visibleCards().indexOf(card));
    showCard(card);
    if (lightbox && typeof lightbox.showModal === 'function') lightbox.showModal();
  };
  card.addEventListener('click', openLightbox);
  card.addEventListener('keydown', (event) => { if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); openLightbox(); } });
});
lightboxPrev?.addEventListener('click', () => stepLightbox(-1));
lightboxNext?.addEventListener('click', () => stepLightbox(1));
lightbox?.addEventListener('keydown', (event) => {
  if (event.key === 'ArrowLeft') stepLightbox(-1);
  if (event.key === 'ArrowRight') stepLightbox(1);
});
lightboxClose?.addEventListener('click', () => lightbox?.close());
lightbox?.addEventListener('click', (event) => { if (event.target === lightbox) lightbox.close(); });

const railLinks = [...document.querySelectorAll('.section-rail a[data-rail]')];
const railCurrent = document.querySelector('.section-rail-current');
const railTargets = railLinks.map((link) => ({
  id: link.dataset.rail,
  label: link.querySelector('span')?.textContent || '',
  element: document.getElementById(link.dataset.rail) || document.body,
}));
const updateRail = () => {
  const marker = window.innerHeight * 0.38;
  let current = railTargets[0];
  railTargets.forEach((target) => {
    if (target.element.getBoundingClientRect().top <= marker) current = target;
  });
  railLinks.forEach((link) => link.classList.toggle('active', link.dataset.rail === current.id));
  if (railCurrent) railCurrent.textContent = current.label;
};
let railFrame = 0;
window.addEventListener('scroll', () => {
  if (railFrame) return;
  railFrame = requestAnimationFrame(() => { updateRail(); railFrame = 0; });
}, { passive: true });
updateRail();

// Cinematic scroll reveals that stay quiet when the visitor prefers reduced motion.
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
if (!reducedMotion) {
  document.querySelectorAll('main > section:not(.hero)').forEach((section) => section.classList.add('reveal'));
  const revealObserver = new IntersectionObserver((entries, observer) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add('is-visible');
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12 });
  document.querySelectorAll('.reveal').forEach((section) => revealObserver.observe(section));

  let progressFrame = 0;
  window.addEventListener('scroll', () => {
    if (progressFrame) return;
    progressFrame = requestAnimationFrame(() => {
      const scrollable = document.documentElement.scrollHeight - window.innerHeight;
      document.documentElement.style.setProperty('--scroll-progress', `${window.scrollY / scrollable}`);
      progressFrame = 0;
    });
  }, { passive: true });
}

// If the Instagram widget is blocked or slow, show a plain link instead of an empty band.
const igWidget = document.querySelector('#instagram [class*="elfsight-app-"]');
const igFallback = document.querySelector('.instagram-fallback');
if (igWidget && igFallback) {
  setTimeout(() => {
    if (!igWidget.children.length) { igFallback.hidden = false; igWidget.style.minHeight = '0'; }
  }, 5000);
}
