import Propiedad from '../models/propiedad.models.js';
import Imagen from '../models/imagen.models.js';
import { deleteFromCloudinary } from '../libs/cloudinary.js';

//Escapa caracteres especiales para usar el texto del usuario dentro de una expresión regular
//(evita que alguien envíe un patrón malicioso en el filtro de ubicación)
const escapeRegex = (texto) => texto.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

//Función para obtener el catálogo de propiedades (pública, con filtros)
export const getPropiedades = async (req, res) => {
    try {
        const { tipo, precioMin, precioMax, ubicacion, estatus, pagina, limite } = req.filtros;

        //Armamos el filtro de búsqueda con los parámetros recibidos
        const filtro = {};
        if (estatus !== 'todas') filtro.estatus = estatus;
        if (tipo) filtro.tipo = tipo;
        if (precioMin !== undefined || precioMax !== undefined) {
            filtro.precio = {};
            if (precioMin !== undefined) filtro.precio.$gte = precioMin;
            if (precioMax !== undefined) filtro.precio.$lte = precioMax;
        }
        if (ubicacion) filtro.direccion = { $regex: escapeRegex(ubicacion), $options: 'i' };

        const total = await Propiedad.countDocuments(filtro);
        const propiedades = await Propiedad.find(filtro)
            .sort({ createdAt: -1 })
            .skip((pagina - 1) * limite)
            .limit(limite)
            .lean();

        //Obtenemos la imagen principal (la de menor orden) de cada propiedad
        const ids = propiedades.map((p) => p._id);
        const imagenes = await Imagen.find({ propiedad_id: { $in: ids } })
            .sort({ orden: 1, createdAt: 1 })
            .lean();

        const resultado = propiedades.map((p) => {
            const principal = imagenes.find((img) => img.propiedad_id.equals(p._id));
            return { ...p, imagen_principal: principal ? principal.url : null };
        });

        res.json({
            total,
            pagina,
            limite,
            propiedades: resultado
        });
    } catch (error) {
        console.log(error);
        res.status(500)
            .json({ message: ['Error al obtener las propiedades'] });
    }
}; //Fin de getPropiedades

//Función para obtener el detalle de una propiedad con su galería (pública)
export const getPropiedad = async (req, res) => {
    try {
        const propiedad = await Propiedad.findById(req.params.id).lean();

        if (!propiedad) //No se encontró la propiedad
            return res.status(404)
                .json({ message: ['Propiedad no encontrada'] });

        const imagenes = await Imagen.find({ propiedad_id: propiedad._id })
            .sort({ orden: 1, createdAt: 1 })
            .select('url orden')
            .lean();

        res.json({ ...propiedad, imagenes });
    } catch (error) {
        console.log(error);
        res.status(500)
            .json({ message: ['Error al obtener la propiedad'] });
    }
}; //Fin de getPropiedad

//Función para crear una propiedad (administrador)
export const createPropiedad = async (req, res) => {
    try {
        const newPropiedad = new Propiedad({
            ...req.body, //Datos ya validados por propiedadSchema
            creado_por: req.user.id //Id del administrador que inició sesión
        });
        const savedPropiedad = await newPropiedad.save();
        res.status(201).json(savedPropiedad);
    } catch (error) {
        console.log(error);
        res.status(500)
            .json({ message: ['Error al crear la propiedad'] });
    }
}; //Fin de createPropiedad

//Función para actualizar una propiedad (administrador)
export const updatePropiedad = async (req, res) => {
    try {
        //{new: true} regresa la propiedad ya actualizada
        //runValidators aplica las reglas del modelo también al actualizar
        const updatedPropiedad = await Propiedad.findByIdAndUpdate(
            req.params.id,
            req.body,
            { new: true, runValidators: true }
        );

        if (!updatedPropiedad) //No se encontró la propiedad
            return res.status(404)
                .json({ message: ['Propiedad no encontrada'] });

        res.json(updatedPropiedad);
    } catch (error) {
        console.log(error);
        res.status(500)
            .json({ message: ['Error al actualizar la propiedad'] });
    }
}; //Fin de updatePropiedad

//Función para eliminar una propiedad con todas sus imágenes (administrador)
export const deletePropiedad = async (req, res) => {
    try {
        //Verificamos que la propiedad exista antes de eliminarla
        const propiedad = await Propiedad.findById(req.params.id);
        if (!propiedad)
            return res.status(404)
                .json({ message: ['Propiedad no encontrada'] });

        //Primero eliminamos las imágenes de Cloudinary
        const imagenes = await Imagen.find({ propiedad_id: propiedad._id });
        const resultados = await Promise.all(
            imagenes.map((img) => deleteFromCloudinary(img.public_id))
        );

        if (resultados.includes(false)) //Si alguna imagen no se pudo borrar, no borramos la propiedad
            return res.status(500)
                .json({ message: ['Error al eliminar las imágenes de la propiedad'] });

        //Después eliminamos los registros de la base de datos
        await Imagen.deleteMany({ propiedad_id: propiedad._id });
        await Propiedad.findByIdAndDelete(propiedad._id);

        res.json({
            message: ['Propiedad eliminada'],
            id: propiedad._id,
            imagenesEliminadas: imagenes.length
        });
    } catch (error) {
        console.log(error);
        res.status(500)
            .json({ message: ['Error al eliminar la propiedad'] });
    }
}; //Fin de deletePropiedad
