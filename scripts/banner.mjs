// Banner profil dengan langit Pontianak saat ini. Dijalankan berkala oleh .github/workflows/langit.yml
//   node scripts/banner.mjs                 mengikuti jam dan cuaca sekarang
//   node scripts/banner.mjs senja hujan     mencoba keadaan tertentu
// Fase: pagi, siang, senja, malam. Cuaca: cerah, awan, hujan, petir.

import { writeFileSync } from 'node:fs';
import { Lapis, SAMPAN, orang } from './piksel.mjs';

const W = 300;
const H = 130;
// Satu gedung untuk satu karya. Tambah angka di sini kalau ada karya baru.
const GEDUNG = [15, 22, 18, 27, 13, 20, 31, 17, 24, 14, 21, 28, 16, 25, 19, 34, 15, 23, 18, 29, 14, 26, 20, 16, 30, 17, 24, 13, 21, 27, 18, 33, 16, 22, 19];

const TEMA = {
  malam: {
    langit: ['#141432', '#1a1b40', '#22244f', '#2c2e60', '#3a3870'],
    gedung: ['#3b2a6b', '#5a2438', '#1f3f73', '#5b4322', '#1d5560', '#2c2f86'],
    jendela: ['#ffd98a', '#ffc45c'], redup: '#ffffff14', nyala: 0.62,
    air: '#1b2450', riak: '#4a5a9c', tepi: '#28305f', tanah: '#2d3768', tanah2: '#27305c', pohon: ['#1f4a44', '#2a5c4e'],
    garis: '#c9c6dd', muka: '#ffe3a4', sisi: ['#f0953f', '#d9762f', '#b4532c'], bayang: '#1c2247', batu: '#8b8fb0', emas: '#f0953f',
  },
  siang: {
    langit: ['#7fc4e8', '#93cfeb', '#a9daed', '#c2e5ee', '#dceeea'],
    gedung: ['#8f7fd0', '#d9776a', '#5f9bd6', '#dcae5c', '#4fa8a4', '#7484d8'],
    jendela: ['#fff6da', '#f4fbff'], redup: '#1b1f4a30', nyala: 0.5,
    air: '#5fa9c4', riak: '#b5e0e6', tepi: '#d8c79a', tanah: '#f2e8cd', tanah2: '#e9dcba', pohon: ['#3f8a5a', '#56a368'],
    garis: '#b23a16', muka: '#ffb84d', sisi: ['#e0752c', '#c65a22', '#9c3f1a'], bayang: '#cfc3b4', batu: '#8a8494', emas: '#b23a16',
  },
};

TEMA.pagi = {
  ...TEMA.siang,
  langit: ['#6f8fd0', '#93a4da', '#c3b3d8', '#efc3bd', '#fbdcb0'],
  jendela: ['#ffe9a8', '#fff6da'], nyala: 0.4,
  air: '#7f9ccb', riak: '#f6d3c0', tanah: '#efe0cb', tanah2: '#e4d1b8',
};
TEMA.senja = {
  ...TEMA.malam,
  langit: ['#3b2f73', '#6b3f86', '#a94f7f', '#e2725b', '#f8a95a'],
  gedung: ['#4a2f73', '#6a2a4a', '#2f3f7a', '#6b3f33', '#2f5068', '#3f3585'],
  air: '#6a4580', riak: '#f0a070', tepi: '#4b356b', tanah: '#533c70', tanah2: '#493363', bayang: '#35254f', pohon: ['#2c4650', '#3a5a58'],
};
const MENDUNG = {
  malam: ['#12142a', '#171a33', '#1e223e', '#262b49', '#2f3554'],
  senja: ['#2f2c50', '#4a3d5f', '#6b4f66', '#8d6468', '#a97a6c'],
  pagi: ['#7d889f', '#8f98ab', '#a4abb8', '#b9bdc4', '#cbcccb'],
  siang: ['#8297a8', '#93a6b4', '#a5b5c0', '#b8c5cb', '#cad3d4'],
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

// Acak yang selalu sama, supaya gambar tidak berubah tiap kali dibuat.
let benih = 7;
const acak = () => ((benih = (benih * 48271) % 2147483647) / 2147483647);
const pilih = (a) => a[Math.floor(acak() * a.length)];

function banner(nama, cuaca) {
  benih = 7;
  const t = TEMA[nama];
  const malam = nama === 'malam';
  const gelap = malam || nama === 'senja';
  const basah = cuaca === 'hujan' || cuaca === 'petir';
  const DASAR = 52; // kaki gedung
  const AIR = 56;
  const DARAT = 72;
  const TOP = 82; // puncak huruf besar

  const latar = new Lapis();
  (cuaca === 'cerah' ? t.langit : MENDUNG[nama]).forEach((c, i) => latar.kotak(0, i * 11, W, 11, c));

  const kelip = [new Lapis(), new Lapis(), new Lapis()];
  if (cuaca !== 'cerah') {
    // Bulan, matahari, dan bintang tertutup awan.
  } else if (malam) {
    for (let i = 0; i < 60; i++) kelip[i % 3].kotak(Math.floor(acak() * W), Math.floor(acak() * 34), 1, 1, i % 5 ? '#c9cdf5' : '#ffe3a4');
    for (const [y, x, w] of [[5, 262, 6], [6, 260, 9], [7, 259, 7], [8, 258, 6], [9, 258, 6], [10, 258, 6], [11, 259, 7], [12, 260, 9], [13, 262, 6]]) latar.kotak(x, y, w, 1, '#ffe9bd');
  } else {
    const turun = nama === 'siang' ? 0 : 26; // rendah, di antara gedung
    for (const [y, x, w] of [[5, 261, 6], [6, 259, 10], [7, 258, 12], [8, 257, 14], [9, 257, 14], [10, 257, 14], [11, 257, 14], [12, 258, 12], [13, 259, 10], [14, 261, 6]]) latar.kotak(x, y + turun, w, 1, nama === 'senja' ? '#ffd27a' : '#fff3c4');
  }

  const awan = new Lapis();
  if (cuaca !== 'cerah' || !malam) {
    const warna = cuaca === 'cerah' ? { pagi: '#fff1e6', siang: '#ffffff', senja: '#f7b8a0' }[nama] : { pagi: '#e3e4e6', siang: '#eef2f3', senja: '#8a6f86', malam: '#434a6e' }[nama];
    const letak = cuaca === 'cerah' ? [[20, 9], [110, 5], [200, 13]] : [[4, 3], [38, 9], [72, 2], [104, 11], [138, 4], [170, 10], [204, 2], [236, 8], [268, 4]];
    letak.forEach(([x, y], i) => {
      const w = 22 + (cuaca === 'cerah' ? 0 : (i % 3) * 5);
      awan.kotak(x + 5, y, w - 12, 2, warna);
      awan.kotak(x, y + 2, w, 3, warna);
      awan.kotak(x + 3, y + 5, w - 8, 1, warna + 'aa');
    });
  }

  // Kota di seberang sungai.
  const kota = new Lapis();
  const lampu = [new Lapis(), new Lapis(), new Lapis()];
  kota.kotak(0, DASAR, W, AIR - DASAR, t.tepi);
  GEDUNG.forEach((tinggi, i) => {
    const x = 10 + i * 8;
    const y = DASAR - tinggi;
    const c = t.gedung[(i * 5 + (i >> 2)) % 6];
    kota.kotak(x, y, 7, tinggi, c);
    kota.kotak(x + 6, y, 1, tinggi, '#0000002e');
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
    SAMPAN,
    0, 0,
    { h: '#e9d9a0', s: '#b57a4e', b: '#f2b632', k: '#4a3325', c: '#a8512c', e: '#6e3220', d: '#d8b27a', l: gelap ? '#ffe9a8' : '#c8452a' },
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
  for (const x of [4, 7, 10, 13]) darat.kotak(tx + x, 95, 1, 16, gelap ? '#5b4a52' : '#5a3d33');
  darat.gambar(['....#####....', '..##.....##..', '.#.........#.', '.#.........#.', '################', '.#.........#.', '.#.........#.', '..##.....##..', '....#####....'], tx + 2, 86, { '#': t.emas });
  darat.kotak(tx + 16, 89, 1, 3, t.emas);
  darat.kotak(tx + 18, 90, 1, 1, t.emas);

  const kunang = [new Lapis(), new Lapis(), new Lapis()];
  if (malam && !basah) for (let i = 0; i < 21; i++) kunang[i % 3].kotak(Math.floor(acak() * W), 74 + Math.floor(acak() * 52), 1, 1, '#fff2a0');

  const pose = basah ? { teduh: orang.samping.payung, kejap: orang.samping.payungKedip } : orang.bingkai;
  const bingkai = Object.entries(pose).map(([n, b]) => {
    const l = new Lapis();
    l.gambar(b, 8, 83, orang.warna);
    return `<g class="o ${n}">${l}</g>`;
  });

  if (basah) {
    const l = new Lapis();
    const px = 28;
    l.kotak(px, 78, 1, 24, '#d9d3c4');
    [3, 7, 9, 11, 11].forEach((n, i) => l.kotak(px - n, 79 + i, n * 2 + 1, 1, i % 2 ? '#e2574c' : '#ee6a55'));
    for (const n of [-10, -4, 2, 8]) l.kotak(px + n, 84, 3, 1, '#b43f3a');
    bingkai.push(`${l}`);
  }

  // Dua petak hujan yang turun bergantian, jadi sambungannya tidak kelihatan.
  let hujan = '';
  if (basah) {
    const l = new Lapis();
    for (let i = 0; i < 120; i++) l.kotak(Math.floor(acak() * W), Math.floor(acak() * (H - 4)), 1, 3 + (i % 3), gelap ? '#9fb0e855' : '#ffffff80');
    hujan = `<g class="hujan">${l}<g transform="translate(0 -${H})">${l}</g></g>`;
  }
  if (cuaca === 'petir') {
    const l = new Lapis();
    l.gambar(['...##', '..##.', '.##..', '#####', '..##.', '.##..', '##...', '#....'], 88, 14, { '#': '#fff6c9' }, 2);
    kelip[0].isi = [];
    hujan += `<g class="petir"><path fill="#fff" opacity=".12" d="M0 0h${W}v52H0z"/>${l}</g>`;
  }

  const gaya = `
.k0,.k1,.k2{animation:kelip 4s ease-in-out infinite}.k1{animation-delay:-1.3s}.k2{animation-delay:-2.7s}
.l0,.l1,.l2{animation:lampu 11s step-end infinite}.l1{animation-delay:-4s}.l2{animation-delay:-8s}
.r0,.r1{animation:riak 5s ease-in-out infinite alternate}.r1{animation-delay:-5s}
.sampan{animation:kayuh 38s linear -15s infinite}.ayun{animation:ayun 2.4s steps(2) infinite}
.awan{animation:awan 90s linear infinite}
.kedip,.lambai2,.kejap{visibility:hidden}.teduh{animation-name:teduh}.kejap{animation-name:kedip}
.hujan{animation:hujan .9s linear infinite}.petir{opacity:0;animation:petir 9s step-end infinite}
@keyframes teduh{0%{visibility:visible}20%{visibility:hidden}23%{visibility:visible}}@keyframes hujan{to{transform:translateY(${H}px)}}@keyframes petir{0%{opacity:0}60%{opacity:1}62%{opacity:0}}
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
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W * 4}" height="${H * 4}" shape-rendering="crispEdges" role="img" aria-label="Audhyno, langit ${nama}, cuaca ${cuaca}">
<style>${gaya}</style><clipPath id="b"><rect width="${W}" height="${H}" rx="5"/></clipPath><g clip-path="url(#b)">
${latar}${kelip.map((l, i) => g(`k${i}`, l)).join('')}${`${awan}` && `<g class="awan">${awan}<g transform="translate(-${W})">${awan}</g></g>`}
${kota}${lampu.map((l, i) => g(`l${i}`, l)).join('')}
${sungai}${riak.map((l, i) => g(`r${i}`, l)).join('')}<g class="sampan"><g class="ayun"><g transform="translate(0 59)">${sampan}</g></g></g>
${darat}${bingkai.join('')}${kunang.map((l, i) => g(`k${i}`, l)).join('')}${hujan}
</g></svg>
`;
}

/** Fase hari dari menit sejak tengah malam. */
function faseDari(kini, terbit, terbenam) {
  if (kini < terbit - 25 || kini >= terbenam + 25) return 'malam';
  if (kini < terbit + 60) return 'pagi';
  return kini < terbenam - 50 ? 'siang' : 'senja';
}

async function sekarang() {
  const menit = (s) => Number(s.slice(11, 13)) * 60 + Number(s.slice(14, 16));
  const kini = menit(new Date(Date.now() + 7 * 3600e3).toISOString()); // WIB
  try {
    const url = 'https://api.open-meteo.com/v1/forecast?latitude=-0.03&longitude=109.34&current=weather_code&daily=sunrise,sunset&forecast_days=1&timezone=Asia/Pontianak';
    const d = await (await fetch(url, { signal: AbortSignal.timeout(15000) })).json();
    const kode = d.current.weather_code;
    const cuaca = kode >= 95 ? 'petir' : kode >= 51 ? 'hujan' : kode >= 3 ? 'awan' : 'cerah';
    return [faseDari(kini, menit(d.daily.sunrise[0]), menit(d.daily.sunset[0])), cuaca];
  } catch (e) {
    console.log(`Cuaca tidak terbaca (${e.message}), memakai langit cerah`);
    return [faseDari(kini, 340, 1065), 'cerah'];
  }
}

const [fase, cuaca, tujuan = '../assets/banner.svg'] = process.argv.length > 3 ? process.argv.slice(2) : await sekarang();
writeFileSync(new URL(tujuan, import.meta.url), banner(fase, cuaca));
console.log(`Pontianak: ${fase}, ${cuaca}`);
