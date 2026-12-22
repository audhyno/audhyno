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

export const WARNA_SAMPAN = { h: '#e9d9a0', s: '#b57a4e', b: '#f2b632', k: '#4a3325', c: '#a8512c', e: '#6e3220', d: '#d8b27a', l: '#ffe9a8' };

/** Tugu Khatulistiwa kecil, 17 x 24. */
export function tugu(l, x, y, emas) {
  for (const i of [4, 7, 9, 12]) l.kotak(x + i, y + 7, 1, 13, '#7a6a72');
  l.kotak(x + 2, y + 19, 13, 2, '#8b8fb0');
  l.kotak(x, y + 21, 17, 3, '#8b8fb0');
  l.gambar(['...#####...', '.##.....##.', '#.........#', '##############', '#.........#', '.##.....##.', '...#####...'], x + 3, y, { '#': emas });
}
