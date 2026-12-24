const db = require('../config/database');

exports.login = async (req, res) => {
    const { email, password, role } = req.body;

    try {
        const [rows] = await db.query(
            'SELECT * FROM users WHERE email = ? AND password = ? AND role = ?',
            [email, password, role]
        );

        if (rows.length === 0) {
            return res.status(401).json({
                message: 'Email, password, atau role salah.'
            });
        }

        res.json(rows[0]);

    } catch (err) {
        console.error(err);
        res.status(500).json({
            error: err.message
        });
    }
};

exports.register = async (req, res) => {
    const {
        nama,
        email,
        password,
        nim,
        fakultas,
        hp
    } = req.body;

    try {

        const [cek] = await db.query(
            'SELECT id FROM users WHERE email = ?',
            [email]
        );

        if (cek.length > 0) {
            return res.status(400).json({
                message: 'Email sudah terdaftar'
            });
        }

        const created = new Date()
            .toISOString()
            .slice(0, 10);

        const [result] = await db.query(
            `INSERT INTO users
            (
                nama,
                email,
                password,
                role,
                nim,
                fakultas,
                hp,
                created
            )
            VALUES
            (
                ?, ?, ?,
                'mahasiswa',
                ?, ?, ?, ?
            )`,
            [
                nama,
                email,
                password,
                nim,
                fakultas,
                hp,
                created
            ]
        );

        res.json({
            message: 'Registrasi berhasil',
            id: result.insertId
        });

    } catch (err) {
        console.error(err);
        res.status(500).json({
            error: err.message
        });
    }
};