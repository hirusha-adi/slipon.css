const get = (id) => document.getElementById(id);
const studio = document.querySelector('.studio');
if (studio) {
  const sample = studio.querySelector('[data-sample]');
  const radius = get('radius'),
    mode = get('appearance'),
    density = get('density');
  const theme = () => {
    const name = sample.dataset.theme;
    sample.dataset.mode = mode.value;
    sample.dataset.density = density.value;
    get('palette-label').textContent = name.charAt(0).toUpperCase() + name.slice(1);
    sample.style.setProperty('--so-radius', radius.value / 16 + 'rem');
    get('radius-label').textContent = radius.value + 'px';
    const compact = density.value === 'compact' ? ' data-density="compact"' : '';
    const adjustment =
      radius.value === '8' ? '' : '\n  style="--so-radius: ' + radius.value / 16 + 'rem"';
    get('settings-code').textContent =
      `<html lang="en" data-theme="${name}" data-mode="${mode.value}"${compact}${adjustment}>`;
  };
  studio.addEventListener('input', theme);
  studio.addEventListener('palette', theme);
  get('restore').onclick = () => {
    radius.value = 8;
    mode.value = 'light';
    density.value = 'default';
    studio.querySelector('[data-swatch=cobalt]').click();
  };
  theme();
  get('tasks').onchange = () => {
    const count = get('tasks').querySelectorAll(':checked').length;
    get('steps').textContent = count + ' of 3 tasks';
    sample.querySelector('progress').value = count;
  };
  sample.querySelector('[data-so-open]').onclick = () => {
    const name = sample.querySelector('form input').value;
    const view = sample.querySelector('form select').value;
    const email = sample.querySelector('input[role=switch]').checked;
    sample.querySelector('dialog p').textContent =
      (name || 'Untitled workspace') + ' · ' + view + ' · Weekly email ' + (email ? 'on' : 'off');
  };
}

const editor = get('editor');
if (editor) {
  const theme = get('play-theme'),
    mode = get('play-mode'),
    styled = get('styled');
  const link = document.querySelector('link[rel=stylesheet]').href;
  const css = await fetch(link).then((r) => {
    if (!r.ok) throw Error('CSS unavailable');
    return r.text();
  });
  const src =
    'https://cdn.jsdelivr.net/gh/hirusha-adi/slipon.css@v' +
    document.documentElement.dataset.version +
    '/dist/slipon.min.css';
  function doc(live) {
    const attributes = styled.checked
      ? ` data-theme="${theme.value.toLowerCase()}" data-mode="${mode.value.toLowerCase()}"`
      : '';
    const stylesheet = live
      ? '<style>' + css + '</style>'
      : `<link rel="stylesheet" href="${src}">`;
    const policy = live
      ? `<meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'unsafe-inline'; img-src data:; base-uri 'none'; form-action 'none'">`
      : '';
    return `<!doctype html>
<html lang="en"${attributes}>
<head>
  <meta charset="utf-8">
  ${policy}
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>SlipOn.css playground</title>
  ${styled.checked ? stylesheet : ''}
</head>
<body>
${editor.value}
</body>
</html>`;
  }
  let timer;
  const render = () => {
    clearTimeout(timer);
    get('result').srcdoc = doc(true);
  };
  editor.oninput = () => {
    clearTimeout(timer);
    timer = setTimeout(render, 140);
  };
  [theme, mode, styled].forEach((control) => (control.onchange = render));
  const reset = () => {
    editor.value =
      document.querySelectorAll('.starter')[get('starter').selectedIndex].content.textContent;
    render();
  };
  get('starter').onchange = reset;
  get('reset-editor').onclick = reset;
  get('export').onclick = () => {
    const url = URL.createObjectURL(new Blob([doc(false)], { type: 'text/html' }));
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = 'slipon-example.html';
    anchor.click();
    setTimeout(() => URL.revokeObjectURL(url), 5000);
  };
  render();
}
