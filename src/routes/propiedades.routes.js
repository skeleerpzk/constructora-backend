import { Router } from 'express';
import { authRequired } from '../middlewares/validateToken.js';
import { isAdmin } from '../middlewares/isAdmin.js';
import { validateSchema, validateQuery } from '../middlewares/validateSchema.js';
import { validateId } from '../middlewares/validateId.js';
import {
    getPropiedades,
    getPropiedad,
    createPropiedad,
    updatePropiedad,
    deletePropiedad
} from '../controllers/propiedades.controller.js';
import {
    propiedadSchema,
    updatePropiedadSchema,
    filtrosSchema
} from '../schemas/propiedad.schemas.js';

const router = Router();

//---------- Rutas públicas (portal del visitante) ----------

//Ruta para obtener el catálogo de propiedades con filtros
router.get('/propiedades', validateQuery(filtrosSchema), getPropiedades);

//Ruta para obtener el detalle de una propiedad por Id
router.get('/propiedades/:id', validateId, getPropiedad);

//---------- Rutas del administrador ----------

//Ruta para crear una propiedad
router.post('/propiedades', authRequired, isAdmin,
    validateSchema(propiedadSchema), createPropiedad);

//Ruta para actualizar una propiedad
router.put('/propiedades/:id', authRequired, isAdmin, validateId,
    validateSchema(updatePropiedadSchema), updatePropiedad);

//Ruta para eliminar una propiedad con sus imágenes
router.delete('/propiedades/:id', authRequired, isAdmin, validateId, deletePropiedad);

export default router;
