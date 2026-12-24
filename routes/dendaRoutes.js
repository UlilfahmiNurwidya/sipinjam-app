const express = require('express');
const router = express.Router();

const dendaController = require('../controllers/dendaController');

router.get(
    '/pengembalian',
    dendaController.getPengembalian
);

router.post(
    '/pengembalian',
    dendaController.prosesPengembalian
);

router.get(
    '/denda',
    dendaController.getDenda
);

router.put(
    '/denda/:id/bayar',
    dendaController.bayarDenda
);

module.exports = router;