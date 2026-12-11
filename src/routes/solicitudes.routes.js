import { Router } from 'express';
import { authRequired } from '../middlewares/validateToken.js';
import { isAdmin } from '../middlewares/isAdmin.js';
import { validateSchema } from '../middlewares/validateSchema.js';
import { validateId } from '../middlewares/validateId.js';
import {
    createSolicitud,
    getMisSolicitudes,
    cancelarSolicitud,
    getSolicitudes,
    updateEstatusSolicitud
} from '../controllers/solicitudes.controller.js';
import { solicitudSchema, estatusSolicitudSchema } from '../schemas/solicitud.schemas.js';

const router = Router();

//---------- Rutas del usuario (sesión iniciada) ----------
router.post('/solicitudes', authRequired, validateSchema(solicitudSchema), createSolicitud);
router.get('/solicitudes/mias', authRequired, getMisSolicitudes);
router.put('/solicitudes/:id/cancelar', authRequired, validateId, cancelarSolicitud);

//---------- Rutas del administrador ----------
router.get('/solicitudes', authRequired, isAdmin, getSolicitudes);
router.put('/solicitudes/:id/estatus', authRequired, isAdmin, validateId,
    validateSchema(estatusSolicitudSchema), updateEstatusSolicitud);

export default router;
