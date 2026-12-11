import User from '../models/user.models.js';
import Role from '../models/role.models.js';
import bcryptjs from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { createAccessToken } from '../libs/jwt.js';
import { cookieOptions } from '../libs/cookieOptions.js';
import { TOKEN_SECRET, ROLE_ADMIN, ROLE_USER } from '../config.js';

//Hash falso para comparar cuando el correo no existe, así la respuesta tarda
//lo mismo y no se puede adivinar qué correos están registrados
const HASH_FALSO = '$2b$10$wvfc3cHS/KBMwMQjPOGCjua3AIc42Vh7Fjky9czrWNwuawbbP7pU6';

//Regresa los datos públicos de un usuario (nunca el password)
const datosUsuario = (user, roleName) => ({
    id: user._id,
    nombre: user.nombre,
    email: user.email,
    rol: roleName,
    isAdmin: roleName === ROLE_ADMIN
});

//Función para registrar un usuario regular desde el portal
export const register = async (req, res) => {
    const { nombre, email, password } = req.body;

    try {
        //Validamos que el email no esté registrado en la base de datos
        const userFound = await User.findOne({ email });
        if (userFound)
            return res.status(400)
                .json({ message: ['El email ya está registrado'] });

        //Buscamos el rol de usuario regular
        const role = await Role.findOne({ role: ROLE_USER });
        if (!role)
            return res.status(400)
                .json({ message: ['El rol para el usuario no está definido'] });

        //Encriptamos el password antes de guardarlo
        const passwordHash = await bcryptjs.hash(password, 10);

        const newUser = new User({
            nombre,
            email,
            password: passwordHash,
            role: role._id //Todos los registros son usuarios regulares
        });
        const userSaved = await newUser.save();

        //Generamos el token y la cookie de inicio de sesión
        const token = await createAccessToken({ id: userSaved._id });
        res.cookie('token', token, cookieOptions);

        res.status(201).json(datosUsuario(userSaved, role.role));
    } catch (error) {
        console.log(error);
        res.status(500)
            .json({ message: ['Error al registrar usuario'] });
    }
}; //Fin de register

//Función para iniciar sesión (administradores y usuarios regulares)
export const login = async (req, res) => {
    const { email, password } = req.body;

    try {
        const userFound = await User.findOne({ email });

        const isMatch = await bcryptjs.compare(password, userFound ? userFound.password : HASH_FALSO);

        //Mismo mensaje para "no existe" y "password incorrecto"
        if (!userFound || !isMatch)
            return res.status(401)
                .json({ message: ['Email o contraseña incorrectos'] });

        //Obtenemos el rol del usuario, para saber si es administrador
        const role = await Role.findById(userFound.role);
        if (!role)
            return res.status(400)
                .json({ message: ['El rol para el usuario no está definido'] });

        const token = await createAccessToken({ id: userFound._id });
        res.cookie('token', token, cookieOptions);
        res.json(datosUsuario(userFound, role.role));
    } catch (error) {
        console.log(error);
        res.status(500)
            .json({ message: ['Error al iniciar sesión'] });
    }
}; //Fin de login

//Función para cerrar sesión
export const logout = (req, res) => {
    res.cookie('token', '', {
        ...cookieOptions,
        maxAge: undefined,
        expires: new Date(0) //La cookie expira inmediatamente
    });
    return res.sendStatus(200);
}; //Fin de logout

//Función para obtener el perfil del usuario que inició sesión
export const profile = async (req, res) => {
    try {
        const userFound = await User.findById(req.user.id).populate('role');

        if (!userFound)
            return res.status(404)
                .json({ message: ['Usuario no encontrado'] });

        return res.json({
            ...datosUsuario(userFound, userFound.role?.role),
            createdAt: userFound.createdAt,
            updatedAt: userFound.updatedAt
        });
    } catch (error) {
        console.log(error);
        res.status(500)
            .json({ message: ['Error al obtener el perfil'] });
    }
}; //Fin de profile

//Función para verificar el token cuando el FrontEnd se recarga.
//Si la cookie es válida regresa los datos del usuario para restaurar la sesión.
export const verifyToken = async (req, res) => {
    const { token } = req.cookies;
    if (!token)
        return res.status(401)
            .json({ message: ['No autorizado'] });

    jwt.verify(token, TOKEN_SECRET, async (err, user) => {
        if (err)
            return res.status(401)
                .json({ message: ['No autorizado'] });

        try {
            const userFound = await User.findById(user.id).populate('role');
            if (!userFound)
                return res.status(401)
                    .json({ message: ['No autorizado'] });

            return res.json(datosUsuario(userFound, userFound.role?.role));
        } catch (error) {
            console.log(error);
            return res.status(500)
                .json({ message: ['Error al verificar la sesión'] });
        }
    });
}; //Fin de verifyToken
