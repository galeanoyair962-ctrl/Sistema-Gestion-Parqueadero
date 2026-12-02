
const express = require("express");

const router = express.Router();

const {
    crearTarifa,
    listarTarifas
} = require("../controllers/tarifaController");

// Registrar una tarifa
router.post("/", crearTarifa);

// Consultar todas las tarifas
router.get("/", listarTarifas);

module.exports = router;
