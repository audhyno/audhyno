// Dipakai bersama oleh semua gambar.

import { readFileSync } from 'node:fs';

export const orang = JSON.parse(readFileSync(new URL('./orang.json', import.meta.url), 'utf8'));

export const SAMPAN = ['.........hh.........', '........hhhh........', '.........ss.....l...', '........bbbb....k...', '........bbbbd...k...', 'c.......bbb.d...k..c', 'cccccccccccccdcccccc', '.ccccccccccccdccccc.', '..eeeeeeeeeeedeeee..'];

/** Kumpulan kotak, digabung jadi satu path per warna berurutan. */
export class Lapis {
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
