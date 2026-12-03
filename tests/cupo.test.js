
const { test } = require("node:test");
const assert = require("node:assert/strict");
const proxyquire = require("proxyquire").noCallThru();

// Identificador válido de MongoDB para las pruebas
const ID_PARQUEADERO = "507f1f77bcf86cd799439011";

// Simulación de datos
let cupoGuardado = null;
let cupoEncontrado = null;
let parqueaderoEncontrado = null;
let cuposConsultados = [];

class CupoSimulado {
    constructor(datos) {
        Object.assign(this, datos);
        this._id = "cupo123";
        this.estado = "disponible";
    }

    async save() {
        cupoGuardado = this;
        return this;
    }

    static async findOne() {
        return cupoEncontrado;
    }

    static find() {
        return {
            populate: async () => cuposConsultados
        };
    }
}

class ParqueaderoSimulado {
    static async findById() {
        return parqueaderoEncontrado;
    }
}

// Cargar controlador con modelos simulados
const {
    registrarCupo,
    listarCupos
} = proxyquire("../src/controllers/cupoController", {
    "../models/Cupo": CupoSimulado,
    "../models/Parqueadero": ParqueaderoSimulado
});

// Simular respuesta de Express
function crearRespuesta() {
    return {
        statusCode: 200,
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

// Reiniciar simulaciones
function reiniciarSimulaciones() {
    cupoGuardado = null;
    cupoEncontrado = null;
    parqueaderoEncontrado = null;
    cuposConsultados = [];

    // Restaurar consulta original
    CupoSimulado.find = () => ({
        populate: async () => cuposConsultados
    });
}

// PRUEBA 1: Campos obligatorios
test("Debe rechazar el registro si faltan campos obligatorios", async () => {
    reiniciarSimulaciones();

    const req = {
        body: {
            numero: "C01"
        }
    };

    const res = crearRespuesta();

    await registrarCupo(req, res);

    assert.equal(res.statusCode, 400);
    assert.equal(
        res.datos.mensaje,
        "Todos los campos son obligatorios"
    );
});

// PRUEBA 2: Parqueadero inexistente
test("Debe rechazar el registro si el parqueadero no existe", async () => {
    reiniciarSimulaciones();

    parqueaderoEncontrado = null;

    const req = {
        body: {
            numero: "C01",
            tipoVehiculo: "carro",
            parqueadero: ID_PARQUEADERO
        }
    };

    const res = crearRespuesta();

    await registrarCupo(req, res);

    assert.equal(res.statusCode, 404);
    assert.equal(
        res.datos.mensaje,
        "El parqueadero seleccionado no existe"
    );
});

// PRUEBA 3: Cupo duplicado
test("Debe rechazar un número de cupo que ya está registrado", async () => {
    reiniciarSimulaciones();

    parqueaderoEncontrado = {
        _id: ID_PARQUEADERO,
        nombre: "Parqueadero Central"
    };

    cupoEncontrado = {
        numero: "C01",
        parqueadero: ID_PARQUEADERO
    };

    const req = {
        body: {
            numero: "C01",
            tipoVehiculo: "carro",
            parqueadero: ID_PARQUEADERO
        }
    };

    const res = crearRespuesta();

    await registrarCupo(req, res);

    assert.equal(res.statusCode, 400);
    assert.equal(
        res.datos.mensaje,
        "Este número de cupo ya está registrado en el parqueadero"
    );
});

// PRUEBA 4: Registro correcto
test("Debe registrar correctamente un cupo", async () => {
    reiniciarSimulaciones();

    parqueaderoEncontrado = {
        _id: ID_PARQUEADERO,
        nombre: "Parqueadero Central"
    };

    const req = {
        body: {
            numero: "C01",
            tipoVehiculo: "carro",
            parqueadero: ID_PARQUEADERO
        }
    };

    const res = crearRespuesta();

    await registrarCupo(req, res);

    assert.equal(res.statusCode, 201);
    assert.equal(
        res.datos.mensaje,
        "Cupo registrado correctamente"
    );
    assert.equal(cupoGuardado.numero, "C01");
    assert.equal(cupoGuardado.tipoVehiculo, "carro");
    assert.equal(cupoGuardado.parqueadero, ID_PARQUEADERO);
});

// PRUEBA 5: Consulta de cupos
test("Debe consultar correctamente los cupos registrados", async () => {
    reiniciarSimulaciones();

    cuposConsultados = [
        {
            numero: "C01",
            tipoVehiculo: "carro",
            estado: "disponible"
        },
        {
            numero: "M01",
            tipoVehiculo: "motocicleta",
            estado: "ocupado"
        }
    ];

    const req = {};
    const res = crearRespuesta();

    await listarCupos(req, res);

    assert.equal(res.statusCode, 200);
    assert.equal(res.datos.length, 2);
    assert.equal(res.datos[0].numero, "C01");
    assert.equal(res.datos[1].numero, "M01");
});

// PRUEBA 6: Error al consultar cupos
test("Debe responder con error si falla la consulta de cupos", async () => {
    reiniciarSimulaciones();

    CupoSimulado.find = () => ({
        populate: async () => {
            throw new Error("Error simulado de consulta");
        }
    });

    const req = {};
    const res = crearRespuesta();

    await listarCupos(req, res);

    assert.equal(res.statusCode, 500);
    assert.equal(
        res.datos.mensaje,
        "Error al consultar los cupos"
    );

    // Verificar que no se expongan detalles internos
    assert.equal(
        res.datos.error,
        undefined
    );
});
