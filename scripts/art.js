// The same three cuts define the wordmark and the stamp on the top sheet.
export const stamp = 'M2 13 12 3h26L28 13zm0 12 10-10h26L28 25zm0 12 10-10h26L28 37z';

const grid = Array.from({ length: 21 }, (_, i) => `<path d="M-50 ${i * 34 - 275}l700 370"/>`).join(
  '',
);
const face =
  'M-181 -10 Q-200 0 -181 10 L-19 96 Q0 106 19 96 L181 10 Q200 0 181 -10 L19 -96 Q0 -106 -19 -96 Z';
const side = 'M-190.5 0v8q0 5 9.5 10l162 86q19 10 38 0l162 -86q9.5 -5 9.5 -10V0L0 99Z';
const sheet = (y, top = false) => `<g transform="translate(300 ${y})">
 <g class="${top ? 'top-sheet' : 'lower-sheet'}">
 <path d="${side}" fill="url(#${top ? 'amber-edge' : 'edge'})" stroke="${top ? '#df4411' : '#a1a1a1'}" stroke-width=".75"/>
 <path d="${face}" fill="url(#${top ? 'amber' : 'glass'})" stroke="${top ? '#eb4a12' : '#c0c1c3'}" stroke-width="1"/>
 ${
   top
     ? `<path d="${face}" opacity=".24" filter="url(#grain)" fill="#f05c17" clip-path="url(#face)"/>
 <g transform="matrix(2.28 1.21 -2.28 1.21 0 -48.4)"><path fill="#fff" d="${stamp}"/></g>`
     : `<g clip-path="url(#face)"><use href="#microgrid" opacity=".26" stroke="#b5b6bc" stroke-width=".65"/>
 <path d="${face}" transform="translate(0 -68)" fill="#535155" opacity=".27" filter="url(#near-shadow)"/>
 <path d="${face}" transform="translate(0 -25)" fill="${y === 218 ? '#ff7237' : '#fff'}" opacity="${y === 218 ? '.28' : '.52'}" filter="url(#near-shadow)"/></g>`
 }
 <path d="${face}" transform="scale(.99 .981)" fill="none" stroke="white" opacity="${top ? '.36' : '.94'}" stroke-width="1.6"/>
 <path d="M-190 1q0 5 9 10l162 86q19 10 38 0l162 -86q9 -5 9 -10" fill="none" stroke="white" opacity=".6"/>
 </g></g>`;
export const art = `<div class="art" aria-hidden="true">
<svg viewBox="0 0 600 440" xmlns="http://www.w3.org/2000/svg" fill="none">
<defs>
<linearGradient id="glass" x2=".46" y2="1"><stop stop-color="#e7e7e9" stop-opacity=".9"/><stop offset=".54" stop-color="#fafafa" stop-opacity=".87"/><stop offset="1" stop-color="#fff" stop-opacity=".92"/></linearGradient>
<linearGradient id="edge"><stop stop-color="#bbb"/><stop offset=".025" stop-color="#eee"/><stop offset=".46" stop-color="#dfdfe0"/><stop offset=".5" stop-color="#fafafa"/><stop offset=".55" stop-color="#cacaca"/><stop offset=".97" stop-color="#bdbec1"/><stop offset=".987" stop-color="#eeeeef"/><stop offset="1" stop-color="#a4a5a8"/></linearGradient>
<linearGradient id="amber" x1=".2" y1="0" x2=".6" y2="1"><stop stop-color="#ff7436"/><stop offset=".58" stop-color="#ff5b1b"/><stop offset="1" stop-color="#ff4a0d"/></linearGradient>
<linearGradient id="amber-edge"><stop stop-color="#e64400"/><stop offset=".025" stop-color="#ff864a"/><stop offset=".46" stop-color="#ff631d"/><stop offset=".5" stop-color="#ff9351"/><stop offset=".54" stop-color="#eb4205"/><stop offset=".973" stop-color="#d93a06"/><stop offset=".988" stop-color="#ff6d1c"/><stop offset="1" stop-color="#ed3b06"/></linearGradient>
<filter id="grain" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency=".79" numOctaves="3" stitchTiles="stitch"/><feColorMatrix type="saturate" values="0"/><feBlend in2="SourceGraphic" mode="multiply"/></filter>
<filter id="soft-shadow" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="18"/></filter>
<filter id="near-shadow" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="9"/></filter>
<clipPath id="face"><path d="${face}"/></clipPath>
<g id="microgrid">${grid}</g>
<radialGradient id="fade"><stop offset=".4" stop-color="white"/><stop offset="1" stop-color="white" stop-opacity="0"/></radialGradient>
<mask id="paper"><ellipse cx="300" cy="220" rx="345" ry="245" fill="url(#fade)"/></mask>
</defs>
<g stroke="currentColor" mask="url(#paper)">
<use href="#microgrid" transform="translate(0 -24)" stroke-width=".65" opacity=".14"/>
<use href="#microgrid" transform="translate(0 -24) scale(1 -1) translate(0 -392)" stroke-width=".65" opacity=".14"/>
</g>
<path d="M108 132V306M492 132V306M300 22V418" stroke="currentColor" opacity=".33" stroke-dasharray="3 4"/>
<path d="M60 94h12m-6 -6v12m457 213h12m-6 -6v12M88 335h12m-6 -6v12M500 72h12m-6 -6v12" stroke="currentColor" opacity=".48" stroke-width="1.2"/>
<path d="${face}" transform="translate(300 323) scale(.96 .88)" fill="#25242a" opacity=".21" filter="url(#soft-shadow)"/>
<path d="${face}" transform="translate(300 311) scale(.98)" fill="#292731" opacity=".14" filter="url(#near-shadow)"/>
${sheet(299)}${sheet(218)}${sheet(137, true)}
</svg></div>`;
