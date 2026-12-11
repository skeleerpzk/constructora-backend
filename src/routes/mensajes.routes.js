import { Router } from 'express';
import { authRequired } from '../middlewares/validateToken.js';
import { isAdmin } from '../middlewares/isAdmin.js';
import { validateSchema } from '../middlewares/validateSchema.js';
import { validateId } from '../middlewares/validateId.js';
import {
    createMensaje,
    getMensajes,
    getMensaje,
    updateMensaje,
    deleteMensaje
} from '../controllers/mensajes.controller.js';
import { mensajeSchema, updateMensajeSchema } from '../schemas/mensaje.schemas.js';

const router = Router();

//Ruta pública para enviar un mensaje desde el formulario de contacto
router.post('/mensajes', validateSchema(mensajeSchema), createMensaje);

//Rutas del administrador para la bandeja de mensajes
router.get('/mensajes', authRequired, isAdmin, getMensajes);
router.get('/mensajes/:id', authRequired, isAdmin, validateId, getMensaje);
router.put('/mensajes/:id', authRequired, isAdmin, validateId,
    validateSchema(updateMensajeSchema), updateMensaje);
router.delete('/mensajes/:id', authRequired, isAdmin, validateId, deleteMensaje);

export default router;
