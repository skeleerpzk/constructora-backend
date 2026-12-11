import User from '../models/user.models.js';
import Role from '../models/role.models.js';
import { ROLE_ADMIN } from '../config.js';

//Middleware que valida que el usuario que inició sesión sea administrador.
//Se ejecuta después de authRequired y consulta el rol en la base de datos,
//así, si a un usuario se le quita el rol, pierde el acceso aunque su token siga vigente.
export const isAdmin = async (req, res, next) => {
    try {
        const userFound = await User.findById(req.user.id);

        if (!userFound) //No se encontró el ID del usuario en la BD
            return res.status(401)
                .json({ message: ['No autorizado, usuario no encontrado'] });

        //Obtenemos el rol del usuario que inició sesión
        const role = await Role.findById(userFound.role);
        if (!role) //No se encuentra el rol del usuario
            return res.status(401)
                .json({ message: ['No autorizado, el rol para el usuario no está definido'] });

        if (role.role != ROLE_ADMIN)
            return res.status(403)
                .json({ message: ['Acceso permitido solo para administradores'] });

        next();
    } catch (error) {
        console.log(error);
        return res.status(401)
            .json({ message: ['No autorizado'] });
    }
}; //Fin de isAdmin
