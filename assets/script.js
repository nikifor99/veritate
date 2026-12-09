const CFG = window.SITE_CONFIG || {
  phone: '79045467247',
  phoneDisplay: '+7 904 546-72-47',
  links: {},
  messages: {
    default: 'Здравствуйте, Лилия! Хочу подобрать аромат или уточнить условия заказа.',
    byTopic: t => 'Здравствуйте, Лилия! Интересует раздел «' + t + '». Подскажите, с чего начать?'
  }
};

const modal = document.getElementById('modal');
const copyNote = document.getElementById('copyNote');
const phoneTxt = document.getElementById('phoneTxt');
const modalHint = document.getElementById('modalHint');
const defaultHint = modalHint ? modalHint.textContent : '';
let lastFocusedEl = null;

if (phoneTxt) phoneTxt.textContent = CFG.phoneDisplay;

function buildMessage(topic) {
  return topic ? CFG.messages.byTopic(topic) : CFG.messages.default;
}

function syncMessengerLinks(topic) {
  const encoded = encodeURIComponent(buildMessage(topic));
  const waBase = CFG.links.whatsapp || ('https://wa.me' + CFG.phone);
  const tgBase = CFG.links.telegram || ('https://t.me+' + CFG.phone);

  document.querySelectorAll('[data-msg="wa"]').forEach(a => {
    a.href = waBase + (waBase.includes('?') ? '&' : '?') + 'text=' + encoded;
  });
  document.querySelectorAll('[data-msg="tg"]').forEach(a => {
    a.href = tgBase + (tgBase.includes('?') ? '&' : '?') + 'text=' + encoded;
  });
  document.querySelectorAll('[data-msg="max"]').forEach(el => {
    if (CFG.links.max && el.tagName === 'A') el.href = CFG.links.max;
  });
}

function openModal(topic) {
  if (!modal) return;
  lastFocusedEl = document.activeElement;
  if (copyNote) copyNote.textContent = '';
  syncMessengerLinks(topic);
  if (modalHint) {
    modalHint.textContent = topic
      ? 'Раздел «' + topic + '» — текст подставится в чат, или скопируйте номер для MAX:'
      : defaultHint;
  }
  modal.classList.add('open');
  document.body.style.overflow = 'hidden';
  modal.querySelector('.close')?.focus();
}

function closeModal() {
  if (!modal) return;
  modal.classList.remove('open');
  document.body.style.overflow = '';
  lastFocusedEl?.focus();
}

function copyNum() {
  const text = CFG.phoneDisplay;
  const done = () => {
    if (copyNote) copyNote.textContent = '✓ Номер скопирован в буфер обмена';
    if (phoneTxt) {
      phoneTxt.textContent = '✓ Скопировано';
      setTimeout(() => { phoneTxt.textContent = CFG.phoneDisplay; }, 2000);
    }
  };
  if (navigator.clipboard?.writeText) {
    navigator.clipboard.writeText(text).then(done).catch(() => fallbackCopy(text, done));
  } else {
    fallbackCopy(text, done);
  }
}


function fallbackCopy(text, done) {
  const ta = document.createElement('textarea');
  ta.value = text;
  ta.style.position = 'fixed';
  ta.style.opacity = '0';
  document.body.appendChild(ta);
  ta.select();
  try { document.execCommand('copy'); done(); } finally { ta.remove(); }
}

window.openModal = openModal;
window.closeModal = closeModal;
window.copyNum = copyNum;

syncMessengerLinks();

modal?.addEventListener('click', e => { if (e.target === modal) closeModal(); });
document.addEventListener('keydown', e => { if (e.key === 'Escape' && modal?.classList.contains('open')) closeModal(); });

document.querySelectorAll('.faq-q').forEach(btn => {
  btn.setAttribute('aria-expanded', 'false');
  btn.addEventListener('click', () => {
    const item = btn.closest('.faq-i');
    if (!item) return;
    const willOpen = !item.classList.contains('open');
    document.querySelectorAll('.faq-i.open').forEach(el => {
      el.classList.remove('open');
      el.querySelector('.faq-q')?.setAttribute('aria-expanded', 'false');
    });
    if (willOpen) {
      item.classList.add('open');
      btn.setAttribute('aria-expanded', 'true');
    }
  });
});

document.querySelectorAll('#catalog .card').forEach(card => {
  const title = card.querySelector('h3')?.textContent.trim();
  if (!title) return;
  card.style.cursor = 'pointer';
  card.setAttribute('role', 'button');
  card.setAttribute('tabindex', '0');

  if (!card.querySelector('.card-cta')) {
    const cta = document.createElement('span');
    cta.className = 'card-cta';
    cta.textContent = 'Уточнить и подобрать →';
    card.appendChild(cta);
  }

  const trigger = e => { if (!e.target.closest('a, button')) openModal(title); };
  card.addEventListener('click', trigger);
  card.addEventListener('keydown', e => {
    if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); trigger(e); }
  });
});

const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
const bar = document.createElement('div');
bar.className = 'scroll-bar';
document.body.appendChild(bar);

const toTop = document.createElement('button');
toTop.type = 'button';
toTop.className = 'to-top';
toTop.setAttribute('aria-label', 'Наверх');
toTop.textContent = '↑';
toTop.addEventListener('click', () => scrollTo({ top: 0, behavior: reduceMotion ? 'auto' : 'smooth' }));
document.body.appendChild(toTop);

const navLinks = [...document.querySelectorAll('.menu a[href^="#"]')];
const sections = navLinks.map(a => document.querySelector(a.getAttribute('href'))).filter(Boolean);
const menuEl = document.querySelector('.menu');

function onScroll() {
  const max = document.documentElement.scrollHeight - innerHeight;
  bar.style.transform = 'scaleX(' + (max > 0 ? scrollY / max : 0) + ')';
  toTop.classList.toggle('is-shown', scrollY > 420);
  const y = scrollY + 150;
  let active = null;
  for (const sec of sections) if (sec.offsetTop <= y) active = '#' + sec.id;
  navLinks.forEach(a => {
    const isMatch = a.getAttribute('href') === active;
    a.classList.toggle('is-active', isMatch);
    if (isMatch && menuEl && window.innerWidth <= 850) {
      menuEl.scrollTo({ left: a.offsetLeft - menuEl.offsetWidth / 2 + a.offsetWidth / 2, behavior: 'smooth' });
    }
  });
}


addEventListener('scroll', onScroll, { passive: true });
onScroll();

const revealItems = document.querySelectorAll('section .card, section .dark-card, .faq-i');
if (!reduceMotion && 'IntersectionObserver' in window) {
  revealItems.forEach((el, i) => {
    el.classList.add('reveal');
    el.style.transitionDelay = ((i % 3) * 60) + 'ms';
  });
  const io = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      entry.target.classList.add('is-in');
      io.unobserve(entry.target);
    }
  }, { threshold: 0.12 });
  revealItems.forEach(el => io.observe(el));
}
