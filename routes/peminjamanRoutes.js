const express = require('express');
const router = express.Router();

const peminjamanController = require('../controllers/peminjamanController');

router.get('/', peminjamanController.getAllPeminjaman);

router.post(
    '/',
    peminjamanController.ajukanPeminjaman
);

router.put(
    '/:id/status',
    peminjamanController.updateStatus
);

module.exports = router;