
const { test } = require("node:test");
const assert = require("node:assert/strict");
const proxyquire = require("proxyquire").noCallThru();

// Simulaciones del modelo Tarifa
let tarifaExistente;
let errorFindOne;
let errorFind;
let tarifasRegistradas;

class TarifaSimulada {
    constructor(datos) {
        Object.assign(this, datos);
    }

    async save() {
        if (errorSave) {
            throw errorSave;
        }

        tarifasRegistradas.push(this);
        return this;
    }

    static async findOne() {
        if (errorFindOne) {
            throw errorFindOne;
        }

        return tarifaExistente;
    }

    static async find() {
        if (errorFind) {
            throw errorFind;
        }

        return tarifasRegistradas;
    }
}

let errorSave;

const { crearTarifa, listarTarifas } = proxyquire(
    "../src/controllers/tarifaController",
    {
        "../models/Tarifa": TarifaSimulada
    }
);

// Crear respuesta simulada de Express
function crearRespuesta() {
    return {
        statusCode: null,
        datos: null,

        status(codigo) {
            this.statusCode = codigo;
            return this;
        },

        json(datos) {
            this.datos = datos;
            return this;
        }
    };
}

// Reiniciar simulaciones antes de cada prueba
function reiniciarSimulaciones() {
    tarifaExistente = null;
    errorFindOne = null;
    errorFind = null;
    errorSave = null;
    tarifasRegistradas = [];
}

// 1. Validar campos obligatorios
test("Debe rechazar la creación si faltan campos obligatorios", async () => {
    reiniciarSimulaciones();

    const req = {
        body: {
            tipoVehiculo: "",
            valorHora: 5000
        }
    };

    const res = crearRespuesta();

    await crearTarifa(req, res);

    assert.equal(res.statusCode, 400);
    assert.equal(
        res.datos.mensaje,
        "El tipo de vehículo y el valor por hora son obligatorios"
    );
});

// 2. Validar tipo de vehículo
test("Debe rechazar un tipo de vehículo no permitido", async () => {
    reiniciarSimulaciones();

    const req = {
        body: {
            tipoVehiculo: "bicicleta",
            valorHora: 2000
        }
    };

    const res = crearRespuesta();

    await crearTarifa(req, res);

    assert.equal(res.statusCode, 400);
    assert.equal(
        res.datos.mensaje,
        "El tipo de vehículo debe ser carro o motocicleta"
    );
});

// 3. Validar valor por hora
test("Debe rechazar un valor por hora igual a cero", async () => {
    reiniciarSimulaciones();

    const req = {
        body: {
            tipoVehiculo: "carro",
            valorHora: 0
        }
    };

    const res = crearRespuesta();

    await crearTarifa(req, res);

    assert.equal(res.statusCode, 400);
    assert.equal(
        res.datos.mensaje,
        "El valor por hora debe ser un número mayor que cero"
    );
});

// 4. Rechazar valores negativos
test("Debe rechazar un valor por hora negativo", async () => {
    reiniciarSimulaciones();

    const req = {
        body: {
            tipoVehiculo: "carro",
            valorHora: -5000
        }
    };

    const res = crearRespuesta();

    await crearTarifa(req, res);

    assert.equal(res.statusCode, 400);
    assert.equal(
        res.datos.mensaje,
        "El valor por hora debe ser un número mayor que cero"
    );
});

// 5. Rechazar valores que no sean numéricos
test("Debe rechazar un valor por hora que no sea numérico", async () => {
    reiniciarSimulaciones();

    const req = {
        body: {
            tipoVehiculo: "carro",
            valorHora: "abc"
        }
    };

    const res = crearRespuesta();

    await crearTarifa(req, res);

    assert.equal(res.statusCode, 400);
    assert.equal(
        res.datos.mensaje,
        "El valor por hora debe ser un número mayor que cero"
    );
});

// 6. Evitar tarifas duplicadas
test("Debe rechazar una tarifa que ya existe para el tipo de vehículo", async () => {
    reiniciarSimulaciones();

    tarifaExistente = {
        tipoVehiculo: "carro",
        valorHora: 5000
    };

    const req = {
        body: {
            tipoVehiculo: "carro",
            valorHora: 6000
        }
    };

    const res = crearRespuesta();

    await crearTarifa(req, res);

    assert.equal(res.statusCode, 400);
    assert.equal(
        res.datos.mensaje,
        "Ya existe una tarifa para este tipo de vehículo"
    );
});

// 7. Crear tarifa correctamente
test("Debe registrar correctamente una tarifa", async () => {
    reiniciarSimulaciones();

    const req = {
        body: {
            tipoVehiculo: "carro",
            valorHora: "5000",
            descripcion: "Tarifa por hora para automóviles"
        }
    };

    const res = crearRespuesta();

    await crearTarifa(req, res);

    assert.equal(res.statusCode, 201);
    assert.equal(
        res.datos.mensaje,
        "Tarifa registrada correctamente"
    );
    assert.equal(res.datos.tarifa.tipoVehiculo, "carro");
    assert.equal(res.datos.tarifa.valorHora, 5000);
    assert.equal(
        res.datos.tarifa.descripcion,
        "Tarifa por hora para automóviles"
    );
    assert.equal(tarifasRegistradas.length, 1);
});

// 8. Manejar error al registrar
test("Debe manejar errores al registrar una tarifa", async () => {
    reiniciarSimulaciones();

    errorSave = new Error("Error de prueba al guardar");

    const req = {
        body: {
            tipoVehiculo: "motocicleta",
            valorHora: 3000
        }
    };

    const res = crearRespuesta();

    await crearTarifa(req, res);

    assert.equal(res.statusCode, 500);
    assert.equal(
        res.datos.mensaje,
        "Error al registrar la tarifa"
    );
    assert.equal(
        res.datos.error,
        "Error de prueba al guardar"
    );
});

// 9. Consultar tarifas correctamente
test("Debe consultar todas las tarifas", async () => {
    reiniciarSimulaciones();

    tarifasRegistradas = [
        {
            tipoVehiculo: "carro",
            valorHora: 5000
        },
        {
            tipoVehiculo: "motocicleta",
            valorHora: 3000
        }
    ];

    const req = {};
    const res = crearRespuesta();

    await listarTarifas(req, res);

    assert.equal(res.statusCode, 200);
    assert.equal(res.datos.length, 2);
    assert.equal(res.datos[0].tipoVehiculo, "carro");
    assert.equal(res.datos[1].tipoVehiculo, "motocicleta");
});

// 10. Manejar error al consultar
test("Debe manejar errores al consultar las tarifas", async () => {
    reiniciarSimulaciones();

    errorFind = new Error("Error de prueba al consultar");

    const req = {};
    const res = crearRespuesta();

    await listarTarifas(req, res);

    assert.equal(res.statusCode, 500);
    assert.equal(
        res.datos.mensaje,
        "Error al consultar las tarifas"
    );
    assert.equal(
        res.datos.error,
        "Error de prueba al consultar"
    );
});
