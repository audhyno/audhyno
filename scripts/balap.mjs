// Sampan yang dikayuh bareng lewat issue berjudul "kayuh|kiri" atau "kayuh|kanan".
//   node scripts/balap.mjs            membaca issue yang terbuka, lalu menggambar ulang
//   node scripts/balap.mjs balas      membalas dan menutup issue yang sudah tercatat
//   node scripts/balap.mjs gambar     menggambar ulang saja
// Isi issue tidak pernah dipakai. Hanya judul yang persis cocok dan nama akun yang dibaca.

import { readFileSync, writeFileSync } from 'node:fs';
import { Lapis, SAMPAN, WARNA_SAMPAN, tugu } from './piksel.mjs';

const REPO = 'audhyno/audhyno';
export const PANJANG = 40;
const DATA = new URL('../data/balap.json', import.meta.url);
const README = new URL('../README.md', import.meta.url);

/** Satu kayuhan. Sisi yang bergantian maju 2 petak, sisi yang sama maju 1. */
export function kayuh(b, nama, sisi, nomor) {
  b.dari = b.posisi;
  const maju = b.sisi && b.sisi !== sisi ? 2 : 1;
  b.posisi = Math.min(PANJANG, b.posisi + maju);
  b.sisi = sisi;
  b.nomor = nomor;
  b.kayuhan[nama] = (b.kayuhan[nama] ?? 0) + 1;
  b.terakhir = [nama, ...b.terakhir.filter((n) => n !== nama)].slice(0, 5);
  let kabar = `Kayuhan ${sisi} tercatat, sampan maju ${maju} petak ke petak ${b.posisi} dari ${PANJANG}.`;
  if (b.posisi === PANJANG) {
    kabar += ` Itu kayuhan yang membawa sampan melewati garis khatulistiwa. Putaran ${b.putaran} selesai!`;
    b.juara = [{ putaran: b.putaran, nama }, ...b.juara].slice(0, 5);
    b.putaran++;
    b.posisi = b.dari = 0;
    b.sisi = null;
  } else kabar += ` Kayuhan ${sisi === 'kiri' ? 'kanan' : 'kiri'} berikutnya maju 2 petak.`;
  return kabar;
}

const TEMA = {
  malam: { langit: '#22244f', kota: '#33366e', jendela: '#ffd98a', air: '#1b2450', riak: '#4a5a9c', tepi: '#2d3768', garis: '#ffe3a4', petak: '#36427e', lewat: '#f0953f', emas: '#f0953f', daun: '#2f7a55' },
  siang: { langit: '#a9daed', kota: '#8fb9d6', jendela: '#fff6da', air: '#5fa9c4', riak: '#b5e0e6', tepi: '#f2e8cd', garis: '#b23a16', petak: '#a5d3e0', lewat: '#c65a22', emas: '#b23a16', daun: '#3f8a5a' },
};

function gambar(t, b) {
  const W = 300;
  const H = 78;
  let benih = 5;
  const acak = (n) => Math.floor(((benih = (benih * 48271) % 2147483647) / 2147483647) * n);
  const X = (p) => 34 + Math.round((p * 212) / PANJANG); // haluan sampan ada di sini

  const l = new Lapis();
  l.kotak(0, 0, W, 22, t.langit);
  for (let i = 0; i < 30; i++) {
    const [x, h] = [i * 10 + acak(3), 4 + acak(11)];
    l.kotak(x, 22 - h, 7, h, t.kota);
    for (let y = 24 - h; y < 20; y += 3) for (const k of [1, 4]) if (acak(3)) l.kotak(x + k, y, 1, 1, t.jendela);
  }
  l.kotak(0, 22, W, 3, t.tepi);
  l.kotak(0, 25, W, 41, t.air);
  l.kotak(0, 66, W, 12, t.tepi);
  for (let i = 0; i < 22; i++) l.kotak(acak(W), 74, 4, 2, t.daun);

  // Jembatan di garis mulai, garis khatulistiwa di garis akhir.
  for (const y of [25, 62]) l.kotak(4, y, 14, 4, '#6b6f8c');
  l.kotak(6, 20, 10, 50, '#8b8fb0');
  l.kotak(6, 20, 1, 50, '#b9bcd4');
  l.kotak(15, 20, 1, 50, '#b9bcd4');
  for (let y = 23; y < 68; y += 5) l.kotak(10, y, 2, 3, '#ffe3a4');
  for (let y = 25; y < 66; y += 6) l.kotak(X(PANJANG), y, 2, 4, t.garis);
  tugu(l, 268, 44, t.emas);

  for (let i = 0; i <= PANJANG; i++) l.kotak(X(i), 70, i % 10 ? 1 : 2, i % 10 ? 2 : 3, i <= b.posisi ? t.lewat : t.petak);
  const riak = new Lapis();
  for (let i = 0; i < 34; i++) riak.kotak(20 + acak(W - 24), 28 + acak(36), 3 + acak(6), 1, t.riak);

  const s = new Lapis();
  s.gambar(SAMPAN, 0, 0, { ...WARNA_SAMPAN, l: t === TEMA.siang ? '#c8452a' : '#ffe9a8' }, 2);
  s.kotak(-6, 17, 5, 1, t.riak);
  s.kotak(-11, 14, 7, 1, t.riak);
  const pos = (p) => `translate(${X(p) - 40}px,40px)`;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W * 4}" height="${H * 4}" shape-rendering="crispEdges" role="img" aria-label="Sampan di petak ${b.posisi} dari ${PANJANG}">
<style>.s{transform:${pos(b.posisi)};animation:s 2.5s ease-out .6s backwards}.a{animation:a 2.4s steps(2) infinite}.r{animation:r 5s ease-in-out infinite alternate}@keyframes s{from{transform:${pos(b.dari)}}}@keyframes a{to{transform:translateY(2px)}}@keyframes r{from{transform:translateX(-4px)}to{transform:translateX(4px)}}@media(prefers-reduced-motion:reduce){*{animation:none!important}}</style><clipPath id="b"><rect width="${W}" height="${H}" rx="5"/></clipPath><g clip-path="url(#b)">
${l}<g class="r">${riak}</g><g class="s"><g class="a">${s}</g></g>
</g></svg>
`;
}

const akun = (n) => `[${n}](https://github.com/${n})`;

function bagian(b) {
  const tautan = (sisi) => `https://github.com/${REPO}/issues/new?title=${encodeURIComponent(`kayuh|${sisi}`)}&body=${encodeURIComponent('Tinggal kirim issue ini. Sampannya bergerak sekitar satu menit lagi.')}`;
  const papan = Object.entries(b.kayuhan).sort((x, y) => y[1] - x[1]).slice(0, 5);
  const v = `?n=${b.nomor}`; // supaya gambar lama tidak dipakai lagi oleh browser
  return `<picture>
  <source media="(prefers-color-scheme: dark)" srcset="assets/balap-malam.svg${v}">
  <img src="assets/balap-siang.svg${v}" width="100%" alt="Sampan di petak ${b.posisi} dari ${PANJANG} menuju garis khatulistiwa">
</picture>

<p align="center">
  <a href="${tautan('kiri')}"><img src="assets/tombol-kiri.svg" width="150" alt="Kayuh kiri"></a>
  &nbsp;&nbsp;
  <a href="${tautan('kanan')}"><img src="assets/tombol-kanan.svg" width="150" alt="Kayuh kanan"></a>
</p>

**Putaran ${b.putaran}, petak ${b.posisi} dari ${PANJANG}.** ${b.sisi ? `Kayuhan terakhir ${b.sisi}, jadi **${b.sisi === 'kiri' ? 'kanan' : 'kiri'}** sekarang maju 2 petak.` : 'Sampan masih di garis mulai.'}

${papan.length ? `Baru saja mengayuh: ${b.terakhir.map(akun).join(', ')}<br>\nPaling rajin: ${papan.map(([n, k]) => `${akun(n)} (${k})`).join(', ')}` : 'Belum ada yang mengayuh. Jadi yang pertama!'}${b.juara.length ? `<br>\nPembawa sampan ke khatulistiwa: ${b.juara.map((j) => `${akun(j.nama)} (putaran ${j.putaran})`).join(', ')}` : ''}`;
}

function tulis(b) {
  writeFileSync(DATA, JSON.stringify(b, null, 2) + '\n');
  for (const [n, t] of Object.entries(TEMA)) writeFileSync(new URL(`../assets/balap-${n}.svg`, import.meta.url), gambar(t, b));
  const lama = readFileSync(README, 'utf8');
  const baru = lama.replace(/(<!-- balap:mulai -->)[\s\S]*(<!-- balap:selesai -->)/, (_, a, z) => `${a}\n${bagian(b)}\n${z}`);
  if (!baru.includes('<!-- balap:mulai -->')) throw new Error('Penanda balap tidak ada di README.md');
  writeFileSync(README, baru);
}

async function api(jalur, method = 'GET', isi) {
  const r = await fetch(`https://api.github.com/repos/${REPO}/${jalur}`, {
    method,
    headers: { authorization: `bearer ${process.env.GITHUB_TOKEN}`, accept: 'application/vnd.github+json', 'user-agent': 'balap' },
    body: isi && JSON.stringify(isi),
  });
  if (!r.ok) throw new Error(`${method} ${jalur}: ${r.status} ${await r.text()}`);
  return r.json();
}

/** Issue kayuhan yang masih terbuka, dari yang paling lama. */
async function antrean() {
  const semua = await api('issues?state=open&sort=created&direction=asc&per_page=100');
  return semua.flatMap((i) => {
    const sisi = /^kayuh\|(kiri|kanan)$/.exec(i.title.trim())?.[1];
    return !i.pull_request && sisi && /^[A-Za-z0-9-]+$/.test(i.user.login) ? [{ nomor: i.number, sisi, nama: i.user.login }] : [];
  });
}

async function utama(perintah) {
  const b = JSON.parse(readFileSync(DATA, 'utf8'));
  if (perintah === 'gambar') return tulis(b);
  const antre = await antrean();
  if (perintah === 'balas') {
    // Semua yang nomornya sudah lewat pasti sudah tercatat dan sudah di-push.
    for (const i of antre.filter((i) => i.nomor <= b.nomor)) {
      const kabar = b.kabar[i.nomor] ?? 'Kayuhanmu tercatat.';
      await api(`issues/${i.nomor}/comments`, 'POST', { body: `${kabar}\n\nLihat sampannya di https://github.com/audhyno` });
      await api(`issues/${i.nomor}`, 'PATCH', { state: 'closed', state_reason: 'completed' });
    }
    return;
  }
  const baru = antre.filter((i) => i.nomor > b.nomor);
  if (!baru.length) return console.log('Tidak ada kayuhan baru');
  const mulai = b.posisi;
  const putaran = b.putaran;
  b.kabar = {};
  for (const i of baru) b.kabar[i.nomor] = kayuh(b, i.nama, i.sisi, i.nomor);
  if (b.putaran === putaran) b.dari = mulai;
  tulis(b);
  console.log(`${baru.length} kayuhan, sampan di petak ${b.posisi}`);
}

if (process.argv[1]?.endsWith('balap.mjs')) await utama(process.argv[2]);
