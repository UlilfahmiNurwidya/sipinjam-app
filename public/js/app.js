// ══════════════════════════════════
//  STATE
// ══════════════════════════════════
let currentUser = null;
let DB = { barang: [], peminjaman: [], pengembalian: [], denda: [], notifikasi: [], kategori: [], users: [] };
let _filterBarangQ = '', _filterBarangKat = '', _filterPinjamQ = '', _filterPinjamSt = '', _filterKembaliQ = '';

// ══════════════════════════════════
//  API HELPERS
// ══════════════════════════════════
async function api(method, url, body) {
  const opts = { method, headers: { 'Content-Type': 'application/json' } };
  if (body) opts.body = JSON.stringify(body);
  const res = await fetch(url, opts);
  const data = await res.json();
  if (!res.ok) throw new Error(data.message || data.error || 'Request gagal');
  return data;
}

async function loadDB() {
  try {
    const [barang, peminjaman, pengembalian, denda, kategori, users] = await Promise.all([
      fetch('/api/barang').then(r => r.json()).catch(() => []),
      fetch('/api/peminjaman').then(r => r.json()).catch(() => []),
      fetch('/api/pengembalian').then(r => r.json()).catch(() => []),
      fetch('/api/denda').then(r => r.json()).catch(() => []),
      fetch('/api/kategori').then(r => r.json()).catch(() => []),
      fetch('/api/users').then(r => r.json()).catch(() => []),
    ]);
    DB.barang = barang;
    DB.peminjaman = peminjaman;
    DB.pengembalian = pengembalian;
    DB.denda = denda;
    DB.kategori = kategori;
    DB.users = users;
  } catch (err) {
    console.error('loadDB error:', err);
  }
}

async function loadNotifikasi() {
  if (!currentUser) return;
  try {
    DB.notifikasi = await fetch('/api/notifikasi/' + currentUser.id).then(r => r.json());
  } catch { DB.notifikasi = []; }
}

// ══════════════════════════════════
//  AUTH
// ══════════════════════════════════
function switchAuthTab(tab) {
  document.querySelectorAll('.auth-tab').forEach((t, i) =>
    t.classList.toggle('active', (i === 0 && tab === 'login') || (i === 1 && tab === 'register')));
  document.getElementById('login-form').style.display = tab === 'login' ? '' : 'none';
  document.getElementById('register-form').style.display = tab === 'register' ? '' : 'none';
}

async function doLogin() {
  const email = document.getElementById('login-email').value.trim();
  const password = document.getElementById('login-pass').value;
  const role = document.getElementById('login-role').value;
  try {
    const user = await api('POST', '/api/auth/login', { email, password, role });
    currentUser = user;
    await loadDB();
    await loadNotifikasi();
    initApp();
    showToast('👋 Selamat datang, ' + user.nama);
  } catch (err) {
    showToast('❌ ' + err.message);
  }
}

async function doRegister() {
  const nama = document.getElementById('reg-nama').value.trim();
  const email = document.getElementById('reg-email').value.trim();
  const password = document.getElementById('reg-pass').value;
  const nim = document.getElementById('reg-nim').value.trim();
  const fakultas = document.getElementById('reg-fakultas').value.trim();
  const hp = document.getElementById('reg-hp').value.trim();
  if (!nama || !email || !password || !nim) { showToast('❌ Lengkapi semua field.'); return; }
  try {
    await api('POST', '/api/auth/register', { nama, email, password, nim, fakultas, hp });
    showToast('✅ Registrasi berhasil! Silakan login.');
    switchAuthTab('login');
  } catch (err) {
    showToast('❌ ' + err.message);
  }
}

function logout() {
  currentUser = null;
  DB = { barang: [], peminjaman: [], pengembalian: [], denda: [], notifikasi: [], kategori: [], users: [] };
  document.getElementById('app').style.display = 'none';
  document.getElementById('auth-screen').style.display = 'flex';
}

// ══════════════════════════════════
//  APP INIT
// ══════════════════════════════════
const MENUS = {
  mahasiswa: [
    { id: 'dashboard', icon: '🏠', label: 'Dashboard' },
    { id: 'barang', icon: '📦', label: 'Daftar Barang' },
    { id: 'peminjaman', icon: '📋', label: 'Peminjaman Saya' },
    { id: 'pengembalian', icon: '↩️', label: 'Pengembalian' },
    { id: 'denda', icon: '💰', label: 'Denda Saya' },
    { id: 'notifikasi', icon: '🔔', label: 'Notifikasi' },
    { id: 'profil', icon: '👤', label: 'Profil Saya' },
  ],
  admin: [
    { id: 'dashboard', icon: '🏠', label: 'Dashboard' },
    { id: 'users', icon: '👥', label: 'Manajemen User' },
    { id: 'kategori', icon: '🏷️', label: 'Kategori' },
    { id: 'barang', icon: '📦', label: 'Kelola Barang' },
    { id: 'peminjaman', icon: '📋', label: 'Kelola Peminjaman' },
    { id: 'pengembalian', icon: '↩️', label: 'Validasi Pengembalian' },
    { id: 'denda', icon: '💰', label: 'Kelola Denda' },
    { id: 'laporan', icon: '📊', label: 'Laporan' },
    { id: 'notifikasi', icon: '🔔', label: 'Notifikasi' },
    { id: 'profil', icon: '👤', label: 'Profil' },
  ]
};

function initApp() {
  document.getElementById('auth-screen').style.display = 'none';
  document.getElementById('app').style.display = 'block';
  document.getElementById('sb-name').textContent = currentUser.nama;
  document.getElementById('sb-role').textContent = currentUser.role === 'admin' ? 'Administrator' : 'Mahasiswa';
  document.getElementById('sb-avatar').textContent = currentUser.nama.charAt(0).toUpperCase();

  const nav = document.getElementById('sidebar-nav');
  nav.innerHTML = '';
  MENUS[currentUser.role].forEach(m => {
    const el = document.createElement('div');
    el.className = 'nav-item';
    el.dataset.page = m.id;
    el.innerHTML = `<span class="icon">${m.icon}</span> ${m.label}`;
    el.onclick = () => navigateTo(m.id);
    nav.appendChild(el);
  });

  const btnTambah = document.getElementById('btn-tambah-barang');
  const btnAjukan = document.getElementById('btn-ajukan-pinjam');
  if (btnTambah) btnTambah.style.display = currentUser.role === 'admin' ? '' : 'none';
  if (btnAjukan) btnAjukan.style.display = currentUser.role === 'mahasiswa' ? '' : 'none';

  populateKategoriFilter();
  navigateTo('dashboard');
}

function navigateTo(pageId) {
  document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
  document.querySelectorAll('.nav-item').forEach(n => n.classList.remove('active'));
  const pg = document.getElementById('page-' + pageId);
  if (pg) pg.classList.add('active');
  const nav = document.querySelector(`.nav-item[data-page="${pageId}"]`);
  if (nav) nav.classList.add('active');
  const titles = {
    dashboard: 'Dashboard', barang: 'Daftar Barang', peminjaman: 'Peminjaman',
    pengembalian: 'Pengembalian', denda: 'Denda', notifikasi: 'Notifikasi',
    profil: 'Profil Saya', users: 'Manajemen Pengguna', kategori: 'Kategori Barang',
    laporan: 'Laporan Peminjaman'
  };
  const subtitles = {
    dashboard: 'Ringkasan aktivitas sistem', barang: 'Data inventaris barang',
    peminjaman: 'Daftar pengajuan peminjaman', pengembalian: 'Proses pengembalian barang',
    denda: 'Catatan denda peminjaman', notifikasi: 'Informasi dan pemberitahuan',
    profil: 'Informasi akun Anda', users: 'Kelola akun pengguna',
    kategori: 'Kategori barang inventaris', laporan: 'Rekap laporan peminjaman'
  };
  document.getElementById('page-title').textContent = titles[pageId] || pageId;
  document.getElementById('page-subtitle').textContent = subtitles[pageId] || '';

  const renders = {
    dashboard: renderDashboard,
    barang: renderBarang,
    peminjaman: renderPeminjaman,
    pengembalian: renderPengembalian,
    denda: renderDenda,
    notifikasi: renderNotifikasi,
    laporan: renderLaporan,
    profil: renderProfil,
    users: renderUsers,
    kategori: renderKategori,
  };
  if (renders[pageId]) renders[pageId]();
}

// ══════════════════════════════════
//  RENDER – DASHBOARD
// ══════════════════════════════════
function renderDashboard() {
  const isAdmin = currentUser.role === 'admin';
  const tersedia = DB.barang.filter(b => b.status === 'Tersedia').length;
  const menunggu = DB.peminjaman.filter(p => p.status === 'Menunggu').length;
  const dendaBelum = DB.denda.filter(d => d.statusBayar === 'Belum').length;

  document.getElementById('stat-grid').innerHTML = `
    <div class="stat-card"><div class="stat-icon blue">📦</div><div><div class="stat-val">${DB.barang.length}</div><div class="stat-label">Total Barang</div></div></div>
    <div class="stat-card"><div class="stat-icon green">✅</div><div><div class="stat-val">${tersedia}</div><div class="stat-label">Barang Tersedia</div></div></div>
    <div class="stat-card"><div class="stat-icon yellow">⏳</div><div><div class="stat-val">${menunggu}</div><div class="stat-label">Menunggu Validasi</div></div></div>
    <div class="stat-card"><div class="stat-icon red">💰</div><div><div class="stat-val">${dendaBelum}</div><div class="stat-label">Denda Belum Bayar</div></div></div>
  `;

  const recent = isAdmin
    ? DB.peminjaman.slice(-5).reverse()
    : DB.peminjaman.filter(p => p.idPengguna === currentUser.id).slice(-5).reverse();

  document.getElementById('dash-recent').innerHTML = recent.map(p => `
    <tr>
      <td>${p.namaBarang || p.nama_barang || '-'}</td>
      <td>${p.namaUser || p.nama_peminjam || '-'}</td>
      <td>${badgeStatus(p.status)}</td>
    </tr>
  `).join('') || '<tr><td colspan="3" style="text-align:center;color:var(--text-muted);padding:20px">Belum ada data</td></tr>';

  const userNotif = DB.notifikasi.filter(n => n.idUser === currentUser.id).slice(0, 4);
  document.getElementById('dash-notif').innerHTML = userNotif.map(n => `
    <div class="notif-item">
      <div class="notif-dot ${n.status}"></div>
      <div><div class="notif-title">${n.judul}</div><div class="notif-msg">${n.pesan}</div><div class="notif-time">${n.waktu}</div></div>
    </div>
  `).join('') || '<div style="text-align:center;padding:24px;color:var(--text-muted)">Tidak ada notifikasi</div>';
}

// ══════════════════════════════════
//  RENDER – BARANG
// ══════════════════════════════════
function populateKategoriFilter() {
  const sel = document.getElementById('filter-kategori');
  if (!sel) return;
  const existing = Array.from(sel.options).map(o => o.value);
  DB.kategori.forEach(k => {
    if (!existing.includes(k.nama)) {
      const o = document.createElement('option');
      o.value = k.nama; o.textContent = k.nama;
      sel.appendChild(o);
    }
  });
}

function renderBarang() {
  const q = _filterBarangQ, kat = _filterBarangKat;
  populateKategoriFilter();
  const rows = DB.barang.filter(b => {
    const matchQ = !q || b.nama.toLowerCase().includes(q.toLowerCase());
    const matchK = !kat || b.kategori === kat;
    return matchQ && matchK;
  });

  document.getElementById('tbl-barang').innerHTML = rows.map(b => `
    <tr>
      <td><strong>${b.nama}</strong></td>
      <td>${b.kategori}</td>
      <td>${b.kondisi || '-'}</td>
      <td>${badgeKondisi(b.status)}</td>
      <td>${b.lokasi || '-'}</td>
      <td>
        ${currentUser.role === 'admin'
          ? `<button class="btn btn-outline btn-sm" onclick="editBarang(${b.id})">✏️</button> <button class="btn btn-danger btn-sm" onclick="hapusBarang(${b.id})">🗑️</button>`
          : b.status === 'Tersedia'
            ? `<button class="btn btn-accent btn-sm" onclick="quickPinjam(${b.id})">Pinjam</button>`
            : `<span style="color:var(--text-muted);font-size:13px">Tidak tersedia</span>`
        }
      </td>
    </tr>
  `).join('') || '<tr><td colspan="6"><div class="empty-state"><div class="empty-icon">📦</div><p>Tidak ada barang ditemukan</p></div></td></tr>';
}

function filterBarang(q) { _filterBarangQ = q; renderBarang(); }
function filterKategoriBarang(k) { _filterBarangKat = k; renderBarang(); }

function openModalBarang() {
  document.getElementById('modal-barang-title').textContent = 'Tambah Barang';
  document.getElementById('edit-barang-id').value = '';
  ['b-nama', 'b-deskripsi', 'b-lokasi'].forEach(x => document.getElementById(x).value = '');
  document.getElementById('b-kondisi').value = 'Baik';
  document.getElementById('b-status').value = 'Tersedia';
  populateKategoriSelect('b-kategori');
  openModal('modal-barang');
}

function editBarang(id) {
  const b = DB.barang.find(x => x.id === id);
  if (!b) return;
  document.getElementById('modal-barang-title').textContent = 'Edit Barang';
  document.getElementById('edit-barang-id').value = id;
  document.getElementById('b-nama').value = b.nama;
  document.getElementById('b-deskripsi').value = b.deskripsi || '';
  document.getElementById('b-kondisi').value = b.kondisi;
  document.getElementById('b-status').value = b.status;
  document.getElementById('b-lokasi').value = b.lokasi;
  populateKategoriSelect('b-kategori', b.kategori);
  openModal('modal-barang');
}

function populateKategoriSelect(selId, selected = '') {
  const sel = document.getElementById(selId);
  sel.innerHTML = DB.kategori.map(k =>
    `<option value="${k.nama}" ${k.nama === selected ? 'selected' : ''}>${k.nama}</option>`
  ).join('');
}

async function simpanBarang() {
  const id = document.getElementById('edit-barang-id').value;
  const nama = document.getElementById('b-nama').value.trim();
  const kategori = document.getElementById('b-kategori').value;
  const deskripsi = document.getElementById('b-deskripsi').value.trim();
  const kondisi = document.getElementById('b-kondisi').value;
  const status = document.getElementById('b-status').value;
  const lokasi = document.getElementById('b-lokasi').value.trim();
  if (!nama) { showToast('❌ Nama barang wajib diisi.'); return; }
  try {
    if (id) {
      await api('PUT', '/api/barang/' + id, { nama, kategori, deskripsi, kondisi, status, lokasi });
      showToast('✅ Barang berhasil diperbarui.');
    } else {
      await api('POST', '/api/barang', { nama, kategori, deskripsi, kondisi, lokasi });
      showToast('✅ Barang berhasil ditambahkan.');
    }
    closeModal('modal-barang');
    await loadDB();
    renderBarang();
  } catch (err) {
    showToast('❌ ' + err.message);
  }
}

async function hapusBarang(id) {
  if (!confirm('Hapus barang ini?')) return;
  try {
    await api('DELETE', '/api/barang/' + id);
    showToast('🗑️ Barang dihapus.');
    await loadDB();
    renderBarang();
  } catch (err) {
    showToast('❌ ' + err.message);
  }
}

// ══════════════════════════════════
//  RENDER – PEMINJAMAN
// ══════════════════════════════════
function renderPeminjaman() {
  const q = _filterPinjamQ, st = _filterPinjamSt;
  let rows = currentUser.role === 'admin'
    ? DB.peminjaman
    : DB.peminjaman.filter(p => p.idPengguna === currentUser.id);
  if (q) rows = rows.filter(p => {
    const nama = (p.namaUser || p.namaBarang || '').toLowerCase();
    return nama.includes(q.toLowerCase());
  });
  if (st) rows = rows.filter(p => p.status === st);

  document.getElementById('tbl-peminjaman').innerHTML = rows.map(p => {
    const isOverdue = new Date(p.jatuhTempo) < new Date() && p.status === 'Disetujui';
    return `<tr>
      <td>${p.namaUser || p.nim || 'User #' + p.idPengguna}</td>
      <td>${p.namaBarang || 'Barang #' + p.idBarang}</td>
      <td>${p.tglPinjam}</td>
      <td style="color:${isOverdue ? 'var(--danger)' : ''}">${p.jatuhTempo}${isOverdue ? ' ⚠️' : ''}</td>
      <td>${badgeStatus(p.status)}</td>
      <td>${actionsPinjam(p)}</td>
    </tr>`;
  }).join('') || '<tr><td colspan="6"><div class="empty-state"><div class="empty-icon">📋</div><p>Belum ada peminjaman</p></div></td></tr>';
}

function filterPeminjaman(q) { _filterPinjamQ = q; renderPeminjaman(); }
function filterStatusPinjam(s) { _filterPinjamSt = s; renderPeminjaman(); }

function actionsPinjam(p) {
  const btns = [`<button class="btn btn-outline btn-sm" onclick="lihatDetailPinjam(${p.id})">Detail</button>`];
  if (currentUser.role === 'admin' && p.status === 'Menunggu') {
    btns.push(`<button class="btn btn-success btn-sm" onclick="validasiPinjam(${p.id},'Disetujui')">✅</button>`);
    btns.push(`<button class="btn btn-danger btn-sm" onclick="validasiPinjam(${p.id},'Ditolak')">❌</button>`);
  }
  if (currentUser.role === 'mahasiswa' && p.status === 'Menunggu') {
    btns.push(`<button class="btn btn-danger btn-sm" onclick="batalPinjam(${p.id})">Batal</button>`);
  }
  const sudahKembali = DB.pengembalian.some(k => k.idPinjam === p.id);
  if (p.status === 'Disetujui' && !sudahKembali) {
    btns.push(`<button class="btn btn-accent btn-sm" onclick="openKembali(${p.id})">↩️ Kembalikan</button>`);
  }
  return btns.join(' ');
}

function populateBarangSelect() {
  const sel = document.getElementById('pinjam-barang');
  const avail = DB.barang.filter(b => b.status === 'Tersedia');
  sel.innerHTML = avail.length
    ? avail.map(b => `<option value="${b.id}">${b.nama} (${b.lokasi})</option>`).join('')
    : '<option disabled>Tidak ada barang tersedia</option>';
  if (avail.length) cekKetersediaan(avail[0].id);
}

function cekKetersediaan(id) {
  const b = DB.barang.find(x => x.id === +id);
  const info = document.getElementById('ketersediaan-info');
  if (b) {
    info.innerHTML = `<div class="alert alert-${b.status === 'Tersedia' ? 'success' : 'danger'}">
      ${b.status === 'Tersedia' ? '✅' : '❌'} Status: <strong>${b.status}</strong> | Kondisi: ${b.kondisi} | Lokasi: ${b.lokasi}
    </div>`;
  }
}

function openModal(id) {
  if (id === 'modal-peminjaman') {
    populateBarangSelect();
    document.getElementById('pinjam-tgl').value = new Date().toISOString().slice(0, 10);
    document.getElementById('pinjam-keperluan').value = '';
    document.getElementById('pinjam-catatan').value = '';
  }
  document.getElementById(id).classList.add('open');
}

function closeModal(id) { document.getElementById(id).classList.remove('open'); }

async function ajukanPeminjaman() {
  const idBarang = +document.getElementById('pinjam-barang').value;
  const keperluan = document.getElementById('pinjam-keperluan').value.trim();
  const tglPinjam = document.getElementById('pinjam-tgl').value;
  const durasi = +document.getElementById('pinjam-durasi').value;
  const catatan = document.getElementById('pinjam-catatan').value.trim();
  if (!keperluan || !tglPinjam) { showToast('❌ Isi semua field yang wajib.'); return; }
  const b = DB.barang.find(x => x.id === idBarang);
  if (!b || b.status !== 'Tersedia') { showToast('❌ Barang tidak tersedia.'); return; }
  const jatuhTempo = new Date(tglPinjam);
  jatuhTempo.setDate(jatuhTempo.getDate() + durasi);
  try {
    await api('POST', '/api/peminjaman', {
      idPengguna: currentUser.id, idBarang, tglPinjam,
      jatuhTempo: jatuhTempo.toISOString().slice(0, 10),
      keperluan, catatan: catatan || '-'
    });
    // Kirim notifikasi
    await api('POST', '/api/notifikasi', {
      idUser: currentUser.id, judul: 'Peminjaman Diajukan',
      pesan: `Peminjaman ${b.nama} berhasil diajukan. Menunggu validasi admin.`
    });
    closeModal('modal-peminjaman');
    showToast('✅ Peminjaman berhasil diajukan!');
    await loadDB();
    await loadNotifikasi();
    renderPeminjaman();
  } catch (err) {
    showToast('❌ ' + err.message);
  }
}

function quickPinjam(barangId) {
  openModal('modal-peminjaman');
  setTimeout(() => {
    const sel = document.getElementById('pinjam-barang');
    if (sel) { sel.value = barangId; cekKetersediaan(barangId); }
  }, 100);
}

async function validasiPinjam(id, status) {
  try {
    await api('PUT', '/api/peminjaman/' + id + '/status', { status, idAdmin: currentUser.id });
    const p = DB.peminjaman.find(x => x.id === id);
    if (p) {
      await api('POST', '/api/notifikasi', {
        idUser: p.idPengguna, judul: `Peminjaman ${status}`,
        pesan: `Peminjaman Anda telah ${status.toLowerCase()} oleh admin.`
      });
    }
    showToast(`✅ Peminjaman ${status}.`);
    await loadDB();
    await loadNotifikasi();
    renderPeminjaman();
  } catch (err) {
    showToast('❌ ' + err.message);
  }
}

async function batalPinjam(id) {
  if (!confirm('Batalkan peminjaman ini?')) return;
  try {
    await api('PUT', '/api/peminjaman/' + id + '/status', { status: 'Ditolak', idAdmin: null });
    showToast('🚫 Peminjaman dibatalkan.');
    await loadDB();
    renderPeminjaman();
  } catch (err) {
    showToast('❌ ' + err.message);
  }
}

function lihatDetailPinjam(id) {
  const p = DB.peminjaman.find(x => x.id === id);
  if (!p) return;
  document.getElementById('detail-pinjam-body').innerHTML = `
    <div style="display:grid;gap:10px">
      ${infoRow('Peminjam', p.namaUser || 'User #' + p.idPengguna)}
      ${infoRow('NIM', p.nim || '-')}
      ${infoRow('Barang', p.namaBarang || 'Barang #' + p.idBarang)}
      ${infoRow('Kategori', p.kategori || '-')}
      ${infoRow('Lokasi', p.lokasi || '-')}
      ${infoRow('Keperluan', p.keperluan)}
      ${infoRow('Tgl Pinjam', p.tglPinjam)}
      ${infoRow('Jatuh Tempo', p.jatuhTempo)}
      ${infoRow('Status', badgeStatus(p.status))}
      ${p.catatan ? infoRow('Catatan', p.catatan) : ''}
    </div>
  `;
  document.getElementById('detail-pinjam-actions').innerHTML =
    `<button class="btn btn-outline" onclick="closeModal('modal-detail-pinjam')">Tutup</button>`;
  document.getElementById('modal-detail-pinjam').classList.add('open');
}

// ══════════════════════════════════
//  RENDER – PENGEMBALIAN
// ══════════════════════════════════
function renderPengembalian() {
  const q = _filterKembaliQ;
  let rows = DB.pengembalian;
  if (currentUser.role === 'mahasiswa') {
    rows = rows.filter(k => {
      const p = DB.peminjaman.find(x => x.id === k.idPinjam);
      return p && p.idPengguna === currentUser.id;
    });
  }
  if (q) rows = rows.filter(k => {
    return (k.namaUser || k.namaBarang || '').toLowerCase().includes(q.toLowerCase());
  });

  document.getElementById('tbl-pengembalian').innerHTML = rows.map(k => {
    const denda = DB.denda.find(d => d.idKembali === k.id);
    return `<tr>
      <td>${k.namaUser || '-'}</td>
      <td>${k.namaBarang || '-'}</td>
      <td>${k.tglKembali}</td>
      <td>${k.kondisi}</td>
      <td>${denda ? 'Rp ' + parseInt(denda.jumlah).toLocaleString('id-ID') : 'Rp 0'}</td>
      <td>${denda ? badgeBayar(denda.statusBayar) : '<span class="badge badge-approved">Lunas</span>'}</td>
      <td>${currentUser.role === 'admin' && denda && denda.statusBayar === 'Belum'
        ? `<button class="btn btn-success btn-sm" onclick="konfirmBayarDenda(${denda.id})">Konfirmasi Bayar</button>`
        : '—'
      }</td>
    </tr>`;
  }).join('') || '<tr><td colspan="7"><div class="empty-state"><div class="empty-icon">↩️</div><p>Belum ada data pengembalian</p></div></td></tr>';
}

function filterPengembalian(q) { _filterKembaliQ = q; renderPengembalian(); }

function openKembali(pinjamId) {
  const p = DB.peminjaman.find(x => x.id === pinjamId);
  const b = DB.barang.find(x => x.id === p.idBarang);
  document.getElementById('kembali-pinjam-id').value = pinjamId;
  document.getElementById('kembali-tgl').value = new Date().toISOString().slice(0, 10);
  document.getElementById('kembali-kondisi').value = 'Baik';
  document.getElementById('kembali-catatan').value = '';
  document.getElementById('kembali-info').innerHTML =
    `<div class="alert alert-info">📦 Mengembalikan: <strong>${b ? b.nama : 'Barang'}</strong> | Jatuh Tempo: ${p.jatuhTempo}</div>`;
  document.getElementById('denda-preview').innerHTML = '';
  document.getElementById('kembali-tgl').onchange = function () { previewDenda(pinjamId, this.value); };
  document.getElementById('modal-pengembalian').classList.add('open');
}

function previewDenda(pinjamId, tglKembali) {
  const p = DB.peminjaman.find(x => x.id === pinjamId);
  const telat = Math.max(0, Math.round((new Date(tglKembali) - new Date(p.jatuhTempo)) / 86400000));
  const dendaVal = telat * 10000;
  document.getElementById('denda-preview').innerHTML = telat > 0
    ? `<div class="alert alert-danger">⚠️ Terlambat ${telat} hari. Denda: <strong>Rp ${dendaVal.toLocaleString('id-ID')}</strong></div>`
    : `<div class="alert alert-success">✅ Tepat waktu! Tidak ada denda.</div>`;
}

async function prosesPengembalian() {
  const idPinjam = +document.getElementById('kembali-pinjam-id').value;
  const tglKembali = document.getElementById('kembali-tgl').value;
  const kondisi = document.getElementById('kembali-kondisi').value;
  const catatan = document.getElementById('kembali-catatan').value;
  if (!tglKembali) { showToast('❌ Pilih tanggal kembali.'); return; }

  const p = DB.peminjaman.find(x => x.id === idPinjam);
  const telat = Math.max(0, Math.round((new Date(tglKembali) - new Date(p.jatuhTempo)) / 86400000));
  const jumlahDenda = telat * 10000 + (kondisi === 'Rusak' ? 50000 : 0);
  const jenisDenda = telat > 0 && kondisi === 'Rusak' ? 'Keterlambatan + Kerusakan'
    : telat > 0 ? 'Keterlambatan'
    : kondisi === 'Rusak' ? 'Kerusakan' : 'Tidak ada';

  try {
    await api('POST', '/api/pengembalian', {
      idPinjam, tglKembali, kondisi, catatan: catatan || '-',
      jenisDenda, jumlahDenda,
      statusBayar: jumlahDenda > 0 ? 'Belum' : 'Sudah'
    });
    await api('POST', '/api/notifikasi', {
      idUser: p.idPengguna, judul: 'Pengembalian Berhasil',
      pesan: `Barang telah dikembalikan.${jumlahDenda > 0 ? ' Denda: Rp ' + jumlahDenda.toLocaleString('id-ID') : ''}`
    });
    closeModal('modal-pengembalian');
    showToast('✅ Pengembalian berhasil diproses!');
    await loadDB();
    await loadNotifikasi();
    renderPengembalian();
  } catch (err) {
    showToast('❌ ' + err.message);
  }
}

// ══════════════════════════════════
//  RENDER – DENDA
// ══════════════════════════════════
function renderDenda() {
  let rows = DB.denda;
  if (currentUser.role === 'mahasiswa') {
    rows = rows.filter(d => {
      const k = DB.pengembalian.find(r => r.id === d.idKembali);
      const p = DB.peminjaman.find(x => x.id === k?.idPinjam);
      return p && p.idPengguna === currentUser.id;
    });
  }
  document.getElementById('tbl-denda').innerHTML = rows.map(d => `
    <tr>
      <td>${d.namaUser || '-'}</td>
      <td>${d.namaBarang || '-'}</td>
      <td>${d.jenisDenda}</td>
      <td><strong>Rp ${parseInt(d.jumlah).toLocaleString('id-ID')}</strong></td>
      <td>${badgeBayar(d.statusBayar)}</td>
      <td>
        ${d.statusBayar === 'Belum' && currentUser.role === 'mahasiswa'
          ? `<button class="btn btn-accent btn-sm" onclick="bayarDenda(${d.id})">Bayar</button>`
          : d.statusBayar === 'Belum' && currentUser.role === 'admin'
          ? `<button class="btn btn-success btn-sm" onclick="konfirmBayarDenda(${d.id})">Konfirmasi Bayar</button>`
          : '—'
        }
      </td>
    </tr>
  `).join('') || '<tr><td colspan="6"><div class="empty-state"><div class="empty-icon">💰</div><p>Tidak ada denda</p></div></td></tr>';
}

async function bayarDenda(id) {
  try {
    await api('PUT', '/api/denda/' + id + '/bayar');
    showToast('✅ Pembayaran denda dikonfirmasi.');
    await loadDB();
    renderDenda();
  } catch (err) {
    showToast('❌ ' + err.message);
  }
}

async function konfirmBayarDenda(id) { await bayarDenda(id); }

// ══════════════════════════════════
//  RENDER – NOTIFIKASI
// ══════════════════════════════════
function renderNotifikasi() {
  const notifs = DB.notifikasi.filter(n => n.idUser === currentUser.id);
  document.getElementById('list-notif').innerHTML = notifs.length
    ? notifs.map(n => `
      <div class="notif-item" onclick="bacaNotif(${n.id})" style="cursor:pointer">
        <div class="notif-dot ${n.status}"></div>
        <div style="flex:1">
          <div class="notif-title">${n.judul} ${n.status === 'unread' ? '<span style="background:var(--accent);color:white;font-size:10px;padding:2px 6px;border-radius:20px">Baru</span>' : ''}</div>
          <div class="notif-msg">${n.pesan}</div>
          <div class="notif-time">🕐 ${n.waktu}</div>
        </div>
      </div>
    `).join('')
    : '<div class="empty-state"><div class="empty-icon">🔔</div><p>Tidak ada notifikasi</p></div>';
}

async function bacaNotif(id) {
  try {
    await api('PUT', '/api/notifikasi/' + id + '/read');
    const n = DB.notifikasi.find(x => x.id === id);
    if (n) n.status = 'read';
    renderNotifikasi();
  } catch { /* ignore */ }
}

// ══════════════════════════════════
//  RENDER – LAPORAN
// ══════════════════════════════════
function renderLaporan() {
  const total = DB.peminjaman.length;
  const selesai = DB.peminjaman.filter(p => p.status === 'Selesai').length;
  const totalDenda = DB.denda.reduce((s, d) => s + parseInt(d.jumlah || 0), 0);
  document.getElementById('report-summary').innerHTML = `
    <div class="card" style="text-align:center"><div style="font-size:28px;font-weight:800;color:var(--primary)">${total}</div><div style="font-size:13px;color:var(--text-muted);margin-top:4px">Total Peminjaman</div></div>
    <div class="card" style="text-align:center"><div style="font-size:28px;font-weight:800;color:var(--success)">${selesai}</div><div style="font-size:13px;color:var(--text-muted);margin-top:4px">Selesai</div></div>
    <div class="card" style="text-align:center"><div style="font-size:28px;font-weight:800;color:var(--danger)">Rp ${totalDenda.toLocaleString('id-ID')}</div><div style="font-size:13px;color:var(--text-muted);margin-top:4px">Total Denda</div></div>
  `;
  document.getElementById('tbl-laporan').innerHTML = DB.peminjaman.map(p => {
    const denda = DB.denda.find(d => {
      const k = DB.pengembalian.find(r => r.idPinjam === p.id);
      return k && d.idKembali === k.id;
    });
    return `<tr>
      <td>#${p.id}</td>
      <td>${p.namaUser || 'User #' + p.idPengguna}</td>
      <td>${p.namaBarang || 'Barang #' + p.idBarang}</td>
      <td>${p.tglPinjam} – ${p.jatuhTempo}</td>
      <td>${badgeStatus(p.status)}</td>
      <td>${denda ? 'Rp ' + parseInt(denda.jumlah).toLocaleString('id-ID') : 'Rp 0'}</td>
    </tr>`;
  }).join('');
}

// ══════════════════════════════════
//  RENDER – PROFIL
// ══════════════════════════════════
function renderProfil() {
  const u = currentUser;
  document.getElementById('prof-avatar').textContent = u.nama.charAt(0).toUpperCase();
  document.getElementById('prof-name').textContent = u.nama;
  document.getElementById('prof-role').textContent = u.role === 'admin' ? 'Administrator' : 'Mahasiswa';
  document.getElementById('prof-info').innerHTML = `
    <div style="display:grid;gap:12px">
      ${infoRow('📧 Email', u.email)}
      ${infoRow('🎓 NIM/NIP', u.nim || '—')}
      ${infoRow('🏛️ Fakultas', u.fakultas || '—')}
      ${infoRow('📱 No. HP', u.hp || '—')}
      ${infoRow('📅 Bergabung', u.created || '—')}
    </div>
  `;
  document.getElementById('edit-nama').value = u.nama;
  document.getElementById('edit-email').value = u.email;
  document.getElementById('edit-hp').value = u.hp || '';
}

async function updateProfil() {
  const nama = document.getElementById('edit-nama').value.trim();
  const email = document.getElementById('edit-email').value.trim();
  const hp = document.getElementById('edit-hp').value.trim();
  const password = document.getElementById('edit-pass').value;
  if (!nama || !email) { showToast('❌ Nama dan email wajib diisi.'); return; }
  try {
    await api('PUT', '/api/users/' + currentUser.id, { nama, email, hp, password: password || undefined });
    currentUser = { ...currentUser, nama, email, hp };
    document.getElementById('sb-name').textContent = nama;
    document.getElementById('sb-avatar').textContent = nama.charAt(0).toUpperCase();
    showToast('✅ Profil berhasil diperbarui.');
    renderProfil();
  } catch (err) {
    showToast('❌ ' + err.message);
  }
}

// ══════════════════════════════════
//  RENDER – USERS
// ══════════════════════════════════
function renderUsers() {
  document.getElementById('tbl-users').innerHTML = DB.users.map(u => `
    <tr>
      <td><strong>${u.nama}</strong></td>
      <td>${u.email}</td>
      <td>${u.nim || '—'}</td>
      <td>${u.fakultas || '—'}</td>
      <td><span class="badge ${u.role === 'admin' ? 'badge-approved' : 'badge-done'}">${u.role}</span></td>
      <td>${u.created || '—'}</td>
    </tr>
  `).join('');
}

// ══════════════════════════════════
//  RENDER – KATEGORI
// ══════════════════════════════════
function renderKategori() {
  document.getElementById('tbl-kategori').innerHTML = DB.kategori.map(k => `
    <tr>
      <td><strong>${k.nama}</strong></td>
      <td>${k.deskripsi || '-'}</td>
      <td>${k.jumlahBarang !== undefined ? k.jumlahBarang : DB.barang.filter(b => b.kategori === k.nama).length} barang</td>
      <td><button class="btn btn-danger btn-sm" onclick="hapusKategori(${k.id})">🗑️</button></td>
    </tr>
  `).join('');
}

async function simpanKategori() {
  const nama = document.getElementById('kat-nama').value.trim();
  const deskripsi = document.getElementById('kat-deskripsi').value.trim();
  if (!nama) { showToast('❌ Nama kategori wajib diisi.'); return; }
  try {
    await api('POST', '/api/kategori', { nama, deskripsi });
    closeModal('modal-kategori');
    showToast('✅ Kategori ditambahkan.');
    await loadDB();
    populateKategoriFilter();
    renderKategori();
  } catch (err) {
    showToast('❌ ' + err.message);
  }
}

async function hapusKategori(id) {
  if (!confirm('Hapus kategori ini?')) return;
  try {
    await api('DELETE', '/api/kategori/' + id);
    showToast('🗑️ Kategori dihapus.');
    await loadDB();
    renderKategori();
  } catch (err) {
    showToast('❌ ' + err.message);
  }
}

// ══════════════════════════════════
//  UTILS
// ══════════════════════════════════
function badgeStatus(s) {
  const map = { Menunggu: 'badge-pending', Disetujui: 'badge-approved', Ditolak: 'badge-rejected', Selesai: 'badge-done' };
  return `<span class="badge ${map[s] || ''}">${s}</span>`;
}

function badgeKondisi(s) {
  const map = { Tersedia: 'badge-available', Dipinjam: 'badge-borrowed', Rusak: 'badge-damaged' };
  return `<span class="badge ${map[s] || ''}">${s}</span>`;
}

function badgeBayar(s) {
  return s === 'Sudah'
    ? `<span class="badge badge-paid">Lunas</span>`
    : `<span class="badge badge-unpaid">Belum Bayar</span>`;
}

function infoRow(label, val) {
  return `<div style="display:flex;justify-content:space-between;padding:10px 0;border-bottom:1px solid var(--border)"><span style="color:var(--text-muted);font-size:13px">${label}</span><span style="font-size:13px;font-weight:600">${val}</span></div>`;
}

function showToast(msg) {
  const t = document.getElementById('toast');
  t.textContent = msg;
  t.classList.add('show');
  setTimeout(() => t.classList.remove('show'), 3000);
}

// Close modal on overlay click
document.querySelectorAll('.modal-overlay').forEach(o => {
  o.addEventListener('click', e => { if (e.target === o) o.classList.remove('open'); });
});
