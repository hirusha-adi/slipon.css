import { toast } from './dist/slipon.min.js';

const range = document.querySelector('#range');
if (range) {
  const series = [
    [5780, '6.8%', ['Jun 24', 'Jun 26', 'Jun 28', 'Jun 30'], [79, 57, 68, 59, 30, 46, 20]],
    [
      24860,
      '12.5%',
      ['Jun 1', 'Jun 10', 'Jun 20', 'Jun 30'],
      [
        83, 77, 79, 61, 64, 50, 60, 61, 74, 71, 55, 46, 54, 43, 27, 37, 34, 49, 57, 51, 57, 42, 27,
        31, 23, 37, 27, 24, 6, 12,
      ],
    ],
    [
      71540,
      '23.9%',
      ['Apr 1', 'May 1', 'Jun 1', 'Jun 30'],
      [91, 81, 68, 75, 64, 51, 48, 68, 67, 45, 59, 56, 28, 37, 24, 17, 33, 18, 9],
    ],
  ];
  function chart() {
    const [value, trend, dates, values] = series[range.selectedIndex];
    const d = values
      .map((y, i) => (i ? 'L' : 'M') + ((i * 320) / (values.length - 1)).toFixed(1) + ' ' + y)
      .join(' ');
    document.querySelector('#chart-line').setAttribute('d', d);
    document.querySelector('#chart-fill').setAttribute('d', d + ' V100 H0 Z');
    document.querySelector('#counter').textContent = '$' + value.toLocaleString('en-US');
    document.querySelector('#trend').textContent = trend;
    document.querySelector('#axis').replaceChildren(
      ...dates.map((date) => {
        const label = document.createElement('span');
        label.textContent = date;
        return label;
      }),
    );
  }
  range.addEventListener('change', chart);
  chart();
  const form = document.querySelector('#member-form');
  form.addEventListener('submit', (event) => {
    event.preventDefault();
    const data = new FormData(form);
    const member = document.querySelector('.member').cloneNode(true);
    const name = data.get('person').trim();
    const initials = document.createElement('span');
    initials.className = 'so-avatar';
    initials.textContent = name
      .split(/\s+/)
      .slice(0, 2)
      .map((part) => part[0])
      .join('')
      .toUpperCase();
    member.querySelector('img, .so-avatar').replaceWith(initials);
    member.querySelector('strong').textContent = name;
    member.querySelector('small').textContent = data.get('email');
    const select = member.querySelector('select');
    select.value = data.get('role');
    select.setAttribute('aria-label', 'Role for ' + name);
    document.querySelector('#members').append(member);
    document.querySelector('#invite').close();
    form.reset();
    toast(name + ' added to the preview');
  });
}
