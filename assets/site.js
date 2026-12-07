function flip(card, showBack, moveFocus = true) {
  const front = card.querySelector('.front');
  const back = card.querySelector('.back');
  const button = front.querySelector('button');
  front.hidden = showBack;
  back.hidden = !showBack;
  button.setAttribute('aria-expanded', String(showBack));
  const visible = showBack ? back : front;
  visible.classList.remove('animate');
  requestAnimationFrame(() => visible.classList.add('animate'));
  if (moveFocus) (showBack ? back.querySelector('h3') : button).focus({ preventScroll: true });
}

document.querySelectorAll('[data-flip]').forEach(button => {
  button.addEventListener('click', () => {
    flip(button.closest('.flip'), !button.closest('.back'));
  });
});

const filters = document.querySelectorAll('[data-filter]');
const researchCards = document.querySelectorAll('.research-cards .flip');
function filter(category) {
  filters.forEach(button => button.setAttribute('aria-pressed', String(button.dataset.filter === category)));
  researchCards.forEach(card => { card.hidden = category !== 'all' && card.dataset.category !== category; });
}
filters.forEach(button => button.addEventListener('click', () => filter(button.dataset.filter)));

function openLinkedCard() {
  const card = document.getElementById(location.hash.slice(1));
  if (!card?.classList.contains('flip')) return;
  filter('all');
  const library = card.closest('details');
  if (library) library.open = true;
  flip(card, true, false);
  card.scrollIntoView({ block: 'start' });
}
window.addEventListener('hashchange', openLinkedCard);
openLinkedCard();

const sunlight = document.getElementById('sun');
if (sunlight) {
  sunlight.addEventListener('input', () => {
    document.getElementById('hours').textContent = sunlight.value;
    document.getElementById('energy').textContent = (0.4 * Number(sunlight.value)).toFixed(1);
  });
}
