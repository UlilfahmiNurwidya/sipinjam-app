<?php
// Mencegah error bawaan PHP tampil mentah-mentah di layar sebelum fungsi pengaman berjalan
error_reporting(E_ERROR | E_PARSE); 

$host = "localhost"; 
$user = "root"; 
$pass = ""; 
$db   = "sipinjam";

// Mencoba menyambungkan ke database MySQL
$koneksi = @mysqli_connect($host, $user, $pass, $db);

// Menyiapkan array kosong untuk menampung data
$data_users = []; $data_barang = []; $data_kategori = []; 
$data_peminjaman = []; $data_pengembalian = []; $data_denda = []; $data_notif = [];

// Jika KONEKSI BERHASIL, ambil data asli dari MySQL
if ($koneksi) {
    $q = mysqli_query($koneksi, "SELECT * FROM users"); while($r=mysqli_fetch_assoc($q)){$data_users[]=$r;}
    $q = mysqli_query($koneksi, "SELECT * FROM barang"); while($r=mysqli_fetch_assoc($q)){$data_barang[]=$r;}
    $q = mysqli_query($koneksi, "SELECT * FROM kategori"); while($r=mysqli_fetch_assoc($q)){$data_kategori[]=$r;}
    $q = mysqli_query($koneksi, "SELECT p.*, u.nama AS nama_peminjam, b.nama AS nama_barang FROM peminjaman p JOIN users u ON p.idPengguna = u.id JOIN barang b ON p.idBarang = b.id"); while($r=mysqli_fetch_assoc($q)){$data_peminjaman[]=$r;}
    $q = mysqli_query($koneksi, "SELECT h.*, u.nama AS nama_peminjam, b.nama AS nama_barang FROM pengembalian h JOIN peminjaman p ON h.idPinjam = p.id JOIN users u ON p.idPengguna = u.id JOIN barang b ON p.idBarang = b.id"); while($r=mysqli_fetch_assoc($q)){$data_pengembalian[]=$r;}
    $q = mysqli_query($koneksi, "SELECT d.*, u.nama AS nama_peminjam, b.nama AS nama_barang FROM denda d JOIN pengembalian h ON d.idKembali = h.id JOIN peminjaman p ON h.idPinjam = p.id JOIN users u ON p.idPengguna = u.id JOIN barang b ON p.idBarang = b.id"); while($r=mysqli_fetch_assoc($q)){$data_denda[]=$r;}
    $q = mysqli_query($koneksi, "SELECT * FROM notifikasi ORDER BY waktu DESC"); while($r=mysqli_fetch_assoc($q)){$data_notif[]=$r;}
} 
// Jika KONEKSI GAGAL/Database Belum Siap, injeksi data dummy otomatis agar frontend tetap tampil
else {
    $data_users = [
        ["id"=>"1", "nama"=>"Naufal Ghifari", "email"=>"admin@sipinjam.ac.id", "password"=>"admin123", "role"=>"admin", "created"=>"2026-01-01"],
        ["id"=>"2", "nama"=>"Budi Santoso", "email"=>"budi@mahasiswa.ac.id", "password"=>"mhs123", "role"=>"mahasiswa", "created"=>"2026-02-15"]
    ];
    $data_barang = [
        ["id"=>"1", "nama"=>"Proyektor Epson X41", "kategori"=>"Elektronik", "kondisi"=>"Bagus", "status"=>"Tersedia", "lokasi"=>"Ruang Lab ICT"],
        ["id"=>"2", "nama"=>"Kabel HDMI 15m", "kategori"=>"Aksesoris", "kondisi"=>"Bagus", "status"=>"Dipinjam", "lokasi"=>"Lemari Utama"]
    ];
    $data_kategori = [
        ["nama"=>"Elektronik", "deskripsi"=>"Perangkat elektronik utama perkuliahan"],
        ["nama"=>"Aksesoris", "deskripsi"=>"Kabel pendukung, adapter, dan converter"]
    ];
}
?>
<!DOCTYPE html>
<html lang="id">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>SiPinjam – Aplikasi Peminjaman Barang</title>
  <link rel="stylesheet" href="css/style.css">
</head>
<body>

<div id="auth-screen">
  <div class="auth-card">
    <div class="auth-logo">
      <div class="logo-icon">📦</div>
      <h1>SiPinjam</h1>
      <p>Aplikasi Peminjaman Barang</p>
    </div>
    <div class="auth-tabs">
      <button class="auth-tab active" onclick="switchAuthTab('login')">Masuk</button>
      <button class="auth-tab" onclick="switchAuthTab('register')">Daftar</button>
    </div>
    <div id="login-form">
      <div class="form-group">
        <label>Email</label>
        <input class="form-control" id="login-email" type="email" value="admin@sipinjam.ac.id">
      </div>
      <div class="form-group">
        <label>Password</label>
        <input class="form-control" id="login-pass" type="password" value="admin123">
      </div>
      <div class="form-group">
        <label>Masuk sebagai</label>
        <select class="form-control" id="login-role">
          <option value="admin">Admin</option>
          <option value="mahasiswa">Mahasiswa / Pengguna</option>
        </select>
      </div>
      <button class="btn btn-primary btn-full" onclick="doLogin()">Masuk →</button>
    </div>
  </div>
</div>

<div id="app">
  <aside class="sidebar">
    <div class="sidebar-header"><div class="sidebar-logo"><div class="logo-box">📦</div><span>SiPinjam</span></div></div>
    <div class="sidebar-user"><div class="user-info"><div class="user-avatar" id="sb-avatar">U</div><div><div class="name" id="sb-name">User</div><span class="role-badge" id="sb-role">Role</span></div></div></div>
    <nav class="sidebar-nav" id="sidebar-nav"></nav>
    <div class="sidebar-footer"><div class="nav-item" onclick="logout()" style="color:rgba(255,100,100,0.85)"><span class="icon">🚪</span> Keluar</div></div>
  </aside>

  <main class="main">
    <div class="topbar"><div><div class="page-title" id="page-title">Dashboard</div></div></div>

    <div class="page active" id="page-dashboard">
      <div class="stat-grid" id="stat-grid"></div>
      <div class="two-col">
        <div class="card">
          <div class="card-title">📋 Peminjaman Terbaru</div>
          <div class="table-wrapper"><table><thead><tr><th>Barang</th><th>Peminjam</th><th>Status</th></tr></thead><tbody id="dash-recent"></tbody></table></div>
        </div>
      </div>
    </div>

    <div class="page" id="page-barang">
      <div class="toolbar">
        <input class="search-input" placeholder="🔍 Cari barang…">
        <select class="form-control" style="width:160px" id="filter-kategori"><option value="">Semua Kategori</option></select>
        <button class="btn btn-primary" id="btn-tambah-barang" onclick="openModal('modal-barang')">+ Tambah Barang</button>
      </div>
      <div class="card"><div class="table-wrapper"><table><thead><tr><th>Nama Barang</th><th>Kategori</th><th>Kondisi</th><th>Status</th><th>Lokasi</th><th>Aksi</th></tr></thead><tbody id="tbl-barang"></tbody></table></div></div>
    </div>

    <div class="page" id="page-peminjaman">
      <div class="toolbar"><button class="btn btn-accent" id="btn-ajukan-pinjam" onclick="openModal('modal-peminjaman')">+ Ajukan Peminjaman</button></div>
      <div class="card"><div class="table-wrapper"><table><thead><tr><th>Peminjam</th><th>Barang</th><th>Tgl Pinjam</th><th>Jatuh Tempo</th><th>Status</th><th>Aksi</th></tr></thead><tbody id="tbl-peminjaman"></tbody></table></div></div>
    </div>

    <div class="page" id="page-pengembalian">
      <div class="card"><div class="table-wrapper"><table><thead><tr><th>Peminjam</th><th>Barang</th><th>Tgl Kembali</th><th>Kondisi</th><th>Denda</th><th>Status</th><th>Aksi</th></tr></thead><tbody id="tbl-pengembalian"></tbody></table></div></div>
    </div>

    <div class="page" id="page-denda">
      <div class="card"><div class="table-wrapper"><table><thead><tr><th>Peminjam</th><th>Barang</th><th>Jenis Denda</th><th>Jumlah</th><th>Status Bayar</th><th>Aksi</th></tr></thead><tbody id="tbl-denda"></tbody></table></div></div>
    </div>

    <div class="page" id="page-users">
      <div class="card"><div class="table-wrapper"><table><thead><tr><th>Nama</th><th>Email</th><th>NIM</th><th>Fakultas</th><th>Role</th><th>Bergabung</th></tr></thead><tbody id="tbl-users"></tbody></table></div></div>
    </div>

    <div class="page" id="page-kategori">
      <div class="card"><div class="table-wrapper"><table><thead><tr><th>Nama Kategori</th><th>Deskripsi</th><th>Jumlah Barang</th><th>Aksi</th></tr></thead><tbody id="tbl-kategori"></tbody></table></div></div>
    </div>
  </main>
</div>

<div class="modal-overlay" id="modal-barang">
  <div class="modal">
    <div class="modal-header"><div class="modal-title">Tambah Barang</div><button class="modal-close" onclick="closeModal('modal-barang')">✕</button></div>
    <div class="form-group"><label>Nama Barang</label><input class="form-control" id="b-nama"></div>
    <div class="form-group"><label>Kategori</label><select class="form-control" id="b-kategori"></select></div>
    <div class="form-group"><label>Lokasi</label><input class="form-control" id="b-lokasi"></div>
    <div class="modal-actions"><button class="btn btn-outline" onclick="closeModal('modal-barang')">Batal</button><button class="btn btn-primary">Simpan</button></div>
  </div>
</div>

<div class="toast" id="toast"></div>

<script>
const DB = {
    users: <?php echo json_encode($data_users); ?>,
    barang: <?php echo json_encode($data_barang); ?>,
    kategori: <?php echo json_encode($data_kategori); ?>,
    peminjaman: <?php echo json_encode($data_peminjaman); ?>,
    pengembalian: <?php echo json_encode($data_pengembalian); ?>,
    denda: <?php echo json_encode($data_denda); ?>,
    notifikasi: <?php echo json_encode($data_notif); ?>
};
</script>

<script src="js/app.js"></script>

</body>
</html>