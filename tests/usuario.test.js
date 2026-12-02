
const { test } = require("node:test");
const assert = require("node:assert/strict");
const proxyquire = require("proxyquire").noCallThru();

// Simulación del modelo Usuario
let usuarioGuardado = null;
let usuarioEncontrado = null;
let usuariosConsultados = [];

class UsuarioSimulado {
    constructor(datos) {
        Object.assign(this, datos);
        this._id = "usuario123";
        this.estado = "activo";
    }

    async save() {
        usuarioGuardado = this;
        return this;
    }

    static async findOne() {
        return usuarioEncontrado;
    }

    static find() {
        return {
            select() {
                return {
                    populate: async () => usuariosConsultados
                };
            }
        };
    }
}

// Simulación del modelo Rol
let rolEncontrado = {
    _id: "rol123",
    nombre: "administrador"
};

const RolSimulado = {
    findById: async () => rolEncontrado
};

// Simulación de bcrypt
const bcryptSimulado = {
    hash: async (password, rondas) => {
        return `encriptada_${password}_${rondas}`;
    }
};

// Cargar controlador con dependencias simuladas
const {
    registrarUsuario,
    listarUsuarios
} = proxyquire("../src/controllers/usuarioController", {
    "../models/Usuario": UsuarioSimulado,
    "../models/Rol": RolSimulado,
    "bcryptjs": bcryptSimulado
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

// Restablecer simulaciones
function reiniciarSimulaciones() {
    usuarioGuardado = null;
    usuarioEncontrado = null;

    rolEncontrado = {
        _id: "rol123",
        nombre: "administrador"
    };

    usuariosConsultados = [];
}

// PRUEBA 1: Campos obligatorios
test("Debe rechazar el registro si faltan campos", async () => {
    reiniciarSimulaciones();

    const req = {
        body: {
            nombre: "Yair"
        }
    };

    const res = crearRespuesta();

    await registrarUsuario(req, res);

    assert.equal(res.statusCode, 400);
    assert.equal(
        res.datos.mensaje,
        "Todos los campos son obligatorios"
    );
});

// PRUEBA 2: Correo duplicado
test("Debe rechazar un correo que ya está registrado", async () => {
    reiniciarSimulaciones();

    usuarioEncontrado = {
        correo: "prueba@correo.com"
    };

    const req = {
        body: {
            nombre: "Usuario de prueba",
            correo: "prueba@correo.com",
            password: "12345678",
            rol: "rol123"
        }
    };

    const res = crearRespuesta();

    await registrarUsuario(req, res);

    assert.equal(res.statusCode, 400);
    assert.equal(
        res.datos.mensaje,
        "El correo ya está registrado"
    );
});

// PRUEBA 3: Rol inexistente
test("Debe rechazar el registro cuando el rol no existe", async () => {
    reiniciarSimulaciones();

    rolEncontrado = null;

    const req = {
        body: {
            nombre: "Usuario de prueba",
            correo: "nuevo@correo.com",
            password: "12345678",
            rol: "rol999"
        }
    };

    const res = crearRespuesta();

    await registrarUsuario(req, res);

    assert.equal(res.statusCode, 404);
    assert.equal(
        res.datos.mensaje,
        "El rol seleccionado no existe"
    );
});

// PRUEBA 4: Registro correcto
test("Debe registrar correctamente un usuario", async () => {
    reiniciarSimulaciones();

    const req = {
        body: {
            nombre: "Usuario de prueba",
            correo: "nuevo@correo.com",
            password: "12345678",
            rol: "rol123"
        }
    };

    const res = crearRespuesta();

    await registrarUsuario(req, res);

    assert.equal(res.statusCode, 201);
    assert.equal(
        res.datos.mensaje,
        "Usuario registrado correctamente"
    );

    assert.equal(
        res.datos.usuario.nombre,
        "Usuario de prueba"
    );

    assert.equal(
        res.datos.usuario.correo,
        "nuevo@correo.com"
    );

    assert.equal(
        usuarioGuardado.password,
        "encriptada_12345678_10"
    );
});

// PRUEBA 5: Consulta de usuarios
test("Debe consultar los usuarios sin exponer contraseñas", async () => {
    reiniciarSimulaciones();

    usuariosConsultados = [
        {
            nombre: "Usuario de prueba",
            correo: "nuevo@correo.com",
            rol: {
                nombre: "administrador"
            }
        }
    ];

    const req = {};
    const res = crearRespuesta();

    await listarUsuarios(req, res);

    assert.equal(res.statusCode, 200);
    assert.equal(res.datos.length, 1);

    assert.equal(
        res.datos[0].nombre,
        "Usuario de prueba"
    );

    assert.equal(
        "password" in res.datos[0],
        false
    );
});
