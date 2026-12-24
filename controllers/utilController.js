const db = require('../config/database');

exports.getKategori = async (req, res) => {
    try {
        const [rows] = await db.query('SELECT k.*, COUNT(b.id) as jumlahBarang FROM kategori k LEFT JOIN barang b ON k.nama = b.kategori GROUP BY k.id');
        res.json(rows);
    } catch (err) { res.status(500).json({ error: err.message }); }
};

exports.createKategori = async (req, res) => {
    const { nama, deskripsi } = req.body;
    try {
        await db.query('INSERT INTO kategori (nama, deskripsi) VALUES (?, ?)', [nama, deskripsi]);
        res.json({ message: 'Kategori berhasil ditambahkan' });
    } catch (err) { res.status(500).json({ error: err.message }); }
};

exports.deleteKategori = async (req, res) => {
    try {
        await db.query('DELETE FROM kategori WHERE id = ?', [req.params.id]);
        res.json({ message: 'Kategori berhasil dihapus' });
    } catch (err) { res.status(500).json({ error: err.message }); }
};

exports.getNotifikasi = async (req, res) => {
    try {
        const [rows] = await db.query('SELECT * FROM notifikasi WHERE idUser = ? ORDER BY waktu DESC', [req.params.userId]);
        res.json(rows);
    } catch (err) { res.status(500).json({ error: err.message }); }
};

exports.createNotifikasi = async (req, res) => {
    const { idUser, judul, pesan } = req.body;
    const waktu = new Date().toISOString().slice(0, 19).replace('T', ' ');
    try {
        await db.query('INSERT INTO notifikasi (idUser, judul, pesan, status, waktu) VALUES (?, ?, ?, "unread", ?)', [idUser, judul, pesan, waktu]);
        res.json({ message: 'Notifikasi terkirim' });
    } catch (err) { res.status(500).json({ error: err.message }); }
};

exports.readNotifikasi = async (req, res) => {
    try {
        await db.query('UPDATE notifikasi SET status = "read" WHERE id = ?', [req.params.id]);
        res.json({ message: 'Notifikasi dibaca' });
    } catch (err) { res.status(500).json({ error: err.message }); }
};

exports.getUsers = async (req, res) => {
    try {
        const [rows] = await db.query('SELECT id, nama, email, role, nim, fakultas, hp, created FROM users');
        res.json(rows);
    } catch (err) { res.status(500).json({ error: err.message }); }
};

exports.updateUser = async (req, res) => {
    const { id } = req.params;
    const { nama, email, hp, password } = req.body;
    try {
        if (password) {
            await db.query('UPDATE users SET nama=?, email=?, hp=?, password=? WHERE id=?', [nama, email, hp, password, id]);
        } else {
            await db.query('UPDATE users SET nama=?, email=?, hp=? WHERE id=?', [nama, email, hp, id]);
        }
        res.json({ message: 'Profil berhasil diperbarui' });
    } catch (err) { res.status(500).json({ error: err.message }); }
};