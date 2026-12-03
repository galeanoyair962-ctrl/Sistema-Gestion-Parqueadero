
const { test } = require("node:test");
const assert = require("node:assert/strict");
const proxyquire = require("proxyquire").noCallThru();

// Simulación del modelo Parqueadero
let parqueaderoGuardado = null;
let parqueaderosConsultados = [];

class ParqueaderoSimulado {
    constructor(datos) {
        Object.assign(this, datos);
        this._id = "parqueadero123";
        this.estado = "activo";
    }

    async save() {
        parqueaderoGuardado = this;
        return this;
    }

    static async find() {
        return parqueaderosConsultados;
    }
}

// Cargar controlador con el modelo simulado
const {
    registrarParqueadero,
    listarParqueaderos
} = proxyquire("../src/controllers/parqueaderoController", {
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
    parqueaderoGuardado = null;
    parqueaderosConsultados = [];

    // Restaurar consulta normal
    ParqueaderoSimulado.find = async () => parqueaderosConsultados;
}

// PRUEBA 1: Campos obligatorios
test("Debe rechazar el registro si faltan campos obligatorios", async () => {
    reiniciarSimulaciones();

    const req = {
        body: {
            nombre: "Parqueadero Central"
        }
    };

    const res = crearRespuesta();

    await registrarParqueadero(req, res);

    assert.equal(res.statusCode, 400);
    assert.equal(
        res.datos.mensaje,
        "Todos los campos obligatorios deben estar completos"
    );
});

// PRUEBA 2: Capacidad igual a cero
test("Debe rechazar una capacidad igual a cero", async () => {
    reiniciarSimulaciones();

    const req = {
        body: {
            nombre: "Parqueadero Central",
            direccion: "Carrera 10 # 20-30",
            ciudad: "Bogotá",
            capacidadTotal: 0
        }
    };

    const res = crearRespuesta();

    await registrarParqueadero(req, res);

    assert.equal(res.statusCode, 400);
    assert.equal(
        res.datos.mensaje,
        "La capacidad total debe ser un número entero mayor que cero"
    );
});

// PRUEBA 3: Capacidad no entera
test("Debe rechazar una capacidad que no sea un número entero", async () => {
    reiniciarSimulaciones();

    const req = {
        body: {
            nombre: "Parqueadero Central",
            direccion: "Carrera 10 # 20-30",
            ciudad: "Bogotá",
            capacidadTotal: 10.5
        }
    };

    const res = crearRespuesta();

    await registrarParqueadero(req, res);

    assert.equal(res.statusCode, 400);
    assert.equal(
        res.datos.mensaje,
        "La capacidad total debe ser un número entero mayor que cero"
    );
});

// PRUEBA 4: Registro correcto
test("Debe registrar correctamente un parqueadero", async () => {
    reiniciarSimulaciones();

    const req = {
        body: {
            nombre: "Parqueadero Central",
            direccion: "Carrera 10 # 20-30",
            ciudad: "Bogotá",
            capacidadTotal: 50,
            descripcion: "Parqueadero principal"
        }
    };

    const res = crearRespuesta();

    await registrarParqueadero(req, res);

    assert.equal(res.statusCode, 201);
    assert.equal(
        res.datos.mensaje,
        "Parqueadero registrado correctamente"
    );
    assert.equal(parqueaderoGuardado.nombre, "Parqueadero Central");
    assert.equal(parqueaderoGuardado.ciudad, "Bogotá");
    assert.equal(parqueaderoGuardado.capacidadTotal, 50);
});

// PRUEBA 5: Consulta de parqueaderos
test("Debe consultar correctamente los parqueaderos registrados", async () => {
    reiniciarSimulaciones();

    parqueaderosConsultados = [
        {
            nombre: "Parqueadero Central",
            ciudad: "Bogotá",
            capacidadTotal: 50
        },
        {
            nombre: "Parqueadero Norte",
            ciudad: "Bogotá",
            capacidadTotal: 30
        }
    ];

    const req = {};
    const res = crearRespuesta();

    await listarParqueaderos(req, res);

    assert.equal(res.statusCode, 200);
    assert.equal(res.datos.length, 2);
    assert.equal(res.datos[0].nombre, "Parqueadero Central");
    assert.equal(res.datos[1].nombre, "Parqueadero Norte");
});

// PRUEBA 6: Error al consultar parqueaderos
test("Debe responder con error si falla la consulta de parqueaderos", async () => {
    reiniciarSimulaciones();

    ParqueaderoSimulado.find = async () => {
        throw new Error("Error simulado de consulta");
    };

    const req = {};
    const res = crearRespuesta();

    await listarParqueaderos(req, res);

    assert.equal(res.statusCode, 500);
    assert.equal(
        res.datos.mensaje,
        "Error al consultar los parqueaderos"
    );

    // Verificar que no se expongan detalles internos
    assert.equal(
        res.datos.error,
        undefined
    );
});
