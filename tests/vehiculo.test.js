
const { test } = require("node:test");
const assert = require("node:assert/strict");
const proxyquire = require("proxyquire").noCallThru();

// Identificador válido de MongoDB para las pruebas
const ID_USUARIO = "507f1f77bcf86cd799439011";

// Simulación de datos
let vehiculoGuardado = null;
let vehiculoEncontrado = null;
let usuarioEncontrado = null;
let vehiculosConsultados = [];

class VehiculoSimulado {
    constructor(datos) {
        Object.assign(this, datos);
        this._id = "vehiculo123";
        this.estado = "activo";
    }

    async save() {
        vehiculoGuardado = this;
        return this;
    }

    static async findOne() {
        return vehiculoEncontrado;
    }

    static find() {
        return {
            populate: async () => vehiculosConsultados
        };
    }
}

class UsuarioSimulado {
    static async findById() {
        return usuarioEncontrado;
    }
}

// Cargar controlador con modelos simulados
const {
    registrarVehiculo,
    listarVehiculos
} = proxyquire("../src/controllers/vehiculoController", {
    "../models/Vehiculo": VehiculoSimulado,
    "../models/Usuario": UsuarioSimulado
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
    vehiculoGuardado = null;
    vehiculoEncontrado = null;
    usuarioEncontrado = null;
    vehiculosConsultados = [];

    // Restaurar consulta normal
    VehiculoSimulado.find = () => ({
        populate: async () => vehiculosConsultados
    });
}

// PRUEBA 1: Campos obligatorios
test("Debe rechazar el registro si faltan campos obligatorios", async () => {
    reiniciarSimulaciones();

    const req = {
        body: {
            placa: "ABC123"
        }
    };

    const res = crearRespuesta();

    await registrarVehiculo(req, res);

    assert.equal(res.statusCode, 400);
    assert.equal(
        res.datos.mensaje,
        "Todos los campos son obligatorios"
    );
});

// PRUEBA 2: Placa duplicada
test("Debe rechazar una placa que ya está registrada", async () => {
    reiniciarSimulaciones();

    vehiculoEncontrado = {
        placa: "ABC123"
    };

    const req = {
        body: {
            placa: "ABC123",
            tipoVehiculo: "carro",
            marca: "Chevrolet",
            modelo: "Onix",
            color: "gris",
            propietario: ID_USUARIO
        }
    };

    const res = crearRespuesta();

    await registrarVehiculo(req, res);

    assert.equal(res.statusCode, 400);
    assert.equal(
        res.datos.mensaje,
        "Esta placa ya está registrada"
    );
});

// PRUEBA 3: Propietario inexistente
test("Debe rechazar el registro si el propietario no existe", async () => {
    reiniciarSimulaciones();

    usuarioEncontrado = null;

    const req = {
        body: {
            placa: "XYZ789",
            tipoVehiculo: "carro",
            marca: "Chevrolet",
            modelo: "Onix",
            color: "gris",
            propietario: ID_USUARIO
        }
    };

    const res = crearRespuesta();

    await registrarVehiculo(req, res);

    assert.equal(res.statusCode, 404);
    assert.equal(
        res.datos.mensaje,
        "El propietario no existe"
    );
});

// PRUEBA 4: Registro correcto
test("Debe registrar correctamente un vehículo", async () => {
    reiniciarSimulaciones();

    usuarioEncontrado = {
        _id: ID_USUARIO,
        nombre: "Administrador Principal"
    };

    const req = {
        body: {
            placa: "ABC123",
            tipoVehiculo: "carro",
            marca: "Chevrolet",
            modelo: "Onix",
            color: "gris",
            propietario: ID_USUARIO
        }
    };

    const res = crearRespuesta();

    await registrarVehiculo(req, res);

    assert.equal(res.statusCode, 201);
    assert.equal(
        res.datos.mensaje,
        "Vehículo registrado correctamente"
    );
    assert.equal(vehiculoGuardado.placa, "ABC123");
    assert.equal(vehiculoGuardado.marca, "Chevrolet");
    assert.equal(vehiculoGuardado.propietario, ID_USUARIO);
});

// PRUEBA 5: Consulta de vehículos
test("Debe consultar correctamente los vehículos registrados", async () => {
    reiniciarSimulaciones();

    vehiculosConsultados = [
        {
            placa: "ABC123",
            tipoVehiculo: "carro",
            marca: "Chevrolet",
            modelo: "Onix"
        },
        {
            placa: "XYZ789",
            tipoVehiculo: "motocicleta",
            marca: "Yamaha",
            modelo: "FZ"
        }
    ];

    const req = {};
    const res = crearRespuesta();

    await listarVehiculos(req, res);

    assert.equal(res.statusCode, 200);
    assert.equal(res.datos.length, 2);
    assert.equal(res.datos[0].placa, "ABC123");
    assert.equal(res.datos[1].placa, "XYZ789");
});

// PRUEBA 6: Error al consultar vehículos
test("Debe responder con error si falla la consulta de vehículos", async () => {
    reiniciarSimulaciones();

    VehiculoSimulado.find = () => ({
        populate: async () => {
            throw new Error("Error simulado de consulta");
        }
    });

    const req = {};
    const res = crearRespuesta();

    await listarVehiculos(req, res);

    assert.equal(res.statusCode, 500);
    assert.equal(
        res.datos.mensaje,
        "Error al consultar los vehículos"
    );

    // Verificar que no se expongan detalles internos
    assert.equal(
        res.datos.error,
        undefined
    );
});
