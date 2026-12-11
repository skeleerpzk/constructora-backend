//Configuraciones globales que se pueden utilizar en toda la app.
//Los valores se leen del archivo .env (o de las variables de entorno de Render)
//para no dejar datos sensibles en el código.
export const PORT = process.env.PORT || 4000;
export const MONGODB_URL = process.env.MONGODB_URL || 'mongodb://127.0.0.1/constructora_clase';
export const TOKEN_SECRET = process.env.TOKEN_SECRET;
export const ENVIRONMENT = process.env.ENVIRONMENT || 'local';
export const BASE_URL_BACKEND = process.env.BASE_URL_BACKEND || 'http://localhost:4000';
export const BASE_URL_FRONTEND = process.env.BASE_URL_FRONTEND || 'http://localhost:5173';
export const ROLE_ADMIN = process.env.SETUP_ROLE_ADMIN || 'admin';
export const ROLE_USER = process.env.SETUP_ROLE_USER || 'user';

if (!TOKEN_SECRET)
    throw new Error('Falta la variable de entorno TOKEN_SECRET');
