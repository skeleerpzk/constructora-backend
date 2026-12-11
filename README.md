# Constructora — BackEnd (API REST)

API REST del sitio web de la constructora: catálogo de propiedades, galería de imágenes en Cloudinary, formulario de contacto, solicitudes de visita y panel de administración.

**Tecnologías:** Node.js, Express 5, MongoDB (Mongoose), JWT en cookie httpOnly, bcryptjs, Zod, Cloudinary, Multer, Sharp, Helmet, express-rate-limit, express-v5-mongo-sanitize.

Proyecto final de **Aseguramiento de Aplicaciones Web** — Oscar Adrián Núñez Castañón.

## Ejecutar localmente

1. Tener Node.js 20 o superior y MongoDB corriendo.
2. Copiar `.env.example` como `.env` y llenar los valores (Cloudinary y `TOKEN_SECRET`).
3. Instalar y preparar:

```bash
npm install
npm run setup   # crea los roles (admin, user) y el administrador del .env
npm run dev     # servidor en http://localhost:4000
```

## Scripts

| Comando | Uso |
|---|---|
| `npm run dev` | Servidor con nodemon |
| `npm start` | Servidor en producción (Render) |
| `npm run setup` | Crea roles y usuario administrador |
| `node pruebas/pruebas.js` | Pruebas automáticas del API (requiere el servidor corriendo) |
| `node ataques/brute-force.js` | Prueba de fuerza bruta contra el login (rate limit) |
| `node ataques/testAttack.js` | Prueba de inyección NoSQL en el login |

## Variables de entorno

| Variable | Descripción |
|---|---|
| `PORT` | Puerto del servidor (Render lo asigna solo) |
| `ENVIRONMENT` | `local` o `production` (cambia las opciones de la cookie) |
| `BASE_URL_BACKEND` / `BASE_URL_FRONTEND` | URLs permitidas por CORS |
| `MONGODB_URL` | Conexión a MongoDB local o Atlas |
| `TOKEN_SECRET` | Llave para firmar los JWT |
| `SETUP_ROLE_ADMIN` / `SETUP_ROLE_USER` | Nombres de los roles |
| `SETUP_ADMIN_USERNAME` / `SETUP_ADMIN_EMAIL` / `SETUP_ADMIN_PWD` | Administrador inicial |
| `CLOUDINARY_CLOUD_NAME` / `CLOUDINARY_API_KEY` / `CLOUDINARY_API_SECRET` | Credenciales de Cloudinary |

## Despliegue en Render (Web Service)

- **Build Command:** `npm install`
- **Start Command:** `npm run setup; npm start` la primera vez; después solo `npm start`
- **Health Check Path:** `/health`
- Agregar todas las variables de entorno con `ENVIRONMENT=production` y `MONGODB_URL` de Atlas.

## Rutas principales

| Método | Ruta | Acceso |
|---|---|---|
| POST | `/api/register`, `/api/login`, `/api/logout` | Público |
| GET | `/api/verify`, `/api/profile` | Sesión |
| GET | `/api/propiedades`, `/api/propiedades/:id`, `/api/propiedades/:id/imagenes` | Público |
| POST/PUT/DELETE | `/api/propiedades[/:id]`, `/api/propiedades/:id/imagenes`, `/api/imagenes/:id` | Admin |
| POST | `/api/mensajes` | Público |
| GET/PUT/DELETE | `/api/mensajes[/:id]` | Admin |
| POST / GET | `/api/solicitudes`, `/api/solicitudes/mias`, `/api/solicitudes/:id/cancelar` | Sesión |
| GET / PUT | `/api/solicitudes`, `/api/solicitudes/:id/estatus` | Admin |
