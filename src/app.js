import express from 'express';
import morgan from 'morgan';
import cookieParser from 'cookie-parser';
import cors from 'cors';
import helmet from 'helmet';
import { rateLimit } from 'express-rate-limit';
import { sanitizeMongoInput } from 'express-v5-mongo-sanitize';
import { BASE_URL_BACKEND, BASE_URL_FRONTEND, ENVIRONMENT } from './config.js';

//Importamos las rutas de cada módulo
import authRoutes from './routes/auth.routes.js';
import propiedadesRoutes from './routes/propiedades.routes.js';
import imagenesRoutes from './routes/imagenes.routes.js';
import mensajesRoutes from './routes/mensajes.routes.js';
import solicitudesRoutes from './routes/solicitudes.routes.js';

const app = express();

//En Render el servidor está detrás de un proxy; esto permite obtener la IP real
//del cliente para que el limitador de peticiones funcione correctamente
if (ENVIRONMENT !== 'local') app.set('trust proxy', 1);

//Ocultamos la cabecera que indica que el servidor usa Express
app.disable('x-powered-by');

//Protección de cabeceras HTTP con helmet
app.use(helmet({ //Protege las aplicaciones web de ataques como XSS
    strictTransportSecurity: {
        maxAge: 31536000, //Durante el próximo año el navegador solo permite conexiones por https
        includeSubDomains: true //Misma política para los subdominios
    },
    contentSecurityPolicy: {
        directives: {
            defaultSrc: ["'self'"], //Todo lo que no tenga una directiva propia solo se carga del propio dominio
            scriptSrc: ["'self'"], //Bloquea los <scripts> que vengan de otros dominios
            objectSrc: ["'none'"], //Prohíbe <object> o <embed> para plugins antiguos
            baseUri: ["'self'"], //Impide que se inyecte una etiqueta <base>
            frameAncestors: ["'none'"] //Para prevenir ataques de clickjacking con <iframe>
        }
    },
    frameguard: { action: 'deny' }, //X-Frame-Options: protección antigua contra clickjacking
    noSniff: true, //X-Content-Type-Options: evita que una imagen se ejecute como script
    referrerPolicy: { policy: 'strict-origin-when-cross-origin' }
}));

//No permitir el uso de cámara, micrófono y geolocalización
app.use((req, res, next) => {
    res.setHeader('Permissions-Policy', 'camera=(), microphone=(), geolocation=()');
    next();
});

app.use(morgan('dev')); //Imprime a consola las peticiones
app.use(express.json({ limit: '100kb' })); //Convierte las peticiones a JSON (con tamaño máximo)
app.use(sanitizeMongoInput); //Sanitiza las peticiones para evitar inyección NoSQL en MongoDB
app.use(cookieParser()); //Convierte las cookies en un objeto JSON

//Las peticiones externas solo se permiten desde el FrontEnd (y el BackEnd para pruebas)
app.use(cors({
    origin: [BASE_URL_FRONTEND, BASE_URL_BACKEND],
    methods: ['GET', 'POST', 'PUT', 'DELETE'],
    allowedHeaders: ['Content-Type'],
    credentials: true
}));

app.use(express.urlencoded({ extended: false }));

//Configuración para prevenir múltiples peticiones al backend
const scanLimiter = rateLimit({
    windowMs: 15 * 60 * 1000, //15 minutos
    max: 300, //Máximo 300 peticiones por IP en la ventana
    message: { message: ['Demasiadas peticiones, intente más tarde'] },
    standardHeaders: true, //Devuelve los headers RateLimit-*
    legacyHeaders: false
});
app.use('/api', scanLimiter);

//Límite más estricto para el login: 10 intentos fallidos cada 15 minutos (fuerza bruta)
const loginLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 10,
    skipSuccessfulRequests: true, //Solo cuentan los intentos fallidos
    message: { message: ['Demasiados intentos de inicio de sesión, intente en 15 minutos'] },
    standardHeaders: true,
    legacyHeaders: false
});
app.use('/api/login', loginLimiter);

//Ruta de inicio del API/REST
app.get('/', (req, res) => {
    res.json({ message: 'API REST - Sitio Web de la Constructora' });
});

//Ruta que usa Render para monitorear si el servidor está en ejecución
app.get('/health', (req, res) => {
    res.status(200).json({ status: 'ok' });
});

//Indicamos al servidor que utilice las rutas, todas inician con /api
app.use('/api', authRoutes);
app.use('/api', propiedadesRoutes);
app.use('/api', imagenesRoutes);
app.use('/api', mensajesRoutes);
app.use('/api', solicitudesRoutes);

//Ruta no encontrada
app.use((req, res) => {
    res.status(404).json({ message: ['Ruta no encontrada'] });
});

//Manejador general de errores (por ejemplo, un JSON mal formado o muy grande)
app.use((err, req, res, next) => {
    if (err.type === 'entity.parse.failed')
        return res.status(400).json({ message: ['El cuerpo de la petición no es un JSON válido'] });
    if (err.type === 'entity.too.large')
        return res.status(413).json({ message: ['El cuerpo de la petición es demasiado grande'] });
    console.log(err);
    res.status(500).json({ message: ['Error interno del servidor'] });
});

export default app;
