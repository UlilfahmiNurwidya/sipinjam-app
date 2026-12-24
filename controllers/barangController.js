const db = require('../config/database');

exports.getAllBarang = async (req, res) => {
    try {
        const [rows] = await db.query('SELECT * FROM barang');
        res.json(rows);
    } catch (err) { res.status(500).json({ error: err.message }); }
};

exports.createBarang = async (req,res)=>{
    const {
        nama,
        kategori,
        kondisi,
        lokasi
    } = req.body;

    try{
        await db.query(
            `INSERT INTO barang
            (nama,kategori,kondisi,lokasi,status)
            VALUES (?,?,?,?,?)`,
            [
                nama,
                kategori,
                kondisi,
                lokasi,
                'Tersedia'
            ]
        );

        res.json({
            message:'Barang berhasil ditambahkan'
        });

    }catch(err){
        res.status(500).json({
            error:err.message
        });
    }
};

exports.updateBarang = async (req, res) => {
    const { id } = req.params;
    const { nama, kategori, deskripsi, kondisi, status, lokasi } = req.body;
    try {
        await db.query('UPDATE barang SET nama=?, kategori=?, deskripsi=?, kondisi=?, status=?, lokasi=? WHERE id=?', 
            [nama, kategori, deskripsi, kondisi, status, lokasi, id]);
        res.json({ message: 'Barang berhasil diperbarui' });
    } catch (err) { res.status(500).json({ error: err.message }); }
};

exports.deleteBarang = async (req, res) => {
    try {
        await db.query('DELETE FROM barang WHERE id = ?', [req.params.id]);
        res.json({ message: 'Barang berhasil dihapus' });
    } catch (err) { res.status(500).json({ error: err.message }); }
};

exports.createBarang = async (req,res)=>{
    const {
        nama,
        kategori,
        kondisi,
        lokasi
    } = req.body;

    try{
        await db.query(
            `INSERT INTO barang
            (nama,kategori,kondisi,lokasi,status)
            VALUES (?,?,?,?,?)`,
            [
                nama,
                kategori,
                kondisi,
                lokasi,
                'Tersedia'
            ]
        );

        res.json({
            message:'Barang berhasil ditambahkan'
        });

    }catch(err){
        res.status(500).json({
            error:err.message
        });
    }
};  