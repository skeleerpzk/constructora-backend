//Script de inicialización: crea los roles y el usuario administrador por defecto.
//Se ejecuta con: npm run setup
import 'dotenv/config';
import mongoose from 'mongoose';
import bcryptjs from 'bcryptjs';
import Role from '../models/role.models.js';
import User from '../models/user.models.js';
import { connectDB } from '../db.js';

export const initializeSetup = async () => {
    try {
        //Configuramos la lectura de variables de entorno
        const roleAdmin = process.env.SETUP_ROLE_ADMIN;
        const roleUser = process.env.SETUP_ROLE_USER;

        if (!roleAdmin || !roleUser)
            throw new Error('Faltan SETUP_ROLE_ADMIN o SETUP_ROLE_USER en el archivo .env');

        //Buscamos si existen los roles creados en la base de datos
        const countRoles = await Role.estimatedDocumentCount();

        //Si countRoles es cero, significa que no hay roles creados
        if (countRoles == 0) {
            console.log('Creando roles de usuarios');
            await Promise.all([
                new Role({ role: roleUser }).save(),
                new Role({ role: roleAdmin }).save()
            ]);
        } //Fin de if(countRoles)

        //Importamos los datos del usuario administrador definidos en .env
        const setupAdminName = process.env.SETUP_ADMIN_USERNAME;
        const setupPwd = process.env.SETUP_ADMIN_PWD;
        const setupEmail = process.env.SETUP_ADMIN_EMAIL;

        if (!setupAdminName || !setupPwd || !setupEmail)
            throw new Error('Faltan los datos del administrador (SETUP_ADMIN_*) en el archivo .env');

        //Buscamos si existe el usuario admin
        const userAdmin = await User.findOne({ email: setupEmail.toLowerCase() });
        if (userAdmin == null) { //No existe un usuario administrador
            //Se crea un usuario admin tomando las variables de ambiente
            console.log('Creando un usuario admin');
            const roleAdminDB = await Role.findOne({ role: roleAdmin });
            const passwordAdmin = await bcryptjs.hash(setupPwd, 10);
            const newUserAdmin = new User({
                nombre: setupAdminName,
                email: setupEmail,
                password: passwordAdmin,
                role: roleAdminDB._id
            });
            await newUserAdmin.save();
        } //Fin de if(userAdmin == null)

        console.log('Roles y admin inicializados...');
        await mongoose.disconnect();
        process.exit(0);
    } catch (error) {
        console.log(error.message);
        console.log('Error al inicializar los roles de usuario');
        await mongoose.disconnect();
        process.exit(1);
    }
}; //Fin de initializeSetup

await connectDB();
initializeSetup();
