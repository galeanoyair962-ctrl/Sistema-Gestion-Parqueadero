
const { test } = require("node:test");
const assert = require("node:assert/strict");
const proxyquire = require("proxyquire").noCallThru();

// Simulaciones del modelo Tarifa
let tarifaExistente;
let errorFindOne;
let errorFind;
let tarifasRegistradas;
let errorSave;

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

const {
    crearTarifa,
    listarTarifas
} = proxyquire("../src/controllers/tarifaController", {
    "../models/Tarifa": TarifaSimulada
});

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

// PRUEBA 1: Campos obligatorios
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

// PRUEBA 2: Tipo de vehículo no permitido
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

// PRUEBA 3: Valor por hora igual a cero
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

// PRUEBA 4: Valores negativos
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

// PRUEBA 5: Valores no numéricos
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

// PRUEBA 6: Tarifas duplicadas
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

// PRUEBA 7: Registro correcto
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

// PRUEBA 8: Error al registrar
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

    // Verificar que no se expongan detalles internos
    assert.equal(res.datos.error, undefined);
});

// PRUEBA 9: Consulta correcta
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

// PRUEBA 10: Error al consultar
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

    // Verificar que no se expongan detalles internos
    assert.equal(res.datos.error, undefined);
});
