import { Router } from 'express';
import { authRequired } from '../middlewares/validateToken.js';
import { isAdmin } from '../middlewares/isAdmin.js';
import { validateSchema } from '../middlewares/validateSchema.js';
import { validateId } from '../middlewares/validateId.js';
import { uploadToCloudinary } from '../middlewares/uploadImage.js';
import {
    propiedadExiste,
    getImagenes,
    createImagen,
    updateImagen,
    deleteImagen
} from '../controllers/imagenes.controller.js';
import { updateImagenSchema } from '../schemas/imagen.schemas.js';

const router = Router();

//Ruta pública para obtener la galería de una propiedad
router.get('/propiedades/:id/imagenes', validateId, getImagenes);

//Ruta para agregar una imagen a una propiedad
//Flujo: 1) sesión iniciada  2) rol administrador  3) id válido
//       4) la propiedad existe  5) se valida y sube la imagen a Cloudinary  6) se guarda en la bd
router.post('/propiedades/:id/imagenes', authRequired, isAdmin, validateId,
    propiedadExiste, uploadToCloudinary, createImagen);

//Ruta para cambiar el orden de una imagen
router.put('/imagenes/:id', authRequired, isAdmin, validateId,
    validateSchema(updateImagenSchema), updateImagen);

//Ruta para eliminar una imagen
router.delete('/imagenes/:id', authRequired, isAdmin, validateId, deleteImagen);

export default router;
