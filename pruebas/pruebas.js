//Pruebas automáticas del API REST.
//Requisitos: BackEnd corriendo (npm run dev), roles creados (npm run setup) y Cloudinary configurado.
//Uso: node pruebas/pruebas.js
//Genera pruebas/resultado-pruebas.json con: caso, petición, código esperado y código obtenido.
import 'dotenv/config';
import sharp from 'sharp';
import { writeFileSync } from 'node:fs';

const BASE = process.env.URL_PRUEBAS || 'http://localhost:4000/api';
const ADMIN = { email: process.env.SETUP_ADMIN_EMAIL, password: process.env.SETUP_ADMIN_PWD };
const sufijo = Date.now().toString().slice(-6);
const USER = { nombre: 'Usuario Prueba', email: `prueba${sufijo}@correo.com`, password: 'Prueba#2026' };

const resultados = [];
const cookies = { admin: '', user: '', nadie: '' };

//Hace una petición guardando la cookie de sesión de cada actor
const pedir = async (actor, metodo, ruta, { json, form, cookie } = {}) => {
    const headers = {};
    if (json !== undefined) headers['Content-Type'] = 'application/json';
    const c = cookie ?? cookies[actor];
    if (c) headers.Cookie = c;
    const res = await fetch(BASE + ruta, {
        method: metodo, headers,
        body: json !== undefined ? (typeof json === 'string' ? json : JSON.stringify(json)) : form
    });
    const set = res.headers.get('set-cookie');
    if (set && actor !== 'nadie') cookies[actor] = set.split(';')[0];
    let body = null;
    const txt = await res.text();
    try { body = JSON.parse(txt); } catch { body = txt; }
    return { status: res.status, body, headers: res.headers };
};

let n = 0;
const caso = async (modulo, descripcion, esperado, peticion, fn) => {
    n++;
    try {
        const r = await fn();
        const ok = r.status === esperado;
        const mensaje = Array.isArray(r.body?.message) ? r.body.message.join(' | ') : (typeof r.body === 'string' ? r.body : '');
        resultados.push({ n, modulo, descripcion, peticion, esperado, obtenido: r.status, resultado: ok ? 'Correcto' : 'FALLA', mensaje });
        console.log(`${String(n).padStart(2)} ${ok ? 'OK   ' : 'FALLA'} [${r.status}/${esperado}] ${modulo} - ${descripcion}${mensaje ? '  -> ' + mensaje.slice(0, 90) : ''}`);
        return r;
    } catch (error) {
        resultados.push({ n, modulo, descripcion, peticion, esperado, obtenido: 'error', resultado: 'FALLA', mensaje: error.message });
        console.log(`${n} FALLA ${descripcion}: ${error.message}`);
        return { status: 0, body: {} };
    }
};

const imagenValida = await sharp({ create: { width: 640, height: 480, channels: 3, background: { r: 190, g: 150, b: 100 } } }).jpeg().toBuffer();
const archivo = (buffer, nombre, tipo) => { const f = new FormData(); f.append('image', new Blob([buffer], { type: tipo }), nombre); return f; };
const manana = new Date(Date.now() + 2 * 86400000).toISOString().slice(0, 10);

const propiedad = {
    titulo: 'Casa de prueba automatizada', descripcion: 'Propiedad creada por el script de pruebas.',
    precio: 1850000, tipo: 'casa', direccion: 'Calle Durazno #120, Fracc. Las Flores, Zacatecas, Zac.',
    ubicacion: { lat: 22.7612, lng: -102.5718 }, recamaras: 3, banos: 2, superficie_terreno: 180, superficie_construccion: 150
};

console.log(`\nPruebas del API: ${BASE}\n`);

//---------------- Generales ----------------
await caso('General', 'Ruta inexistente', 404, 'GET /api/no-existe', () => pedir('nadie', 'GET', '/no-existe'));
await caso('General', 'JSON mal formado', 400, 'POST /api/login (body inválido)', () => pedir('nadie', 'POST', '/login', { json: '{"email":' }));

//---------------- Autenticación ----------------
await caso('Auth', 'Registro con datos vacíos', 400, 'POST /api/register {}', () => pedir('nadie', 'POST', '/register', { json: {} }));
await caso('Auth', 'Registro con contraseña débil', 400, 'POST /api/register password "12345"', () => pedir('nadie', 'POST', '/register', { json: { ...USER, password: '12345' } }));
await caso('Auth', 'Registro correcto (rol user)', 201, 'POST /api/register', () => pedir('user', 'POST', '/register', { json: USER }));
await caso('Auth', 'Registro con email repetido', 400, 'POST /api/register (mismo email)', () => pedir('nadie', 'POST', '/register', { json: USER }));
await caso('Auth', 'Login sin datos', 400, 'POST /api/login {}', () => pedir('nadie', 'POST', '/login', { json: {} }));
await caso('Auth', 'Login con contraseña incorrecta', 401, 'POST /api/login', () => pedir('nadie', 'POST', '/login', { json: { email: ADMIN.email, password: 'Incorrecta1*' } }));
await caso('Auth', 'Login con correo no registrado', 401, 'POST /api/login', () => pedir('nadie', 'POST', '/login', { json: { email: 'nadie@correo.com', password: 'Incorrecta1*' } }));
const loginAdmin = await caso('Auth', 'Login correcto del administrador', 200, 'POST /api/login', () => pedir('admin', 'POST', '/login', { json: ADMIN }));
await caso('Auth', 'Login correcto del usuario regular', 200, 'POST /api/login', () => pedir('user', 'POST', '/login', { json: { email: USER.email, password: USER.password } }));
await caso('Auth', 'Verificar sesión sin cookie', 401, 'GET /api/verify', () => pedir('nadie', 'GET', '/verify'));
await caso('Auth', 'Verificar sesión con cookie', 200, 'GET /api/verify', () => pedir('admin', 'GET', '/verify'));
await caso('Auth', 'Perfil sin token', 401, 'GET /api/profile', () => pedir('nadie', 'GET', '/profile'));
await caso('Auth', 'Perfil con token alterado', 403, 'GET /api/profile (token falso)', () => pedir('nadie', 'GET', '/profile', { cookie: 'token=abc.def.ghi' }));
await caso('Auth', 'Perfil con sesión iniciada', 200, 'GET /api/profile', () => pedir('admin', 'GET', '/profile'));

//---------------- Seguridad ----------------
await caso('Seguridad', 'Inyección NoSQL en login ($ne)', 400, 'POST /api/login {email:{$ne:null}}', () => pedir('nadie', 'POST', '/login', { json: { email: { $ne: null }, password: { $ne: null } } }));
await caso('Seguridad', 'Inyección NoSQL en filtros (query)', 200, 'GET /api/propiedades?precioMin[$gt]=0', () => pedir('nadie', 'GET', '/propiedades?precioMin[$gt]=0'));
await caso('Seguridad', 'Usuario regular intenta crear propiedad', 403, 'POST /api/propiedades (rol user)', () => pedir('user', 'POST', '/propiedades', { json: propiedad }));
await caso('Seguridad', 'Usuario regular intenta ver mensajes', 403, 'GET /api/mensajes (rol user)', () => pedir('user', 'GET', '/mensajes'));
await caso('Seguridad', 'Crear propiedad sin sesión', 401, 'POST /api/propiedades', () => pedir('nadie', 'POST', '/propiedades', { json: propiedad }));

//---------------- Propiedades ----------------
await caso('Propiedades', 'Crear propiedad vacía', 400, 'POST /api/propiedades {}', () => pedir('admin', 'POST', '/propiedades', { json: {} }));
await caso('Propiedades', 'Crear propiedad con valores fuera de rango', 400, 'POST /api/propiedades (precio -5, lat 120)', () =>
    pedir('admin', 'POST', '/propiedades', { json: { ...propiedad, precio: -5, tipo: 'castillo', ubicacion: { lat: 120, lng: 0 } } }));
const creada = await caso('Propiedades', 'Crear propiedad correcta', 201, 'POST /api/propiedades', () => pedir('admin', 'POST', '/propiedades', { json: { ...propiedad, creado_por: '000000000000000000000000' } }));
const pid = creada.body?._id;
await caso('Propiedades', 'Catálogo público', 200, 'GET /api/propiedades', () => pedir('nadie', 'GET', '/propiedades'));
await caso('Propiedades', 'Catálogo con filtros', 200, 'GET /api/propiedades?tipo=casa&precioMin=1000000&ubicacion=zacatecas', () =>
    pedir('nadie', 'GET', '/propiedades?tipo=casa&precioMin=1000000&ubicacion=zacatecas'));
await caso('Propiedades', 'Catálogo con filtros inválidos', 400, 'GET /api/propiedades?tipo=castillo&limite=100', () => pedir('nadie', 'GET', '/propiedades?tipo=castillo&limite=100'));
await caso('Propiedades', 'Detalle de propiedad', 200, 'GET /api/propiedades/:id', () => pedir('nadie', 'GET', `/propiedades/${pid}`));
await caso('Propiedades', 'Detalle con id inválido', 400, 'GET /api/propiedades/123', () => pedir('nadie', 'GET', '/propiedades/123'));
await caso('Propiedades', 'Detalle de propiedad inexistente', 404, 'GET /api/propiedades/:id', () => pedir('nadie', 'GET', '/propiedades/aaaaaaaaaaaaaaaaaaaaaaaa'));
await caso('Propiedades', 'Actualizar sin campos', 400, 'PUT /api/propiedades/:id {}', () => pedir('admin', 'PUT', `/propiedades/${pid}`, { json: {} }));
await caso('Propiedades', 'Actualizar propiedad', 200, 'PUT /api/propiedades/:id', () => pedir('admin', 'PUT', `/propiedades/${pid}`, { json: { precio: 1790000 } }));

//---------------- Imágenes (Cloudinary) ----------------
await caso('Imágenes', 'Subir imagen mayor a 5 MB', 400, 'POST /api/propiedades/:id/imagenes (6 MB)', () =>
    pedir('admin', 'POST', `/propiedades/${pid}/imagenes`, { form: archivo(Buffer.alloc(6 * 1024 * 1024, 1), 'grande.jpg', 'image/jpeg') }));
await caso('Imágenes', 'Subir PDF como imagen', 400, 'POST /api/propiedades/:id/imagenes (PDF)', () =>
    pedir('admin', 'POST', `/propiedades/${pid}/imagenes`, { form: archivo(Buffer.from('%PDF-1.4 prueba'), 'doc.pdf', 'image/jpeg') }));
await caso('Imágenes', 'Subir HTML disfrazado de PNG', 400, 'POST /api/propiedades/:id/imagenes (falso.png)', () =>
    pedir('admin', 'POST', `/propiedades/${pid}/imagenes`, { form: archivo(Buffer.from('<html><script>alert(1)</script></html>'), 'falso.png', 'image/png') }));
await caso('Imágenes', 'Subir sin archivo', 400, 'POST /api/propiedades/:id/imagenes (vacío)', () =>
    pedir('admin', 'POST', `/propiedades/${pid}/imagenes`, { form: new FormData() }));
const subida = await caso('Imágenes', 'Subir imagen válida a Cloudinary', 201, 'POST /api/propiedades/:id/imagenes', () =>
    pedir('admin', 'POST', `/propiedades/${pid}/imagenes`, { form: archivo(imagenValida, 'casa.jpg', 'image/jpeg') }));
await caso('Imágenes', 'Galería pública', 200, 'GET /api/propiedades/:id/imagenes', () => pedir('nadie', 'GET', `/propiedades/${pid}/imagenes`));
await caso('Imágenes', 'Cambiar orden de imagen', 200, 'PUT /api/imagenes/:id', () => pedir('admin', 'PUT', `/imagenes/${subida.body?._id}`, { json: { orden: 0 } }));

//---------------- Mensajes ----------------
await caso('Mensajes', 'Mensaje con datos inválidos', 400, 'POST /api/mensajes', () => pedir('nadie', 'POST', '/mensajes', { json: { nombre: 'J', email: 'juan@', mensaje: 'hola' } }));
await caso('Mensajes', 'Mensaje correcto (visitante)', 201, 'POST /api/mensajes', () =>
    pedir('nadie', 'POST', '/mensajes', { json: { nombre: 'Juan Pérez', telefono: '492 123 4567', email: 'juan.perez@gmail.com', mensaje: 'Me interesa la casa de prueba, ¿siguen disponibles?', propiedad_id: pid } }));
const bandeja = await caso('Mensajes', 'Bandeja de mensajes (admin)', 200, 'GET /api/mensajes', () => pedir('admin', 'GET', '/mensajes?leido=false'));
const mid = Array.isArray(bandeja.body) ? bandeja.body[0]?._id : null;
await caso('Mensajes', 'Marcar mensaje como leído', 200, 'PUT /api/mensajes/:id', () => pedir('admin', 'PUT', `/mensajes/${mid}`, { json: { leido: true } }));
await caso('Mensajes', 'Eliminar mensaje', 200, 'DELETE /api/mensajes/:id', () => pedir('admin', 'DELETE', `/mensajes/${mid}`));

//---------------- Solicitudes de visita ----------------
await caso('Solicitudes', 'Solicitud sin sesión', 401, 'POST /api/solicitudes', () => pedir('nadie', 'POST', '/solicitudes', { json: {} }));
await caso('Solicitudes', 'Solicitud con datos inválidos', 400, 'POST /api/solicitudes (fecha pasada)', () =>
    pedir('user', 'POST', '/solicitudes', { json: { propiedades: [], fecha_visita: '2020-01-01', horario: 'noche', telefono: 'abc' } }));
const sol = await caso('Solicitudes', 'Solicitud correcta (usuario)', 201, 'POST /api/solicitudes', () =>
    pedir('user', 'POST', '/solicitudes', { json: { propiedades: [pid], fecha_visita: manana, horario: 'matutino', telefono: '492 555 0101', comentarios: 'Prueba automatizada' } }));
await caso('Solicitudes', 'Mis solicitudes (usuario)', 200, 'GET /api/solicitudes/mias', () => pedir('user', 'GET', '/solicitudes/mias'));
await caso('Solicitudes', 'Usuario regular intenta ver todas', 403, 'GET /api/solicitudes (rol user)', () => pedir('user', 'GET', '/solicitudes'));
await caso('Solicitudes', 'Todas las solicitudes (admin)', 200, 'GET /api/solicitudes', () => pedir('admin', 'GET', '/solicitudes'));
await caso('Solicitudes', 'Cambiar estatus a confirmada (admin)', 200, 'PUT /api/solicitudes/:id/estatus', () =>
    pedir('admin', 'PUT', `/solicitudes/${sol.body?._id}/estatus`, { json: { estatus: 'confirmada' } }));
await caso('Solicitudes', 'Cancelar solicitud ya confirmada', 400, 'PUT /api/solicitudes/:id/cancelar', () => pedir('user', 'PUT', `/solicitudes/${sol.body?._id}/cancelar`));

//---------------- Limpieza ----------------
await caso('Imágenes', 'Eliminar imagen (Cloudinary)', 200, 'DELETE /api/imagenes/:id', () => pedir('admin', 'DELETE', `/imagenes/${subida.body?._id}`));
await caso('Propiedades', 'Eliminar propiedad', 200, 'DELETE /api/propiedades/:id', () => pedir('admin', 'DELETE', `/propiedades/${pid}`));
await caso('Propiedades', 'Eliminar propiedad ya eliminada', 404, 'DELETE /api/propiedades/:id', () => pedir('admin', 'DELETE', `/propiedades/${pid}`));
await caso('Auth', 'Cerrar sesión', 200, 'POST /api/logout', () => pedir('admin', 'POST', '/logout'));
await caso('Auth', 'Perfil después de cerrar sesión', 401, 'GET /api/profile', () => pedir('admin', 'GET', '/profile'));

const ok = resultados.filter((r) => r.resultado === 'Correcto').length;
console.log(`\n${ok} de ${resultados.length} pruebas correctas`);
writeFileSync(new URL('./resultado-pruebas.json', import.meta.url), JSON.stringify({ fecha: new Date().toISOString(), base: BASE, admin: loginAdmin.body?.email, resultados }, null, 2));
console.log('Resultados guardados en pruebas/resultado-pruebas.json');
