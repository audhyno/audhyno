// Sampan memanen eceng gondok: satu rumpun untuk satu hari yang ada kontribusinya.
// GITHUB_TOKEN=... node scripts/panen.mjs   (dijalankan tiap hari oleh .github/workflows/panen.yml)

import { writeFileSync } from 'node:fs';
import { Lapis, SAMPAN } from './piksel.mjs';

const W = 300;
const H = 62;
const X0 = 18;
const Y0 = 14;
const PETAK = 5;

const TEMA = {
  malam: { air: '#1b2450', petak: '#26316a', riak: '#4a5a9c', tepi: '#2d3768', garis: '#3b4680', daun: ['#2f7a55', '#48a06a'], bunga: '#c9a2ff', lampu: '#ffe9a8' },
  siang: { air: '#5fa9c4', petak: '#76b8cf', riak: '#b5e0e6', tepi: '#f2e8cd', garis: '#d8c79a', daun: ['#2f7d4c', '#4c9c5c'], bunga: '#8a4fd0', lampu: '#c8452a' },
};

// Makin banyak kontribusinya, makin rimbun rumpunnya.
const RUMPUN = [
  ['.....', '.ab..', 'abba.', '.aab.', '.....'],
  ['.ab..', 'abbab', 'aabba', '.abaa', '.....'],
  ['..f..', '.aba.', 'ababa', '.aba.', '.....'],
  ['.f.f.', 'abfba', 'babab', 'ababa', '.aba.'],
];
const TINGKAT = { FIRST_QUARTILE: 0, SECOND_QUARTILE: 1, THIRD_QUARTILE: 2, FOURTH_QUARTILE: 3 };

const jawab = await fetch('https://api.github.com/graphql', {
  method: 'POST',
  headers: { authorization: `bearer ${process.env.GITHUB_TOKEN}`, 'user-agent': 'panen' },
  body: JSON.stringify({
    query: '{user(login:"audhyno"){contributionsCollection{contributionCalendar{weeks{contributionDays{weekday contributionLevel}}}}}}',
  }),
});
const isi = await jawab.json();
if (!isi.data?.user) throw new Error(`GitHub menjawab ${jawab.status}: ${JSON.stringify(isi.errors ?? isi)}`);
const minggu = isi.data.user.contributionsCollection.contributionCalendar.weeks;

const hari = minggu.flatMap((m, i) => m.contributionDays.map((d) => ({ i, x: X0 + i * PETAK, y: Y0 + d.weekday * PETAK, t: TINGKAT[d.contributionLevel] })));

// Minggu demi minggu ke kanan. Di tiap minggu mulai dari ujung yang paling dekat.
const rute = [];
let y = Y0 + 3 * PETAK;
for (let i = 0; i < minggu.length; i++) {
  const m = hari.filter((h) => h.i === i && h.t !== undefined);
  if (!m.length) continue;
  if (Math.abs(m.at(-1).y - y) < Math.abs(m[0].y - y)) m.reverse();
  rute.push(...m);
  y = m.at(-1).y;
}

const titik = [{ x: -30, y: Y0 + 3 * PETAK }, ...rute, { x: W + 30, y }];
let jauh = 0;
titik.forEach((p, i) => (p.jarak = jauh += i ? Math.hypot(p.x - titik[i - 1].x, p.y - titik[i - 1].y) : 0));
const lama = Math.round(Math.min(45, Math.max(18, jauh / 20)));
const saat = (p) => ((p.jarak / jauh) * 94).toFixed(2); // sisanya jeda sebelum tumbuh lagi

let benih = 11;
const acak = (n) => Math.floor(((benih = (benih * 48271) % 2147483647) / 2147483647) * n);

function gambar(t) {
  benih = 11;
  const dasar = new Lapis();
  dasar.kotak(0, 0, W, H, t.air);
  dasar.kotak(0, 0, W, 5, t.tepi);
  dasar.kotak(0, H - 5, W, 5, t.tepi);
  dasar.kotak(0, 5, W, 1, t.garis);
  dasar.kotak(0, H - 6, W, 1, t.garis);
  for (let i = 0; i < 24; i++) {
    const [x, atas] = [acak(W), i % 2];
    dasar.kotak(x, atas ? 2 : H - 4, 5, 3, t.daun[0]);
    dasar.kotak(x + 1, atas ? 1 : H - 5, 3, 1, t.daun[1]);
  }
  for (const h of hari) dasar.kotak(h.x + 1, h.y + 1, 3, 3, t.petak);
  const riak = new Lapis();
  for (let i = 0; i < 26; i++) riak.kotak(acak(W), 8 + acak(H - 16), 3 + acak(5), 1, t.riak);

  let gaya = `.p{animation:${lama}s step-end infinite}.s{animation:s ${lama}s linear infinite}.a{animation:a 2.4s steps(2) infinite}.r{animation:r 5s ease-in-out infinite alternate}@keyframes a{to{transform:translateY(2px)}}@keyframes r{from{transform:translateX(-4px)}to{transform:translateX(4px)}}@keyframes s{${titik.map((p) => `${saat(p)}%{transform:translate(${p.x - 8}px,${p.y - 4}px)}`).join('')}to{transform:translate(${W + 22}px,${y - 4}px)}}`;
  const rumpun = rute.map((h, i) => {
    const l = new Lapis();
    l.gambar(RUMPUN[h.t], h.x, h.y, { a: t.daun[0], b: t.daun[1], f: t.bunga });
    gaya += `@keyframes p${i}{0%{opacity:1}${saat(h)}%{opacity:0}98%{opacity:1}}`;
    return `<g class="p" style="animation-name:p${i}">${l}</g>`;
  });
  gaya += `@media(prefers-reduced-motion:reduce){*{animation:none!important}.s{transform:translate(4px,${Y0 + 11}px)}}`;

  const sampan = new Lapis();
  sampan.gambar(SAMPAN, 0, 0, { h: '#e9d9a0', s: '#b57a4e', b: '#f2b632', k: '#4a3325', c: '#a8512c', e: '#6e3220', d: '#d8b27a', l: t.lampu });
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W * 4}" height="${H * 4}" shape-rendering="crispEdges" role="img" aria-label="Sampan memanen eceng gondok dari kontribusi GitHub">
<style>${gaya}</style><clipPath id="b"><rect width="${W}" height="${H}" rx="5"/></clipPath><g clip-path="url(#b)">
${dasar}<g class="r">${riak}</g>
${rumpun.join('')}
<g class="s"><g class="a">${sampan}</g></g>
</g></svg>
`;
}

for (const [nama, t] of Object.entries(TEMA)) writeFileSync(new URL(`../assets/panen-${nama}.svg`, import.meta.url), gambar(t));
console.log(`${rute.length} rumpun, ${lama} detik`);
