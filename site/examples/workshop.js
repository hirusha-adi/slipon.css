const key = 'slipon:type-day:2027';
const byId = (id) => document.getElementById(id);
const sessions = Array.from(document.querySelectorAll('#sessions article'), (card) => {
  const [start, end] = card.querySelectorAll('time');
  return {
    input: card.querySelector('input'),
    title: card.querySelector('h3').textContent.trim(),
    start: start.textContent,
    end: end.textContent,
    room: end.parentElement.textContent.split('·').at(-1).trim(),
  };
});

function warn() {
  byId('storage').textContent = 'Storage unavailable. Download a calendar to keep your plan.';
}

try {
  const saved = JSON.parse(localStorage.getItem(key));
  if (Array.isArray(saved)) {
    for (const { input } of sessions) input.checked = saved.includes(input.id);
  }
} catch {
  warn();
}

function selected() {
  return sessions.filter((session) => session.input.checked);
}

function update() {
  const choices = selected();
  const conflicts = [];
  const itinerary = byId('itinerary');
  itinerary.replaceChildren();

  for (const session of choices) {
    const entry = document.createElement('li');
    const link = document.createElement('a');
    link.href = '#' + session.input.id;
    link.textContent = session.title;
    entry.append(session.start + ' · ' + session.room, document.createElement('br'), link);
    itinerary.append(entry);
    for (const other of choices) {
      if (other === session) break;
      if (other.end > session.start && session.end > other.start) {
        conflicts.push('Choose either “' + other.title + '” or “' + session.title + '”.');
      }
    }
  }

  const total = choices.length;
  byId('count').textContent = !total
    ? 'No sessions selected.'
    : total + (total === 1 ? ' session' : ' sessions') + ' selected.';
  byId('conflicts').textContent = conflicts.join(' ');
  byId('download').disabled = !total || conflicts.length > 0;
  byId('clear').disabled = !total;
}

function save() {
  update();
  try {
    localStorage.setItem(key, JSON.stringify(selected().map((session) => session.input.id)));
  } catch {
    warn();
  }
}

byId('clear').addEventListener('click', () => {
  for (const { input } of sessions) input.checked = false;
  save();
  sessions[0].input.focus();
});
byId('sessions').addEventListener('change', save);

function calendarTime(time) {
  return '20270320T' + time.replace(':', '') + '00Z';
}

byId('download').addEventListener('click', () => {
  const stamp = new Date()
    .toISOString()
    .replace(/[-:]/g, '')
    .replace(/\.\d+Z$/, 'Z');
  const lines = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//SlipOn.css//Type Day//EN'];
  for (const { input, start, end, title, room } of selected()) {
    lines.push(
      'BEGIN:VEVENT',
      'UID:type-day-2027-' + input.id + '@slipon.example',
      'DTSTAMP:' + stamp,
      'DTSTART:' + calendarTime(start),
      'DTEND:' + calendarTime(end),
      'SUMMARY:Type Day - ' + title.replaceAll(',', '\\,'),
      'LOCATION:' + room + '\\, London',
      'END:VEVENT',
    );
  }
  lines.push('END:VCALENDAR', '');
  const calendar = new Blob([lines.join('\r\n')], { type: 'text/calendar;charset=utf-8' });
  const link = document.createElement('a');
  link.href = URL.createObjectURL(calendar);
  link.download = 'type-day-2027.ics';
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 10000);
});

update();
