const db = require('../config/database');

exports.getPengembalian = async (req, res) => {
    try {
        const [rows] = await db.query(`
            SELECT k.*, u.nama as namaUser, b.nama as namaBarang, d.jumlah as jumlahDenda, d.statusBayar
            FROM pengembalian k
            JOIN peminjaman p ON k.idPinjam = p.id
            JOIN users u ON p.idPengguna = u.id
            JOIN barang b ON p.idBarang = b.id
            LEFT JOIN denda d ON d.idKembali = k.id
        `);
        res.json(rows);
    } catch (err) { res.status(500).json({ error: err.message }); }
};

exports.prosesPengembalian = async (req, res) => {
    const { idPinjam, tglKembali, kondisi, catatan, jenisDenda, jumlahDenda, statusBayar } = req.body;
    try {
        const [resKembali] = await db.query('INSERT INTO pengembalian (idPinjam, tglKembali, kondisi, catatan) VALUES (?, ?, ?, ?)', 
            [idPinjam, tglKembali, kondisi, catatan]);
        
        const idKembali = resKembali.insertId;
        await db.query('INSERT INTO denda (idKembali, jenisDenda, jumlah, statusBayar) VALUES (?, ?, ?, ?)', 
            [idKembali, jenisDenda, jumlahDenda, statusBayar]);

        await db.query('UPDATE peminjaman SET status = "Selesai" WHERE id = ?', [idPinjam]);
        
        const [p] = await db.query('SELECT idBarang FROM peminjaman WHERE id = ?', [idPinjam]);
        const statusBarang = kondisi === 'Rusak' ? 'Rusak' : 'Tersedia';
        await db.query('UPDATE barang SET status = ?, kondisi = ? WHERE id = ?', [statusBarang, kondisi, p[0].idBarang]);

        res.json({ message: 'Pengembalian sukses diproses' });
    } catch (err) { res.status(500).json({ error: err.message }); }
};

exports.getDenda = async (req, res) => {
    try {
        const [rows] = await db.query(`
            SELECT d.*, u.nama as namaUser, b.nama as namaBarang 
            FROM denda d
            JOIN pengembalian k ON d.idKembali = k.id
            JOIN peminjaman p ON k.idPinjam = p.id
            JOIN users u ON p.idPengguna = u.id
            JOIN barang b ON p.idBarang = b.id
        `);
        res.json(rows);
    } catch (err) { res.status(500).json({ error: err.message }); }
};

exports.bayarDenda = async (req, res) => {
    try {
        await db.query('UPDATE denda SET statusBayar = "Sudah" WHERE id = ?', [req.params.id]);
        res.json({ message: 'Denda berhasil dibayar' });
    } catch (err) { res.status(500).json({ error: err.message }); }
};