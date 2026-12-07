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

const productImage = document.getElementById('product-image');
if (productImage) {
  const models = {
    solar: {
      title: 'Solar Backpack',
      description: 'Woven photovoltaic yarn turns the outer fabric into a daylight collector.',
      price: '$249',
      colors: [['Sunflower', 'sunflower', '#ffda40'], ['Leaf', 'leaf', '#76a63e']],
      views: [
        ['In action', 'solar', 'A walker wearing the Sunflower Solar backpack in bright sunlight'],
        ['USB-C port', 'solar-port', 'USB-C charging port inside the Sunflower Solar backpack side pocket'],
        ['Solar weave', 'solar-weave', 'Close-up of the Sunflower woven fabric and stitching. The photovoltaic yarn is integrated into the weave.'],
        ['Cutaway', 'anatomy.svg', 'Labeled cutaway of the Solar backpack and its woven solar textile']
      ]
    },
    kinetic: {
      title: 'Kinetic Backpack',
      description: 'An experimental harness explores harvesting energy from repeated movement.',
      price: '$269',
      colors: [['Persimmon', 'persimmon', '#ed6427'], ['Lime', 'kinetic-leaf', '#76a63e']],
      views: [
        ['In action', 'kinetic', 'A hiker wearing the Persimmon Kinetic backpack on a coastal trail'],
        ['USB-C port', 'kinetic-port', 'USB-C charging port inside the Persimmon Kinetic backpack side pocket'],
        ['Padded harness', 'kinetic-harness', 'Close-up of the Persimmon Kinetic backpack straps and padded mesh harness']
      ]
    }
  };
  const modelButtons = document.querySelectorAll('[data-model]');
  const colorControls = document.getElementById('product-colors');
  const viewControls = document.getElementById('product-views');
  const caption = document.getElementById('product-caption');
  const status = document.getElementById('product-status');
  const selections = { solar: 0, kinetic: 0 };
  let model = 'solar';
  const asset = name => 'assets/' + (name.endsWith('.svg') ? name : name + '.webp');

  function renderProduct() {
    const config = models[model];
    const [colorName, colorImage] = config.colors[selections[model]];
    document.getElementById('product-title').textContent = config.title;
    document.getElementById('product-description').textContent = config.description;
    document.getElementById('product-price').textContent = config.price;
    document.getElementById('product-color').textContent = colorName;
    modelButtons.forEach(button => button.setAttribute('aria-pressed', String(button.dataset.model === model)));
    colorControls.replaceChildren();
    config.colors.forEach(([name, , color], index) => {
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'product-swatch';
      button.style.setProperty('--swatch', color);
      button.textContent = name;
      button.setAttribute('aria-pressed', String(index === selections[model]));
      button.addEventListener('click', () => {
        selections[model] = index;
        renderProduct();
        colorControls.children[index].focus();
      });
      colorControls.append(button);
    });

    const views = [['Studio', colorImage, colorName + ' ' + config.title + ' studio view'], ...config.views];
    viewControls.replaceChildren();
    function showView(index) {
      const [label, file, alt] = views[index];
      productImage.src = asset(file);
      productImage.alt = alt;
      caption.textContent = index === 0 ? colorName + ' · Studio view' : alt;
      viewControls.querySelectorAll('button').forEach((button, position) => {
        button.setAttribute('aria-pressed', String(index === position));
      });
      status.textContent = config.title + ', ' + colorName + ', ' + label + ' view';
    }
    views.forEach(([label, file], index) => {
      const button = document.createElement('button');
      const thumb = document.createElement('img');
      const text = document.createElement('span');
      button.type = 'button';
      thumb.src = asset(file);
      thumb.alt = '';
      text.textContent = label;
      button.append(thumb, text);
      button.addEventListener('click', () => showView(index));
      viewControls.append(button);
    });
    showView(0);
  }

  modelButtons.forEach(button => button.addEventListener('click', () => {
    model = button.dataset.model;
    renderProduct();
  }));
  renderProduct();
}

const issue = document.getElementById('repair-issue');
if (issue) {
  const jobs = {
    port: ['USB-C port or cable', 'A technician checks the pocket port, cable and connector, then replaces the faulty component.', true],
    battery: ['Removable battery', 'A technician assesses whether the reserve module needs replacement or a battery recovery service.', true],
    solar: ['Solar textile', 'An electrical textile specialist tests the weave and concealed connections.', true],
    kinetic: ['Kinetic harness', 'A technician checks the harness, textile generator and wiring.', true],
    fabric: ['Torn fabric or seam', 'A textile repairer patches the shell or restitches the seam.', false],
    zipper: ['Zipper or buckle', 'A textile repairer replaces the damaged closure or hardware.', false]
  };
  const form = issue.form;
  const destination = document.getElementById('repair-destination');
  const location = document.getElementById('repair-location');
  const summary = document.getElementById('repair-summary');

  function showRepair() {
    const job = jobs[issue.value];
    destination.hidden = !job;
    if (!job) {
      summary.textContent = 'Select a repair to see the service location and next steps.';
      return;
    }
    const [title, work, electrical] = job;
    const method = form.elements['repair-method'].value;
    const places = method === 'mail'
      ? [electrical ? 'Reserve Care Electronics Depot · Los Angeles' : 'Reserve Care Textile Workshop · Los Angeles']
      : [electrical ? 'Energy Service Counter · Los Angeles' : 'Bag Repair Counter · Los Angeles',
         electrical ? 'Energy Service Counter · Seattle' : 'Bag Repair Counter · Seattle'];
    const previous = location.value;
    location.replaceChildren(...places.map(place => new Option(place, place)));
    if (places.includes(previous)) location.value = previous;
    const steps = method === 'mail'
      ? ['Photograph the affected part and include your bag model.', 'Request an intake review and wait for packing and shipping instructions.', electrical ? 'Contact the service team for battery handling instructions before shipping the bag or reserve.' : 'Empty the bag and remove the battery before mailing the shell.']
      : ['Choose a service counter above.', 'Request a drop-off appointment and describe the issue.', electrical ? 'Ask the service team what to bring, especially if the battery is damaged.' : 'Empty the bag and bring the affected part to the appointment.'];
    summary.replaceChildren();
    const heading = document.createElement('h3');
    heading.textContent = title;
    const workText = document.createElement('p');
    workText.textContent = work;
    const place = document.createElement('strong');
    place.textContent = location.value;
    const list = document.createElement('ol');
    steps.forEach(step => {
      const item = document.createElement('li');
      item.textContent = step;
      list.append(item);
    });
    summary.append(heading, workText, place, list);
  }
  form.addEventListener('change', showRepair);
  showRepair();
}
