import Imagen from '../models/imagen.models.js';
import Propiedad from '../models/propiedad.models.js';
import { deleteFromCloudinary } from '../libs/cloudinary.js';

//Middleware que verifica que la propiedad exista ANTES de subir la imagen a Cloudinary,
//así no quedan imágenes huérfanas en Cloudinary
export const propiedadExiste = async (req, res, next) => {
    try {
        const propiedad = await Propiedad.exists({ _id: req.params.id });
        if (!propiedad)
            return res.status(404)
                .json({ message: ['Propiedad no encontrada'] });
        next();
    } catch (error) {
        console.log(error);
        res.status(500)
            .json({ message: ['Error al buscar la propiedad'] });
    }
}; //Fin de propiedadExiste

//Función para obtener la galería de una propiedad (pública)
export const getImagenes = async (req, res) => {
    try {
        const imagenes = await Imagen.find({ propiedad_id: req.params.id })
            .sort({ orden: 1, createdAt: 1 })
            .select('url orden propiedad_id');
        res.json(imagenes);
    } catch (error) {
        console.log(error);
        res.status(500)
            .json({ message: ['Error al obtener las imágenes'] });
    }
}; //Fin de getImagenes

//Función para agregar una imagen a la galería de una propiedad (administrador)
//La imagen ya fue validada y subida a Cloudinary por el middleware uploadToCloudinary
export const createImagen = async (req, res) => {
    try {
        //La nueva imagen se agrega al final de la galería
        const totalImagenes = await Imagen.countDocuments({ propiedad_id: req.params.id });

        const newImagen = new Imagen({
            propiedad_id: req.params.id,
            url: req.image.url, //url de Cloudinary
            public_id: req.image.public_id,
            orden: totalImagenes
        });
        const savedImagen = await newImagen.save();
        res.status(201).json(savedImagen);
    } catch (error) {
        console.log(error);
        //Si no se pudo guardar en la bd, borramos la imagen de Cloudinary
        if (req.image) await deleteFromCloudinary(req.image.public_id).catch(() => {});
        res.status(500)
            .json({ message: ['Error al guardar la imagen'] });
    }
}; //Fin de createImagen

//Función para cambiar el orden de una imagen en la galería (administrador)
export const updateImagen = async (req, res) => {
    try {
        const updatedImagen = await Imagen.findByIdAndUpdate(
            req.params.id,
            { orden: req.body.orden },
            { new: true }
        );

        if (!updatedImagen)
            return res.status(404)
                .json({ message: ['Imagen no encontrada'] });

        res.json(updatedImagen);
    } catch (error) {
        console.log(error);
        res.status(500)
            .json({ message: ['Error al actualizar la imagen'] });
    }
}; //Fin de updateImagen

//Función para eliminar una imagen de la galería (administrador)
export const deleteImagen = async (req, res) => {
    try {
        const imagen = await Imagen.findById(req.params.id);
        if (!imagen)
            return res.status(404)
                .json({ message: ['Imagen no encontrada'] });

        //Primero se elimina de Cloudinary y después de la base de datos
        const eliminada = await deleteFromCloudinary(imagen.public_id);
        if (!eliminada)
            return res.status(500)
                .json({ message: ['Error al eliminar la imagen de Cloudinary'] });

        await Imagen.findByIdAndDelete(imagen._id);
        res.json({ message: ['Imagen eliminada'], id: imagen._id });
    } catch (error) {
        console.log(error);
        res.status(500)
            .json({ message: ['Error al eliminar la imagen'] });
    }
}; //Fin de deleteImagen
