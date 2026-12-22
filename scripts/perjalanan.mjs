// Peta sungai untuk bagian "Perjalanan" dan tombol kayuh: node scripts/perjalanan.mjs

import { writeFileSync } from 'node:fs';
import { Lapis, SAMPAN, WARNA_SAMPAN, tugu } from './piksel.mjs';

const W = 300;
const H = 92;
const simpan = (nama, isi) => writeFileSync(new URL(`../assets/${nama}.svg`, import.meta.url), isi);

// Huruf 5 x 5, tiap angka satu baris.
const HURUF = {
  A: [14, 17, 31, 17, 17], D: [30, 17, 17, 17, 30], E: [31, 16, 30, 16, 31], I: [31, 4, 4, 4, 31], J: [7, 2, 2, 18, 12], K: [17, 18, 28, 18, 17],
  L: [16, 16, 16, 16, 31], N: [17, 25, 21, 19, 17], O: [14, 17, 17, 17, 14], P: [30, 17, 30, 16, 16], R: [30, 17, 30, 18, 17], S: [15, 16, 14, 1, 30], T: [31, 4, 4, 4, 4], U: [17, 17, 17, 17, 14],
};
const teks = (l, kata, x, y, c, s) => [...kata].forEach((h, i) => HURUF[h].forEach((b, j) => { for (let k = 0; k < 5; k++) if (b & (16 >> k)) l.kotak(x + (i * 6 + k) * s, y + j * s, s, s, c); }));

const TEMA = {
  malam: { tanah: '#2d3768', bintik: '#27305c', air: '#1b2450', tepi: '#46538f', riak: '#4a5a9c', teks: '#ffe3a4', daun: ['#1f4a44', '#2f7a55'], emas: '#f0953f' },
  siang: { tanah: '#f2e8cd', bintik: '#e6d8b4', air: '#5fa9c4', tepi: '#d8c79a', riak: '#b5e0e6', teks: '#8f2e12', daun: ['#3f8a5a', '#56a368'], emas: '#b23a16' },
};
const HENTI = [38, 113, 188, 263];
const sungai = (x) => 46 - 15 * Math.cos(((x - HENTI[0]) / 75) * Math.PI);

const GAMBAR = [
  (l, x, y) => { // kamus
    l.kotak(x, y + 3, 24, 16, '#b4532c');
    l.kotak(x + 2, y + 1, 10, 16, '#fffaf2');
    l.kotak(x + 12, y + 1, 10, 16, '#efe6d2');
    l.kotak(x + 11, y + 1, 1, 17, '#c9b99a');
    l.gambar(['..#', '.#.', '#..', '.#.', '..#'], x + 5, y + 5, { '#': '#e2574c' });
    l.gambar(['#..', '.#.', '..#', '.#.', '#..'], x + 15, y + 5, { '#': '#3f8fd8' });
  },
  (l, x, y) => { // gerbang sambutan
    l.kotak(x + 1, y + 4, 3, 17, '#8b8fb0');
    l.kotak(x + 21, y + 4, 3, 17, '#8b8fb0');
    l.kotak(x, y + 2, 25, 7, '#e2574c');
    for (let i = 0; i < 5; i++) l.kotak(x + 3 + i * 4, y + 5, 2, 1, '#fffaf2');
    for (let i = 0; i < 5; i++) l.kotak(x + 4 + i * 4, y + 9, 2, 2 + (i % 2), ['#ffc45c', '#5fd08a', '#5fa9f0'][i % 3]);
  },
  (l, x, y) => { // kotak suara
    l.kotak(x + 8, y - 1, 9, 9, '#fffaf2');
    l.gambar(['....#', '#..#.', '.##..'], x + 10, y + 2, { '#': '#3f9a5f' });
    l.kotak(x + 1, y + 7, 23, 13, '#3f6fb8');
    l.kotak(x + 1, y + 7, 23, 3, '#6d9be0');
    l.kotak(x + 6, y + 8, 13, 1, '#1b2450');
    l.kotak(x + 9, y + 13, 7, 4, '#ffe3a4');
  },
  (l, x, y, t) => tugu(l, x + 3, y - 3, t.emas),
];

for (const [nama, t] of Object.entries(TEMA)) {
  let benih = 3;
  const acak = (n) => Math.floor(((benih = (benih * 48271) % 2147483647) / 2147483647) * n);
  const l = new Lapis();
  l.kotak(0, 0, W, H, t.tanah);
  for (let i = 0; i < 90; i++) l.kotak(acak(W), acak(H), 2 + acak(3), 1, t.bintik);
  for (let x = 0; x < W; x += 2) l.kotak(x, Math.round(sungai(x)) - 10, 2, 20, t.tepi);
  for (let x = 0; x < W; x += 2) l.kotak(x, Math.round(sungai(x)) - 9, 2, 18, t.air);
  const riak = new Lapis();
  for (let i = 0; i < 32; i++) {
    const x = acak(W - 8);
    riak.kotak(x, Math.round(sungai(x + 2)) - 5 + acak(11), 3 + acak(3), 1, t.riak);
  }
  for (let i = 0; i < 70; i++) {
    const [x, y] = [acak(W), 4 + acak(H - 8)];
    if (Math.abs(y - sungai(x + 2)) < 17 || HENTI.some((h, k) => Math.abs(x + 2 - h) < 25 && (k % 2 ? y < 46 : y > 46))) continue;
    l.kotak(x, y, 5, 3, t.daun[i % 2]);
    l.kotak(x + 1, y - 1, 3, 1, t.daun[1]);
  }
  ['APR', 'JUL', 'OKT', 'DES'].forEach((bulan, k) => {
    const x = HENTI[k];
    const bawah = k % 2 === 0;
    GAMBAR[k](l, x - 12, bawah ? 47 : 20, t);
    teks(l, bulan, x - 17, bawah ? 74 : 5, t.teks, 2);
  });

  // Sampan berhenti sebentar di tiap persinggahan.
  const kunci = [];
  let p = 0;
  const pasang = (x) => kunci.push(`${p.toFixed(1)}%{transform:translate(${x - 10}px,${Math.round(sungai(x)) - 6}px)}`);
  for (let x = -20; x <= W + 20; x += 5) {
    pasang(x);
    if (HENTI.includes(x)) p += 7, pasang(x);
    if (HENTI.some((h) => h > x && h < x + 5)) {
      const h = HENTI.find((h) => h > x && h < x + 5);
      p += 0.5;
      pasang(h);
      p += 7;
      pasang(h);
    }
    p += 1;
  }
  const skala = 100 / (p - 1);
  const gerak = kunci.map((k) => k.replace(/^[\d.]+/, (n) => Math.min(100, n * skala).toFixed(2))).join('');
  const s = new Lapis();
  s.gambar(SAMPAN, 0, 0, { ...WARNA_SAMPAN, l: nama === 'siang' ? '#c8452a' : '#ffe9a8' });
  simpan(`perjalanan-${nama}`, `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W * 4}" height="${H * 4}" shape-rendering="crispEdges" role="img" aria-label="Peta sungai dengan empat persinggahan: April, Juli, Oktober, Desember">
<style>.s{animation:s 24s linear infinite}.a{animation:a 2.4s steps(2) infinite}.r{animation:r 5s ease-in-out infinite alternate}@keyframes a{to{transform:translateY(2px)}}@keyframes r{from{transform:translateX(-2px)}to{transform:translateX(2px)}}@keyframes s{${gerak}}@media(prefers-reduced-motion:reduce){*{animation:none!important}.s{transform:translate(65px,40px)}}</style><clipPath id="b"><rect width="${W}" height="${H}" rx="5"/></clipPath><g clip-path="url(#b)">
${l}<g class="r">${riak}</g><g class="s"><g class="a">${s}</g></g>
</g></svg>
`);
}

for (const sisi of ['kiri', 'kanan']) {
  const l = new Lapis();
  const kata = sisi.toUpperCase();
  const kiri = sisi === 'kiri';
  l.kotak(1, 0, 58, 19, '#7a3319');
  l.kotak(0, 1, 60, 17, '#7a3319');
  l.kotak(1, 0, 58, 16, '#f0953f');
  l.kotak(0, 1, 60, 14, '#f0953f');
  l.kotak(1, 0, 58, 1, '#ffc98a');
  l.gambar(kiri ? ['...#', '..##', '.###', '####', '.###', '..##', '...#'] : ['#...', '##..', '###.', '####', '###.', '##..', '#...'], kiri ? 8 : 48, 5, { '#': '#3a1508' });
  teks(l, kata, kiri ? 22 : 12, 6, '#3a1508', 1);
  simpan(`tombol-${sisi}`, `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 60 19" width="300" height="95" shape-rendering="crispEdges" role="img" aria-label="Kayuh ${sisi}">${l}</svg>\n`);
}
