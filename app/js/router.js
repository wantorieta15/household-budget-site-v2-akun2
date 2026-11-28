// Router hash: 8 halaman, navigasi atas + bawah.

import { viewBeranda, mountBeranda, viewRencana, mountRencana, viewTujuan, mountTujuan, viewDarurat, mountDarurat } from './views-a.js';
import { viewBelanja, mountBelanja, viewVisualisasi, mountVisualisasi, viewTips, mountTips, viewBanding, mountBanding } from './views-b.js';

export const RUTE = [
  { hash: '#/', label: 'Beranda', pendek: 'Beranda', view: viewBeranda, mount: mountBeranda },
  { hash: '#/rencana', label: 'Rencana', pendek: 'Rencana', view: viewRencana, mount: mountRencana },
  { hash: '#/tujuan', label: 'Tujuan', pendek: 'Tujuan', view: viewTujuan, mount: mountTujuan },
  { hash: '#/darurat', label: 'Dana Darurat', pendek: 'Darurat', view: viewDarurat, mount: mountDarurat },
  { hash: '#/belanja', label: 'Belanja', pendek: 'Belanja', view: viewBelanja, mount: mountBelanja },
  { hash: '#/visualisasi', label: 'Visualisasi', pendek: 'Grafik', view: viewVisualisasi, mount: mountVisualisasi },
  { hash: '#/tips', label: 'Tips Hemat', pendek: 'Tips', view: viewTips, mount: mountTips },
  { hash: '#/banding', label: 'Banding Bulan', pendek: 'Banding', view: viewBanding, mount: mountBanding },
];

const app = document.getElementById('app');
const navAtas = document.getElementById('topnav');
const navBawah = document.getElementById('bottomnav');

function ruteAktif() {
  const hash = window.location.hash || '#/';
  return RUTE.find((r) => r.hash === hash) || RUTE[0];
}

function gambarNav() {
  const aktif = ruteAktif();
  navAtas.innerHTML = RUTE.map((r) =>
    `<a href="${r.hash}" class="${r.hash === aktif.hash ? 'aktif' : ''}">${r.label}</a>`).join('');
  navBawah.innerHTML = RUTE.map((r) =>
    `<a href="${r.hash}" class="${r.hash === aktif.hash ? 'aktif' : ''}">${r.pendek}</a>`).join('');
}

export function render() {
  const rute = ruteAktif();
  document.title = rute.label === 'Beranda'
    ? 'RencanaKeluarga 2 — Perencana Anggaran Keluarga'
    : `${rute.label} — RencanaKeluarga 2`;
  app.innerHTML = rute.view();
  gambarNav();
  rute.mount(render);
  window.scrollTo(0, 0);
}

window.addEventListener('hashchange', render);
