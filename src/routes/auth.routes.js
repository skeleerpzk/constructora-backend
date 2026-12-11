import { Router } from 'express';
import { login, register, logout, profile, verifyToken } from '../controllers/auth.controller.js';
import { authRequired } from '../middlewares/validateToken.js';
import { validateSchema } from '../middlewares/validateSchema.js';
import { loginSchema, registerSchema } from '../schemas/auth.schemas.js';

const router = Router();

//Ruta para registrar usuarios regulares
router.post('/register', validateSchema(registerSchema), register);

//Ruta para iniciar sesión
router.post('/login', validateSchema(loginSchema), login);

//Ruta para cerrar sesión
router.post('/logout', logout);

//Ruta para verificar el token al recargar el FrontEnd
router.get('/verify', verifyToken);

//Ruta para obtener el perfil del usuario
router.get('/profile', authRequired, profile);

export default router;
