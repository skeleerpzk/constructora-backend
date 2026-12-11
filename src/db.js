import mongoose from 'mongoose';
import { MONGODB_URL } from './config.js';

//Conexión a la base de datos (local o MongoDB Atlas)
//No se imprime la URL porque incluye el usuario y la contraseña de Atlas
export const connectDB = async () => {
    try {
        await mongoose.connect(MONGODB_URL);
        console.log('Base de datos conectada');
    } catch (error) {
        console.log('Error al conectar a la base de datos');
        console.log(error.message);
    }
};
