
const express = require("express");

const router = express.Router();

const {
    registrarParqueadero,
    listarParqueaderos
} = require("../controllers/parqueaderoController");

// Registrar un parqueadero
router.post("/", registrarParqueadero);

// Consultar todos los parqueaderos
router.get("/", listarParqueaderos);

module.exports = router;
