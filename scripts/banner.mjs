// Menggambar banner profil: node scripts/banner.mjs
// Hasilnya assets/banner-malam.svg (mode gelap) dan assets/banner-siang.svg (mode terang).

import { readFileSync, writeFileSync } from 'node:fs';

const W = 300;
const H = 136;
const orang = JSON.parse(readFileSync(new URL('./orang.json', import.meta.url), 'utf8'));

// Satu gedung untuk satu karya. Tambah angka di sini kalau ada karya baru.
const GEDUNG = [15, 22, 18, 27, 13, 20, 31, 17, 24, 14, 21, 28, 16, 25, 19, 34, 15, 23, 18, 29, 14, 26, 20, 16];

const TEMA = {
  malam: {
    langit: ['#141432', '#1a1b40', '#22244f', '#2c2e60', '#3a3870'],
    gedung: ['#3b2a6b', '#5a2438', '#1f3f73', '#5b4322', '#1d5560', '#2c2f86'],
    jendela: ['#ffd98a', '#ffc45c'], redup: '#ffffff14', nyala: 0.62,
    air: '#1b2450', riak: '#4a5a9c', tepi: '#28305f', tanah: '#2d3768', tanah2: '#27305c', pohon: ['#1f4a44', '#2a5c4e'],
    garis: '#c9c6dd', muka: '#ffe3a4', sisi: ['#f0953f', '#d9762f', '#b4532c'], bayang: '#1c2247', teks: '#ffe3a4', batu: '#8b8fb0', emas: '#f0953f',
  },
  siang: {
    langit: ['#7fc4e8', '#93cfeb', '#a9daed', '#c2e5ee', '#dceeea'],
    gedung: ['#8f7fd0', '#d9776a', '#5f9bd6', '#dcae5c', '#4fa8a4', '#7484d8'],
    jendela: ['#fff6da', '#f4fbff'], redup: '#1b1f4a30', nyala: 0.5,
    air: '#5fa9c4', riak: '#b5e0e6', tepi: '#d8c79a', tanah: '#f2e8cd', tanah2: '#e9dcba', pohon: ['#3f8a5a', '#56a368'],
    garis: '#b23a16', muka: '#ffb84d', sisi: ['#e0752c', '#c65a22', '#9c3f1a'], bayang: '#cfc3b4', teks: '#8f2e12', batu: '#8a8494', emas: '#b23a16',
  },
};

const HURUF = {
  A: '.#######. ######### ###...### ###...### ###...### ######### ######### ###...### ###...### ###...###',
  U: '###...### ###...### ###...### ###...### ###...### ###...### ###...### ###...### ######### .#######.',
  D: '########. ######### ###...### ###...### ###...### ###...### ###...### ###...### ######### ########.',
  H: '###...### ###...### ###...### ###...### ######### ######### ###...### ###...### ###...### ###...###',
  Y: '###...### ###...### ###...### ###...### ######### .#######. ...###... ...###... ...###... ...###...',
  N: '###...### ####..### #####.### ######### ######### ###.##### ###..#### ###...### ###...### ###...###',
  O: '.#######. ######### ###...### ###...### ###...### ###...### ###...### ###...### ######### .#######.',
};

// Huruf kecil 5 x 5: tiap angka satu baris, lima bit.
const KECIL = {
  A: [14, 17, 31, 17, 17], B: [30, 17, 30, 17, 30], E: [31, 16, 30, 16, 31], G: [15, 16, 19, 17, 15], I: [31, 4, 4, 4, 31],
  K: [17, 18, 28, 18, 17], L: [16, 16, 16, 16, 31], N: [17, 25, 21, 19, 17], P: [30, 17, 30, 16, 16], S: [15, 16, 14, 1, 30],
  T: [31, 4, 4, 4, 4], U: [17, 17, 17, 17, 14], W: [17, 17, 21, 27, 17], Y: [17, 10, 4, 4, 4],
};

// Acak yang selalu sama, supaya gambar tidak berubah tiap kali dibuat.
let benih = 7;
const acak = () => ((benih = (benih * 48271) % 2147483647) / 2147483647);
const pilih = (a) => a[Math.floor(acak() * a.length)];

/** Kumpulan kotak, digabung jadi satu path per warna berurutan. */
class Lapis {
  isi = [];
  kotak(x, y, w, h, c) {
    const akhir = this.isi.at(-1);
    const d = `M${x} ${y}h${w}v${h}h${-w}z`;
    if (akhir?.c === c) akhir.d += d;
    else this.isi.push({ c, d });
  }
  gambar(baris, x, y, warna, skala = 1) {
    for (const [huruf, c] of Object.entries(warna))
      baris.forEach((b, j) => {
        for (const m of b.matchAll(new RegExp(`${huruf}+`, 'g'))) this.kotak(x + m.index * skala, y + j * skala, m[0].length * skala, skala, c);
      });
  }
  toString() {
    return this.isi.map(({ c, d }) => `<path fill="${c}" d="${d}"/>`).join('');
  }
}

function banner(nama) {
  benih = 7;
  const t = TEMA[nama];
  const malam = nama === 'malam';
  const DASAR = 52; // kaki gedung
  const AIR = 56;
  const DARAT = 72;
  const TOP = 82; // puncak huruf besar

  const latar = new Lapis();
  t.langit.forEach((c, i) => latar.kotak(0, i * 11, W, 11, c));

  const kelip = [new Lapis(), new Lapis(), new Lapis()];
  if (malam) {
    for (let i = 0; i < 60; i++) kelip[i % 3].kotak(Math.floor(acak() * W), Math.floor(acak() * 34), 1, 1, i % 5 ? '#c9cdf5' : '#ffe3a4');
    for (const [y, x, w] of [[5, 262, 6], [6, 260, 9], [7, 259, 7], [8, 258, 6], [9, 258, 6], [10, 258, 6], [11, 259, 7], [12, 260, 9], [13, 262, 6]]) latar.kotak(x, y, w, 1, '#ffe9bd');
  } else {
    for (const [y, x, w] of [[5, 261, 6], [6, 259, 10], [7, 258, 12], [8, 257, 14], [9, 257, 14], [10, 257, 14], [11, 257, 14], [12, 258, 12], [13, 259, 10], [14, 261, 6]]) latar.kotak(x, y, w, 1, '#fff3c4');
  }

  const awan = new Lapis();
  if (!malam)
    for (const [x, y] of [[20, 9], [110, 5], [200, 13]]) {
      awan.kotak(x + 5, y, 10, 2, '#ffffff');
      awan.kotak(x, y + 2, 22, 3, '#ffffff');
      awan.kotak(x + 3, y + 5, 14, 1, '#ffffffaa');
    }

  // Kota di seberang sungai.
  const kota = new Lapis();
  const lampu = [new Lapis(), new Lapis(), new Lapis()];
  kota.kotak(0, DASAR, W, AIR - DASAR, t.tepi);
  GEDUNG.forEach((tinggi, i) => {
    const x = 7 + i * 12;
    const y = DASAR - tinggi;
    const c = t.gedung[(i * 5 + (i >> 2)) % 6];
    kota.kotak(x, y, 9, tinggi, c);
    kota.kotak(x + 7, y, 2, tinggi, '#0000002e');
    if (i % 3 === 0) kota.kotak(x + 1, y - 3, 4, 3, c);
    if (i % 5 === 1) kota.kotak(x + 3, y - 5, 1, 5, t.batu);
    for (let b = y + 2; b < DASAR - 2; b += 3)
      for (const k of [1, 3, 5]) {
        const hidup = acak() < t.nyala;
        (hidup ? (acak() < 0.25 ? lampu[Math.floor(acak() * 3)] : kota) : kota).kotak(x + k, b, 1, 2, hidup ? pilih(t.jendela) : t.redup);
      }
  });
  for (let i = 0; i < 26; i++) {
    const x = Math.floor(acak() * W);
    kota.kotak(x, DASAR - 3, 4, 3, pilih(t.pohon));
    kota.kotak(x + 1, DASAR - 4, 2, 1, t.pohon[1]);
  }

  // Sungai Kapuas.
  const sungai = new Lapis();
  sungai.kotak(0, AIR, W, DARAT - AIR, t.air);
  const riak = [new Lapis(), new Lapis()];
  for (let i = 0; i < 46; i++) riak[i % 2].kotak(Math.floor(acak() * W), AIR + 1 + Math.floor(acak() * 14), 3 + Math.floor(acak() * 7), 1, t.riak);

  const sampan = new Lapis();
  sampan.gambar(
    ['.........hh.........', '........hhhh........', '.........ss.....l...', '........bbbb....k...', '........bbbbd...k...', 'c.......bbb.d...k..c', 'cccccccccccccdcccccc', '.ccccccccccccdccccc.', '..eeeeeeeeeeedeeee..'],
    0, 0,
    { h: '#e9d9a0', s: '#b57a4e', b: '#f2b632', k: '#4a3325', c: '#a8512c', e: '#6e3220', d: '#d8b27a', l: malam ? '#ffe9a8' : '#c8452a' },
  );

  // Daratan, garis khatulistiwa, dan nama.
  const darat = new Lapis();
  darat.kotak(0, DARAT, W, H - DARAT, t.tanah);
  darat.kotak(0, DARAT, W, 1, t.tepi);
  for (let i = 0; i < 70; i++) darat.kotak(Math.floor(acak() * W), DARAT + 3 + Math.floor(acak() * (H - DARAT - 4)), 2 + Math.floor(acak() * 3), 1, t.tanah2);
  for (let x = 2; x < W; x += 9) darat.kotak(x, 101, 5, 1, t.garis);

  const kata = 'AUDHYNO';
  const X0 = 41;
  const semua = [...kata].map((h, i) => [HURUF[h].split(' '), X0 + i * 31]);
  for (let k = 0; k < 4; k++) for (const [b, x] of semua) darat.gambar(b, x + 3 + k, TOP + 8 + k, { '#': t.bayang }, 3);
  for (let k = 7; k > 0; k--) for (const [b, x] of semua) darat.gambar(b, x, TOP + k, { '#': t.sisi[k > 5 ? 2 : k > 2 ? 1 : 0] }, 3);
  for (const [b, x] of semua) darat.gambar(b, x, TOP, { '#': t.muka }, 3);

  // Tugu Khatulistiwa: empat tiang, lingkaran, dan anak panah.
  const tx = 266;
  darat.kotak(tx + 1, 117, 20, 2, t.bayang);
  darat.kotak(tx, 113, 18, 4, t.batu);
  darat.kotak(tx + 2, 111, 14, 2, t.batu);
  for (const x of [4, 7, 10, 13]) darat.kotak(tx + x, 95, 1, 16, malam ? '#5b4a52' : '#5a3d33');
  darat.gambar(['....#####....', '..##.....##..', '.#.........#.', '.#.........#.', '################', '.#.........#.', '.#.........#.', '..##.....##..', '....#####....'], tx + 2, 86, { '#': t.emas });
  darat.kotak(tx + 16, 89, 1, 3, t.emas);
  darat.kotak(tx + 18, 90, 1, 1, t.emas);

  // Kalimat di bawah nama.
  const kalimat = 'ALAT WEB YANG LANGSUNG KEPAKAI';
  const lebar = [...kalimat].reduce((n, h) => n + (h === ' ' ? 4 : 6), -1);
  let x = Math.round((W - lebar) / 2);
  for (const h of kalimat) {
    KECIL[h]?.forEach((b, j) => {
      for (let i = 0; i < 5; i++) if (b & (16 >> i)) darat.kotak(x + i, 125 + j, 1, 1, t.teks);
    });
    x += h === ' ' ? 4 : 6;
  }

  const kunang = [new Lapis(), new Lapis(), new Lapis()];
  if (malam) for (let i = 0; i < 21; i++) kunang[i % 3].kotak(Math.floor(acak() * W), 74 + Math.floor(acak() * 58), 1, 1, '#fff2a0');

  const bingkai = Object.entries(orang.bingkai).map(([n, b]) => {
    const l = new Lapis();
    l.gambar(b, 8, 83, orang.warna);
    return `<g class="o ${n}">${l}</g>`;
  });

  const gaya = `
.k0,.k1,.k2{animation:kelip 4s ease-in-out infinite}.k1{animation-delay:-1.3s}.k2{animation-delay:-2.7s}
.l0,.l1,.l2{animation:lampu 11s step-end infinite}.l1{animation-delay:-4s}.l2{animation-delay:-8s}
.r0,.r1{animation:riak 5s ease-in-out infinite alternate}.r1{animation-delay:-5s}
.sampan{animation:kayuh 38s linear -15s infinite}.ayun{animation:ayun 2.4s steps(2) infinite}
.awan{animation:awan 90s linear infinite}
.kedip,.lambai2{visibility:hidden}
.o{animation:6s step-end infinite}.diam{animation-name:diam}.kedip{animation-name:kedip}.lambai1{animation-name:satu}.lambai2{animation-name:dua}
@keyframes kelip{50%{opacity:.15}}
@keyframes lampu{0%{opacity:1}45%{opacity:0}70%{opacity:1}}
@keyframes riak{from{transform:translateX(-4px)}to{transform:translateX(4px)}}
@keyframes kayuh{from{transform:translateX(-24px)}to{transform:translateX(${W + 4}px)}}
@keyframes ayun{to{transform:translateY(2px)}}
@keyframes awan{from{transform:translateX(0)}to{transform:translateX(${W}px)}}
@keyframes diam{0%{visibility:visible}20%{visibility:hidden}23%{visibility:visible}50%{visibility:hidden}}
@keyframes kedip{0%{visibility:hidden}20%{visibility:visible}23%{visibility:hidden}}
@keyframes satu{0%{visibility:hidden}50%{visibility:visible}58%{visibility:hidden}66%{visibility:visible}74%{visibility:hidden}82%{visibility:visible}90%{visibility:hidden}}
@keyframes dua{0%{visibility:hidden}58%{visibility:visible}66%{visibility:hidden}74%{visibility:visible}82%{visibility:hidden}90%{visibility:visible}}
@media(prefers-reduced-motion:reduce){*{animation:none!important}.diam{visibility:hidden}.sampan{transform:translateX(120px)}}`.replace(/\n/g, '');

  const g = (kelas, l) => (`${l}` ? `<g class="${kelas}">${l}</g>` : '');
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W * 4}" height="${H * 4}" shape-rendering="crispEdges" role="img" aria-label="Audhyno: alat web yang langsung kepakai">
<style>${gaya}</style><clipPath id="b"><rect width="${W}" height="${H}" rx="5"/></clipPath><g clip-path="url(#b)">
${latar}${kelip.map((l, i) => g(`k${i}`, l)).join('')}${`${awan}` && `<g class="awan">${awan}<g transform="translate(-${W})">${awan}</g></g>`}
${kota}${lampu.map((l, i) => g(`l${i}`, l)).join('')}
${sungai}${riak.map((l, i) => g(`r${i}`, l)).join('')}<g class="sampan"><g class="ayun"><g transform="translate(0 59)">${sampan}</g></g></g>
${darat}${bingkai.join('')}${kunang.map((l, i) => g(`k${i}`, l)).join('')}
</g></svg>
`;
}

for (const nama of Object.keys(TEMA)) writeFileSync(new URL(`../assets/banner-${nama}.svg`, import.meta.url), banner(nama));
