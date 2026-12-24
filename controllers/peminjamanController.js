const db = require('../config/database');

exports.getAllPeminjaman = async (req, res) => {
    try {
        const [rows] = await db.query(`
            SELECT p.*, u.nama as namaUser, u.nim, b.nama as namaBarang, b.kategori, b.lokasi 
            FROM peminjaman p 
            JOIN users u ON p.idPengguna = u.id 
            JOIN barang b ON p.idBarang = b.id
        `);
        res.json(rows);
    } catch (err) { res.status(500).json({ error: err.message }); }
};

exports.ajukanPeminjaman = async (req, res) => {
    const { idPengguna, idBarang, tglPinjam, jatuhTempo, keperluan, catatan } = req.body;
    try {
        await db.query('INSERT INTO peminjaman (idPengguna, idBarang, tglPinjam, jatuhTempo, keperluan, status, catatan) VALUES (?, ?, ?, ?, ?, "Menunggu", ?)', 
            [idPengguna, idBarang, tglPinjam, jatuhTempo, keperluan, catatan]);
        await db.query('UPDATE barang SET status = "Dipinjam" WHERE id = ?', [idBarang]);
        res.json({ message: 'Peminjaman berhasil diajukan' });
    } catch (err) { res.status(500).json({ error: err.message }); }
};

exports.updateStatus = async (req, res) => {
    const { id } = req.params;
    const { status, idAdmin } = req.body;
    try {
        await db.query('UPDATE peminjaman SET status = ?, idAdmin = ? WHERE id = ?', [status, idAdmin, id]);
        if (status === 'Ditolak') {
            const [p] = await db.query('SELECT idBarang FROM peminjaman WHERE id = ?', [id]);
            await db.query('UPDATE barang SET status = "Tersedia" WHERE id = ?', [p[0].idBarang]);
        }
        res.json({ message: `Status peminjaman diupdate ke ${status}` });
    } catch (err) { res.status(500).json({ error: err.message }); }
};