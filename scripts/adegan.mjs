// Empat adegan kecil untuk bagian "Di luar web": node scripts/adegan.mjs

import { writeFileSync } from 'node:fs';
import { Lapis, orang } from './piksel.mjs';

const W = 140;
const H = 64;
const lapis = (f) => {
  const l = new Lapis();
  f(l);
  return `${l}`;
};
const sosok = (b, x, y) => lapis((l) => l.gambar(b, x, y, orang.warna)); // kaki ada di baris ke-35

function simpan(nama, label, langit, gaya, isi) {
  writeFileSync(
    new URL(`../assets/${nama}.svg`, import.meta.url),
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W * 5}" height="${H * 5}" shape-rendering="crispEdges" role="img" aria-label="${label}">
<style>${gaya}@media(prefers-reduced-motion:reduce){*{animation:none!important}}</style><clipPath id="b"><rect width="${W}" height="${H}" rx="4"/></clipPath><g clip-path="url(#b)"><path fill="${langit}" d="M0 0h${W}v${H}H0z"/>${isi}</g></svg>
`,
  );
}

// Papan Arduino, kabel, dan tiga lampu yang menyala bergantian.
{
  const papan = lapis((l) => {
    l.kotak(0, 52, W, 12, '#6b4a34');
    l.kotak(0, 52, W, 1, '#8a6245');
    l.kotak(12, 19, 58, 35, '#0b5f66');
    l.kotak(12, 17, 58, 34, '#12868c');
    l.kotak(7, 22, 13, 9, '#c3c8d4');
    l.kotak(7, 29, 13, 2, '#8d93a6');
    l.kotak(9, 40, 11, 7, '#23222b');
    l.kotak(26, 19, 40, 4, '#23222b');
    l.kotak(32, 45, 34, 4, '#23222b');
    for (let x = 27; x < 65; x += 3) l.kotak(x, 20, 1, 2, '#c9a24a');
    for (let x = 33; x < 65; x += 3) l.kotak(x, 46, 1, 2, '#c9a24a');
    l.kotak(34, 35, 28, 6, '#23222b');
    l.kotak(36, 36, 9, 1, '#5b6277');
    for (let x = 35; x < 62; x += 3) l.kotak(x, 34, 1, 1, '#c3c8d4'), l.kotak(x, 41, 1, 1, '#c3c8d4');
    l.kotak(24, 27, 5, 5, '#c3c8d4');
    l.kotak(25, 28, 3, 3, '#b4532c');
    l.kotak(88, 32, 44, 22, '#cfd2dc');
    l.kotak(88, 30, 44, 21, '#f1f1ee');
    for (let x = 91; x < 130; x += 3) for (const y of [40, 43, 46]) l.kotak(x, y, 1, 1, '#a5a8b5');
    [['#e2574c', 8], ['#ffc45c', 11], ['#5fd08a', 14]].forEach(([c, y], i) => {
      const [a, b] = [36 + i * 9, 96 + i * 13];
      l.kotak(a, y, 1, 13 - i * 3, c);
      l.kotak(a, y, b - a, 1, c);
      l.kotak(b - 1, y, 1, 28, c);
      l.kotak(b + 1, 30, 1, 10, '#8d93a6');
      l.kotak(b + 3, 30, 1, 10, '#8d93a6');
    });
  });
  const lampu = ['#e2574c', '#ffc45c', '#5fd08a'].map((c, i) => {
    const x = 96 + i * 13;
    const bola = (warna) => lapis((l) => (l.kotak(x, 24, 5, 6, warna), l.kotak(x + 1, 23, 3, 1, warna)));
    return `<g opacity=".35">${bola(c)}</g><g class="n n${i}"><path fill="${c}" opacity=".22" d="M${x - 3} 20h11v12h-11z"/>${bola(c)}${lapis((l) => l.kotak(x + 1, 25, 1, 2, '#ffffff'))}</g>`;
  });
  simpan('adegan-arduino', 'Papan Arduino dengan tiga lampu yang menyala bergantian', '#221f45',
    '.n{animation:n 1.8s step-end infinite}.n1{animation-delay:-1.2s}.n2{animation-delay:-.6s}.d{animation:n .9s step-end infinite}@keyframes n{0%{opacity:1}34%{opacity:0}}',
    papan + lampu.join('') + `<g class="d">${lapis((l) => l.kotak(64, 30, 2, 2, '#ffe3a4'))}</g>`);
}

// Obby: balok lewat, orangnya melompat di tiap celah.
{
  const J = 46; // jarak antarbalok
  const balok = lapis((l) => {
    for (let i = 0; i < 5; i++) {
      const c = ['#e2574c', '#f0953f', '#5fd08a', '#5fa9f0', '#b07cf0'][i % 5];
      for (const k of [i, i + 5]) {
        l.kotak(k * J, 53, 30, 11, c);
        l.kotak(k * J, 53, 30, 2, '#ffffff55');
        l.kotak(k * J, 60, 30, 4, '#00000033');
      }
    }
  });
  const jauh = lapis((l) => {
    for (let i = 0; i < 16; i++) l.kotak(i * 20 + ((i % 8) * 7) % 11, 10 + (((i % 8) * 13) % 32), 7, 3, '#3a3f80');
  });
  simpan('adegan-roblox', 'Audhyno melompati balok warna-warni di lintasan obby', '#1b2052',
    `.b{animation:b 7s linear infinite}.j{animation:b2 16s linear infinite}.o{animation:o 1.4s linear infinite}.x,.y,.z{animation:1.4s step-end infinite}.x{animation-name:x}.y,.z{visibility:hidden}.y{animation-name:y}.z{animation-name:z}@keyframes b{to{transform:translateX(-${J * 5}px)}}@keyframes b2{to{transform:translateX(-160px)}}@keyframes o{0%,36%{transform:translateY(0)}45%{transform:translateY(-8px)}55%{transform:translateY(-14px)}68%{transform:translateY(-16px)}80%{transform:translateY(-14px)}91%{transform:translateY(-8px)}to{transform:translateY(0)}}@keyframes x{0%{visibility:visible}12%{visibility:hidden}24%{visibility:visible}36%{visibility:hidden}}@keyframes y{12%{visibility:visible}24%{visibility:hidden}}@keyframes z{36%{visibility:visible}}`,
    `<g class="j">${jauh}</g><g transform="translate(43)"><g transform="translate(-${J})"><g class="b">${balok}</g></g></g><g class="o"><g class="x">${sosok(orang.samping.lari1, 36, 18)}</g><g class="y">${sosok(orang.samping.lari2, 36, 18)}</g><g class="z">${sosok(orang.samping.lompat, 36, 18)}</g></g>`);
}

// Jendela bidik kamera, papan klap, dan lampu rekam.
{
  const latar = lapis((l) => {
    l.kotak(0, 0, W, 50, '#5a2438');
    for (let x = 0; x < W; x += 14) l.kotak(x, 0, 6, 50, '#6d2c42');
    l.kotak(0, 50, W, 14, '#3a2a35');
    l.kotak(0, 50, W, 1, '#8a4a50');
    for (const [x, y, a, b] of [[6, 5, 1, 1], [133, 5, -1, 1], [6, 58, 1, -1], [133, 58, -1, -1]]) {
      l.kotak(a > 0 ? x : x - 9, y, 10, 1, '#fffaf2');
      l.kotak(x, b > 0 ? y : y - 7, 1, 8, '#fffaf2');
    }
  });
  const klap = lapis((l) => {
    l.kotak(96, 33, 28, 18, '#23222b');
    l.kotak(96, 38, 28, 1, '#fffaf2');
    l.kotak(105, 39, 1, 12, '#5b6277');
    l.kotak(114, 39, 1, 12, '#5b6277');
    l.kotak(99, 44, 4, 1, '#fffaf2');
    l.kotak(108, 44, 4, 1, '#fffaf2');
    l.kotak(117, 44, 4, 1, '#fffaf2');
  });
  const lengan = lapis((l) => {
    l.kotak(96, 28, 28, 5, '#fffaf2');
    for (let x = 98; x < 124; x += 8) for (let i = 0; i < 5; i++) l.kotak(x + i, 32 - i, 4 - Math.max(0, x + i + 4 - 124), 1, '#23222b');
  });
  simpan('adegan-film', 'Audhyno melambai di jendela bidik kamera di sebelah papan klap', '#5a2438',
    '.m{animation:m 1.2s step-end infinite}.k{transform-origin:97px 33px;animation:k 3s ease-in infinite}.p,.q{animation:.8s step-end infinite}.p{animation-name:p}.q{visibility:hidden;animation-name:q}@keyframes m{50%{opacity:0}}@keyframes k{0%,60%{transform:rotate(-24deg)}68%,86%{transform:rotate(0)}to{transform:rotate(-24deg)}}@keyframes p{50%{visibility:hidden}}@keyframes q{50%{visibility:visible}}',
    `${latar}<g class="p">${sosok(orang.bingkai.lambai1, 46, 22)}</g><g class="q">${sosok(orang.bingkai.lambai2, 46, 22)}</g>${klap}<g class="k">${lengan}</g><g class="m">${lapis((l) => (l.kotak(11, 10, 5, 5, '#ff4d4d'), l.kotak(12, 9, 3, 7, '#ff4d4d'), l.kotak(10, 11, 7, 3, '#ff4d4d')))}</g>`);
}

// Grafik lilin yang muncul satu per satu, dengan garis rata-ratanya. Angkanya karangan.
{
  const tutup = [40, 36, 39, 33, 28, 31, 35, 30, 24, 27, 21, 25, 30, 26, 20, 23, 17, 21];
  const kisi = lapis((l) => {
    for (let y = 10; y < 60; y += 11) for (let x = 2; x < W; x += 5) l.kotak(x, y, 2, 1, '#26355a');
  });
  const lilin = tutup.map((b, i) => {
    const a = i ? tutup[i - 1] : 44;
    const x = 8 + i * 7;
    const c = b < a ? '#5fd08a' : '#e2574c';
    const isi = lapis((l) => {
      l.kotak(x + 2, Math.min(a, b) - 3 - (i % 3), 1, Math.abs(a - b) + 7 + (i % 3), c);
      l.kotak(x, Math.min(a, b), 5, Math.abs(a - b), c);
      l.kotak(x, 58 - ((i * 5) % 7), 5, 6 + ((i * 5) % 7), `${c}55`);
    });
    return [isi, ((i / tutup.length) * 65).toFixed(1)];
  });
  let rata = 44;
  const garis = tutup.map((b, i) => `${i ? 'L' : 'M'}${10.5 + i * 7} ${(rata += (b - rata) * 0.3).toFixed(1)}`).join('');
  simpan('adegan-pasar', 'Grafik lilin yang bergerak dengan garis rata-rata', '#141d3a',
    `.c{animation:9s step-end infinite}.g{stroke-dasharray:1;animation:g 9s linear infinite}@keyframes g{0%{stroke-dashoffset:1}65%,to{stroke-dashoffset:0}}${lilin.map(([, s], i) => `@keyframes c${i}{0%{opacity:0}${s === '0.0' ? '0.1' : s}%{opacity:1}}`).join('')}`,
    kisi + lilin.map(([l], i) => `<g class="c" style="animation-name:c${i}">${l}</g>`).join('') + `<path class="g" pathLength="1" shape-rendering="auto" fill="none" stroke="#ffc45c" stroke-width="1.5" d="${garis}"/>`);
}
