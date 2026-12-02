
const express = require("express");

const router = express.Router();

const {
    registrarVehiculo,
    listarVehiculos
} = require("../controllers/vehiculoController");

// Registrar un vehículo
router.post("/", registrarVehiculo);

// Consultar todos los vehículos
router.get("/", listarVehiculos);

module.exports = router;
