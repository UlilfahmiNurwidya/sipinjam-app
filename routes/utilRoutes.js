const express = require('express');
const router = express.Router();
const utilController = require('../controllers/utilController');

router.get('/kategori', utilController.getKategori);
router.post('/kategori', utilController.createKategori);
router.delete('/kategori/:id', utilController.deleteKategori);

router.get('/notifikasi/:userId', utilController.getNotifikasi);
router.post('/notifikasi', utilController.createNotifikasi);
router.put('/notifikasi/:id/read', utilController.readNotifikasi);

router.get('/users', utilController.getUsers);
router.put('/users/:id', utilController.updateUser);

module.exports = router;