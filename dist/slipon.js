/*! SlipOn.css v1.0.0 | MIT | github.com/hirusha-adi/slipon.css */
// Optional progressive enhancements. Plain semantic HTML never opts in implicitly.
const all = (root, selector) => Array.from(root.querySelectorAll(selector));
const byId = (id) => document.getElementById(id);
const disabled = (node) => node.matches(':disabled, [aria-disabled="true"], [hidden]');
const buttons = 'button, a[href]';
let sequence = 0;

function identify(node) {
  if (node.id) return node.id;
  let id;
  do {
    id = 'so-' + ++sequence;
  } while (byId(id));
  node.id = id;
  return id;
}

// Resolve a key to a roving focus target. Ignore orthogonal arrows so scrolling still works.
function navigate(items, current, key, vertical, rtl = false) {
  if (!items.length) return;
  if (key === 'Home') return items[0];
  if (key === 'End') return items.at(-1);
  const next = vertical ? 'ArrowDown' : rtl ? 'ArrowLeft' : 'ArrowRight';
  const previous = vertical ? 'ArrowUp' : rtl ? 'ArrowRight' : 'ArrowLeft';
  if (key === next) return items[(items.indexOf(current) + 1) % items.length];
  if (key === previous) return items.at(items.indexOf(current) - 1);
}

// aria-disabled conveys state without suppressing native link or button activation.
function preventDisabled(event) {
  if (event.target.closest('button[aria-disabled="true"], a[aria-disabled="true"]')) {
    event.preventDefault();
    event.stopPropagation();
  }
}

function tabs(list) {
  const triggers = all(list, ':scope > button[aria-controls]');
  const panels = triggers.map((tab) => byId(tab.getAttribute('aria-controls')));
  const enabled = () => triggers.filter((tab) => !disabled(tab));
  const initial =
    enabled().find((tab) => tab.getAttribute('aria-selected') === 'true') || enabled()[0];
  if (!initial || panels.includes(null)) return;

  function select(current) {
    triggers.forEach((tab, i) => {
      tab.setAttribute('aria-selected', tab === current);
      tab.tabIndex = tab === current ? 0 : -1;
      panels[i].hidden = tab !== current;
    });
  }

  list.setAttribute('role', 'tablist');
  list.addEventListener('click', preventDisabled, true);
  triggers.forEach((tab, i) => {
    const panel = panels[i];
    tab.setAttribute('role', 'tab');
    panel.setAttribute('role', 'tabpanel');
    panel.setAttribute('aria-labelledby', identify(tab));
    if (!panel.hasAttribute('tabindex')) panel.tabIndex = 0;
    tab.addEventListener('click', () => {
      if (!disabled(tab)) select(tab);
    });
    tab.addEventListener('keydown', (event) => {
      const vertical = list.getAttribute('aria-orientation') === 'vertical';
      const target = navigate(enabled(), tab, event.key, vertical, list.matches(':dir(rtl)'));
      if (!target) return;
      event.preventDefault();
      select(target);
      target.focus();
    });
  });
  select(initial);
}

function command(dialog) {
  const field = dialog.querySelector('input');
  const list = dialog.querySelector('[data-so-results]');
  const empty = dialog.querySelector('[data-so-empty]');
  if (!field || !list) return;
  field.setAttribute('role', 'combobox');
  field.setAttribute('aria-autocomplete', 'list');
  field.setAttribute('aria-controls', identify(list));
  list.setAttribute('role', 'listbox');
  list.addEventListener('click', preventDisabled, true);
  if (!list.hasAttribute('aria-label') && !list.hasAttribute('aria-labelledby')) {
    list.setAttribute('aria-labelledby', identify(field));
  }
  empty?.setAttribute('role', 'status');

  let matches, active;
  function select(item, scroll = true) {
    active?.setAttribute('aria-selected', 'false');
    active = item;
    if (!item) {
      field.removeAttribute('aria-activedescendant');
      return;
    }
    item.setAttribute('aria-selected', 'true');
    field.setAttribute('aria-activedescendant', identify(item));
    if (scroll) item.scrollIntoView({ block: 'nearest' });
  }

  function filter() {
    const terms = field.value.trim().toLocaleLowerCase().split(/\s+/);
    matches = all(list, buttons).filter((item) => {
      item.tabIndex = -1;
      item.setAttribute('role', 'option');
      item.setAttribute('aria-selected', 'false');
      const text = (item.textContent + ' ' + (item.dataset.soKeywords || '')).toLocaleLowerCase();
      item.hidden = terms.some((term) => !text.includes(term));
      return !disabled(item);
    });
    if (empty) empty.hidden = !!matches.length;
    field.setAttribute('aria-expanded', !!matches.length);
    list.hidden = !matches.length;
    select(matches[0]);
  }

  field.addEventListener('input', filter);
  field.addEventListener('keydown', (event) => {
    if (event.isComposing) return;
    if (event.key === 'Enter') {
      event.preventDefault();
      active?.click();
    } else if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      event.preventDefault();
      select(navigate(matches, active, event.key, true));
    } else if (event.key === 'Escape' && field.value) {
      event.preventDefault();
      field.value = '';
      filter();
    }
  });
  list.addEventListener('pointermove', (event) => {
    const item = event.target.closest(buttons);
    if (item && item !== active && matches.includes(item)) select(item, false);
  });
  list.addEventListener('click', (event) => {
    const item = event.target.closest(buttons);
    if (item && !disabled(item)) dialog.close();
  });
  dialog.addEventListener('close', () => {
    field.value = '';
    filter();
  });
  filter();
}

// Top-layer elements have viewport coordinates, even in overflow or transformed parents.
// Watch geometry only for the lifetime of the open popover.
function position(panel, anchor, tooltip = false) {
  const listeners = new AbortController();
  const gap = 8;
  function cleanup() {
    observer.disconnect();
    listeners.abort();
  }
  function update() {
    if (!panel.matches(':popover-open')) {
      cleanup();
      return;
    }
    const rect = anchor.getBoundingClientRect();
    const { clientWidth, clientHeight } = document.documentElement;
    if (
      !rect.width ||
      !rect.height ||
      rect.bottom < 0 ||
      rect.top > clientHeight ||
      rect.right < 0 ||
      rect.left > clientWidth
    ) {
      panel.hidePopover();
      return;
    }
    const width = panel.offsetWidth;
    const height = panel.offsetHeight;
    const end = (panel.dataset.soMenu === 'end') !== anchor.matches(':dir(rtl)');
    const left = tooltip
      ? rect.left + (rect.width - width) / 2
      : end
        ? rect.right - width
        : rect.left;
    const above = rect.top - height - gap;
    const below = rect.bottom + gap;
    const top = (tooltip || below + height > clientHeight) && above >= gap ? above : below;
    panel.style.left = Math.max(gap, Math.min(left, clientWidth - width - gap)) + 'px';
    panel.style.top = Math.max(gap, Math.min(top, clientHeight - height - gap)) + 'px';
  }
  const observer = new ResizeObserver(update);
  observer.observe(anchor);
  observer.observe(panel);
  const options = { signal: listeners.signal, capture: true, passive: true };
  window.addEventListener('resize', update, options);
  window.addEventListener('scroll', update, options);
  panel.addEventListener('beforetoggle', cleanup, { once: true, signal: listeners.signal });
  update();
  return listeners.signal;
}

function menu(panel) {
  if (!panel.showPopover || !panel.id) return;
  const trigger = all(document, '[popovertarget]').find(
    (button) => button.popoverTargetElement === panel,
  );
  if (!trigger) return;
  trigger.setAttribute('aria-haspopup', 'menu');
  trigger.setAttribute('aria-expanded', 'false');
  panel.setAttribute('role', 'menu');
  panel.addEventListener('click', preventDisabled, true);
  if (!panel.hasAttribute('aria-labelledby') && !panel.hasAttribute('aria-label')) {
    panel.setAttribute('aria-labelledby', identify(trigger));
  }

  let last = false;
  const items = () => all(panel, buttons).filter((item) => !disabled(item));
  trigger.addEventListener('keydown', (event) => {
    if (!['ArrowDown', 'ArrowUp'].includes(event.key)) return;
    event.preventDefault();
    last = event.key === 'ArrowUp';
    panel.showPopover();
  });
  let frame;
  panel.addEventListener('beforetoggle', (event) => {
    const opening = event.newState === 'open';
    trigger.setAttribute('aria-expanded', opening);
    cancelAnimationFrame(frame);
    if (!opening) return;
    for (const item of all(panel, buttons)) {
      item.setAttribute('role', 'menuitem');
      item.tabIndex = -1;
    }
    // beforetoggle can run before the browser has added the panel to the top layer.
    frame = requestAnimationFrame(() => {
      if (panel.matches(':popover-open')) {
        position(panel, trigger);
        items()
          .at(last ? -1 : 0)
          ?.focus();
      }
      last = false;
    });
  });

  function close() {
    panel.hidePopover();
    trigger.focus({ preventScroll: true });
  }

  panel.addEventListener('click', (event) => {
    const item = event.target.closest(buttons);
    if (item && !disabled(item)) close();
  });
  panel.addEventListener('keydown', (event) => {
    if (event.defaultPrevented) return;
    if (event.key === 'Escape' || event.key === 'Tab') {
      if (event.key === 'Escape') event.preventDefault();
      close();
      return;
    }
    if (event.key === ' ') {
      event.preventDefault();
      event.target.click();
      return;
    }
    const entries = items();
    let target = navigate(entries, event.target, event.key, true);
    if (event.key.length === 1 && !event.altKey && !event.ctrlKey && !event.metaKey) {
      const start = entries.indexOf(event.target) + 1;
      target = [...entries.slice(start), ...entries.slice(0, start)].find((item) =>
        item.textContent.trim().toLocaleLowerCase().startsWith(event.key.toLocaleLowerCase()),
      );
    }
    if (target) {
      event.preventDefault();
      target.focus();
    }
  });
}

function tooltip(anchor) {
  const tip = document.createElement('span');
  if (!tip.showPopover) return;
  tip.popover = 'manual';
  tip.className = 'so-tooltip';
  tip.setAttribute('role', 'tooltip');
  tip.textContent = anchor.dataset.soTooltip;
  anchor.after(tip);
  const existing = anchor.getAttribute('aria-describedby');
  anchor.setAttribute('aria-describedby', [existing, identify(tip)].filter(Boolean).join(' '));

  let timer;
  function hide() {
    clearTimeout(timer);
    if (tip.matches(':popover-open')) tip.hidePopover();
  }
  function leave() {
    clearTimeout(timer);
    timer = setTimeout(() => {
      if (!anchor.matches(':focus-visible, :hover') && !tip.matches(':hover')) hide();
    }, 150);
  }
  function show(touch = false) {
    clearTimeout(timer);
    // A touch hint can cover a neighboring control. Keep the next tap available to it.
    tip.style.pointerEvents = touch ? 'none' : '';
    if (!anchor.isConnected || tip.matches(':popover-open')) return;
    tip.showPopover();
    const options = { signal: position(tip, anchor, true), capture: true };
    document.addEventListener(
      'keydown',
      (event) => {
        if (event.key === 'Escape') {
          event.preventDefault();
          hide();
        }
      },
      options,
    );
    document.addEventListener(
      'pointerdown',
      (event) => {
        if (!anchor.contains(event.target) && !tip.contains(event.target)) hide();
      },
      options,
    );
  }
  anchor.addEventListener('focus', () => {
    if (anchor.matches(':focus-visible')) show();
  });
  anchor.addEventListener('blur', leave);
  anchor.addEventListener('pointerenter', (event) => {
    clearTimeout(timer);
    if (event.pointerType !== 'touch') timer = setTimeout(show, 300);
  });
  anchor.addEventListener('pointerdown', (event) => {
    if (event.pointerType === 'touch') show(true);
  });
  anchor.addEventListener('pointerleave', (event) => {
    if (event.pointerType !== 'touch') leave();
  });
  tip.addEventListener('pointerenter', () => clearTimeout(timer));
  tip.addEventListener('pointerleave', leave);
}

function sortable(table) {
  const row = table.tHead?.rows[0];
  if (!row) return;
  const compare = new Intl.Collator(undefined, { numeric: true, sensitivity: 'base' }).compare;
  for (const header of row.cells) {
    const type = header.dataset.soType;
    if (header.localName !== 'th' || type === 'none' || header.querySelector(buttons)) continue;
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'so-sort';
    button.append(...header.childNodes);
    header.append(button);
    button.addEventListener('click', () => {
      const descending = header.getAttribute('aria-sort') === 'ascending';
      for (const cell of row.cells) cell.removeAttribute('aria-sort');
      header.setAttribute('aria-sort', descending ? 'descending' : 'ascending');
      for (const body of table.tBodies) {
        const entries = Array.from(body.rows, (tr) => {
          const cell = tr.cells[header.cellIndex];
          const text = cell?.dataset.soValue ?? cell?.textContent.trim() ?? '';
          return { tr, value: type === 'number' && text ? Number(text) : text };
        });
        entries.sort(({ value: a }, { value: b }) => {
          const blankA = a === '' || Number.isNaN(a);
          const blankB = b === '' || Number.isNaN(b);
          if (blankA || blankB) return Number(blankA) - Number(blankB);
          return (descending ? -1 : 1) * (type === 'number' ? a - b : compare(a, b));
        });
        for (const { tr } of entries) body.append(tr);
      }
    });
  }
}

// The native dialog top layer makes the rest of the page inert. Mount notifications
// inside the active modal so they stay visible, interactive and exposed to AT.
export function toast(message, { duration = 5000, dismissLabel = 'Dismiss' } = {}) {
  const host =
    document.activeElement?.closest('dialog:modal') ||
    document.querySelector('dialog:modal') ||
    document.body;
  let region = host.querySelector(':scope > .so-toasts');
  if (!region) {
    region = document.createElement('div');
    region.className = 'so-toasts';
    region.dataset.soToasts = '';
    host.append(region);
  }
  const note = document.createElement('div');
  const text = document.createElement('span');
  const close = document.createElement('button');
  note.className = 'so-toast';
  text.setAttribute('role', 'status');
  close.type = 'button';
  close.setAttribute('aria-label', dismissLabel);
  close.textContent = '×';
  note.append(text, close);
  region.append(note);
  requestAnimationFrame(() => {
    text.textContent = message;
    if (!region.matches(':focus-within')) region.scrollTop = region.scrollHeight;
  });

  let timer;
  function pause() {
    clearTimeout(timer);
  }
  function resume() {
    pause();
    if (note.isConnected && duration > 0 && !note.matches(':hover, :focus-within'))
      timer = setTimeout(dismiss, duration);
  }
  function dismiss() {
    pause();
    note.remove();
    if (!region.children.length) region.remove();
    host.removeEventListener('close', dismiss);
  }
  note.addEventListener('pointerenter', pause);
  note.addEventListener('pointerleave', resume);
  note.addEventListener('focusin', pause);
  note.addEventListener('focusout', () => queueMicrotask(resume));
  close.addEventListener('click', dismiss);
  if (host.localName === 'dialog') host.addEventListener('close', dismiss);
  resume();
  return dismiss;
}

async function copy(source) {
  const input = source.matches('input, textarea');
  try {
    await navigator.clipboard.writeText(input ? source.value : source.textContent);
    toast('Copied to clipboard');
  } catch {
    if (input) source.select();
    else document.getSelection()?.selectAllChildren(source);
    toast('Clipboard unavailable. Copy the selected text manually.');
  }
}

function launchers() {
  document.addEventListener('click', (event) => {
    const button = event.target.closest?.('[data-so-copy], [data-so-open], [data-so-close]');
    if (!button || disabled(button) || event.defaultPrevented) return;
    event.preventDefault();
    const { soOpen, soCopy } = button.dataset;
    if (soOpen) {
      const dialog = byId(soOpen);
      if (dialog && !dialog.open) dialog.showModal?.();
    } else if (soCopy) {
      const source = byId(soCopy);
      if (source) copy(source);
    } else if (button.hasAttribute('data-so-close')) button.closest('dialog')?.close();
  });
  document.addEventListener('keydown', (event) => {
    if (
      !(event.metaKey || event.ctrlKey) ||
      event.altKey ||
      event.shiftKey ||
      event.defaultPrevented ||
      event.isComposing
    )
      return;
    const dialog = all(document, 'dialog[data-so-shortcut]').find(
      (node) => node.dataset.soShortcut.toLowerCase() === event.key.toLowerCase(),
    );
    if (dialog) {
      event.preventDefault();
      if (dialog.open) dialog.close();
      else dialog.showModal();
    }
  });
}

// Leave wheel, touch and scrollbar input to native scrolling. Derive state from
// the snapped track position so keyboard and pointer controls stay in sync.
function carousel(root) {
  const track = root.querySelector('[data-so-track]');
  if (!track?.childElementCount) return;
  const slides = Array.from(track.children);
  const prev = root.querySelector('[data-so-prev]');
  const next = root.querySelector('[data-so-next]');
  const count = root.querySelector('[data-so-count]');
  const last = slides.length - 1;
  root.setAttribute('aria-roledescription', 'carousel');
  if (!root.hasAttribute('role') && root.localName !== 'section')
    root.setAttribute('role', 'group');
  if (!track.hasAttribute('tabindex')) track.tabIndex = 0;
  for (const button of [prev, next]) button?.setAttribute('aria-controls', identify(track));
  count?.setAttribute('aria-live', 'polite');
  slides.forEach((slide, index) => {
    if (!slide.hasAttribute('role') && slide.localName === 'div')
      slide.setAttribute('role', 'group');
    slide.setAttribute('aria-roledescription', 'slide');
    if (!slide.hasAttribute('aria-label') && !slide.hasAttribute('aria-labelledby')) {
      slide.setAttribute('aria-label', index + 1 + ' / ' + slides.length);
    }
  });

  let active = -1;
  const stride = () => (track.scrollWidth - track.clientWidth) / last;
  function update(index) {
    if (index === active) return;
    active = index;
    const focus = document.activeElement;
    if (
      (focus === prev && index === 0) ||
      (focus === next && index === last) ||
      (track.contains(focus) && focus !== track && !slides[index].contains(focus))
    ) {
      track.focus({ preventScroll: true });
    }
    slides.forEach((slide, i) => {
      slide.inert = i !== index;
    });
    if (prev) prev.disabled = index === 0;
    if (next) next.disabled = index === last;
    if (count) count.textContent = index + 1 + ' / ' + slides.length;
  }

  function move(index, behavior = 'auto') {
    if (index < 0 || index > last || !last) return;
    track.scrollTo({ left: index * stride() * (track.matches(':dir(rtl)') ? -1 : 1), behavior });
  }
  function sync() {
    const step = stride();
    if (step > 0) update(Math.min(last, Math.round(Math.abs(track.scrollLeft) / step)));
  }
  update(0);
  if (!last) return;
  sync();
  prev?.addEventListener('click', () => move(active - 1));
  next?.addEventListener('click', () => move(active + 1));
  track.addEventListener('scroll', sync, { passive: true });
  track.addEventListener('keydown', (event) => {
    if (event.target !== track || event.altKey || event.metaKey || event.ctrlKey) return;
    const rtl = track.matches(':dir(rtl)');
    const destination = {
      Home: 0,
      End: last,
      ArrowLeft: active + (rtl ? 1 : -1),
      ArrowRight: active + (rtl ? -1 : 1),
    }[event.key];
    if (destination === undefined) return;
    event.preventDefault();
    move(destination);
  });
  new ResizeObserver(() => move(active, 'instant')).observe(track);
}

const widgets = [
  ['[data-so-carousel]', carousel],
  ['[data-so-tabs]', tabs],
  ['dialog[data-so-command]', command],
  ['[popover][data-so-menu]', menu],
  ['[data-so-tooltip]', tooltip],
  ['table[data-so-sort]', sortable],
].map(([selector, init]) => ({ selector, init, ready: new WeakSet() }));

/** Enhance a new subtree after inserting it. Safe to call repeatedly. */
export function enhance(root = document) {
  for (const { selector, init, ready } of widgets) {
    const nodes = all(root, selector);
    if (root.matches?.(selector)) nodes.unshift(root);
    for (const node of nodes) {
      if (ready.has(node)) continue;
      init(node);
      ready.add(node);
    }
  }
}

if (typeof document !== 'undefined') {
  launchers();
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => enhance(), { once: true });
  } else enhance();
}
