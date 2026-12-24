<?php
$host = "localhost";
$user = "root";     // Default user XAMPP
$pass = "";         // Default password XAMPP (kosong)
$db   = "sipinjam"; // Sesuaikan dengan nama database MySQL kamu

$koneksi = mysqli_connect($host, $user, $pass, $db);

// Cek koneksi
if (!$koneksi) {
    die("Koneksi database gagal: " . mysqli_connect_error());
}
?>