
const express = require("express");

const router = express.Router();

const {
    registrarPago,
    listarPagos
} = require("../controllers/pagoController");

// Registrar un pago
router.post("/", registrarPago);

// Consultar todos los pagos
router.get("/", listarPagos);

module.exports = router;
