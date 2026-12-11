//dotenv se importa primero para que las variables del archivo .env
//estén disponibles antes de cargar config.js y cloudinary
import 'dotenv/config';
import { v2 as cloudinary } from 'cloudinary';
import app from './app.js';
import { connectDB } from './db.js';
import { PORT } from './config.js';

//Configuramos la conexión a Cloudinary mediante variables de ambiente
cloudinary.config({
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
    api_key: process.env.CLOUDINARY_API_KEY,
    api_secret: process.env.CLOUDINARY_API_SECRET
});

connectDB();
app.listen(PORT);
console.log(`Servidor corriendo en el puerto ${PORT}`);
