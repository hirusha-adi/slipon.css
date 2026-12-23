const gallery = document.getElementById('elements');
if (gallery) {
  const mode = gallery.querySelector('#element-mode');
  mode.closest('label').hidden = false;
  mode.addEventListener('change', () => {
    document.documentElement.dataset.mode = mode.value;
  });

  // Section links remain normal fragment links without scripting.
  const links = [...gallery.querySelectorAll('nav a')];
  const sections = links.map((link) => gallery.querySelector(link.hash));
  let current;
  function updateIndex() {
    const atEnd = window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 1;
    const target =
      atEnd &&
      sections.find(
        (section) => '#' + section.id === location.hash && section.getBoundingClientRect().top >= 0,
      );
    const index = atEnd
      ? target
        ? sections.indexOf(target)
        : sections.length - 1
      : sections.findLastIndex((section) => section.getBoundingClientRect().top <= 80);
    const active = links[Math.max(0, index)];
    if (active === current) return;
    current?.removeAttribute('aria-current');
    active.setAttribute('aria-current', 'location');
    current = active;
  }
  window.addEventListener('scroll', updateIndex, { passive: true });
  window.addEventListener('resize', updateIndex);
  window.addEventListener('hashchange', updateIndex);
  updateIndex();

  const privacy = gallery.querySelector('#privacy');
  gallery.querySelector('[href="#privacy"]').addEventListener('click', () => {
    privacy.open = true;
  });

  for (const form of gallery.querySelectorAll('section > form')) {
    const output = form.querySelector('output');
    form.addEventListener('submit', (event) => {
      event.preventDefault();
      output.value = form.closest('#form')
        ? 'All required fields are valid. Your entries stayed on this page.'
        : 'Subscription demo complete. No email was sent.';
    });
    form.addEventListener('input', () => {
      output.value = '';
    });
    form.addEventListener('reset', () => {
      output.value = '';
    });
  }

  const controls = gallery.querySelector('#form form');
  for (const field of controls.querySelectorAll('[aria-invalid]')) {
    function validate() {
      field.setAttribute('aria-invalid', String(!field.validity.valid));
      field.previousElementSibling.textContent = field.validity.valid ? 'Valid' : 'Invalid';
    }
    field.addEventListener('input', validate);
    controls.addEventListener('reset', () => requestAnimationFrame(validate));
  }

  const buttons = gallery.querySelector('#buttons');
  buttons.addEventListener('click', (event) => {
    const button = event.target.closest('button');
    if (button) buttons.querySelector('output').value = button.textContent.trim() + ' pressed.';
  });

  const modal = gallery.querySelector('#modal-example');
  const launch = gallery.querySelector('[commandfor="modal-example"]');
  launch.addEventListener('click', (event) => {
    // Fall back to the dialog API in engines without declarative commands.
    modal.returnValue = '';
    if (!('commandForElement' in launch)) {
      event.preventDefault();
      modal.showModal();
    }
  });
  modal.addEventListener('close', () => {
    gallery.querySelector('#modal output').value =
      modal.returnValue === 'confirm' ? 'West ridge selected.' : 'Route unchanged.';
  });
}
