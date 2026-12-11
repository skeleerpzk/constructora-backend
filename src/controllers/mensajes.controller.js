import Mensaje from '../models/mensaje.models.js';
import Propiedad from '../models/propiedad.models.js';

//Función para enviar un mensaje desde el formulario de contacto (pública)
export const createMensaje = async (req, res) => {
    try {
        //Si el mensaje viene de la ficha de una propiedad, verificamos que exista
        if (req.body.propiedad_id) {
            const propiedad = await Propiedad.exists({ _id: req.body.propiedad_id });
            if (!propiedad)
                return res.status(404)
                    .json({ message: ['La propiedad indicada no existe'] });
        }

        const newMensaje = new Mensaje(req.body);
        await newMensaje.save();

        //Al visitante solo se le confirma la recepción, sin regresar datos de la bd
        res.status(201)
            .json({ message: ['Mensaje enviado correctamente. Nos pondremos en contacto contigo.'] });
    } catch (error) {
        console.log(error);
        res.status(500)
            .json({ message: ['Error al enviar el mensaje'] });
    }
}; //Fin de createMensaje

//Función para consultar la bandeja de mensajes (administrador)
export const getMensajes = async (req, res) => {
    try {
        //Filtro opcional: ?leido=true o ?leido=false
        const filtro = {};
        if (req.query.leido === 'true') filtro.leido = true;
        if (req.query.leido === 'false') filtro.leido = false;

        const mensajes = await Mensaje.find(filtro)
            .sort({ fecha: -1 }) //Los más recientes primero
            .populate('propiedad_id', 'titulo');
        res.json(mensajes);
    } catch (error) {
        console.log(error);
        res.status(500)
            .json({ message: ['Error al obtener los mensajes'] });
    }
}; //Fin de getMensajes

//Función para obtener un mensaje por id (administrador)
export const getMensaje = async (req, res) => {
    try {
        const mensaje = await Mensaje.findById(req.params.id)
            .populate('propiedad_id', 'titulo');

        if (!mensaje)
            return res.status(404)
                .json({ message: ['Mensaje no encontrado'] });

        res.json(mensaje);
    } catch (error) {
        console.log(error);
        res.status(500)
            .json({ message: ['Error al obtener el mensaje'] });
    }
}; //Fin de getMensaje

//Función para marcar un mensaje como leído o no leído (administrador)
export const updateMensaje = async (req, res) => {
    try {
        const updatedMensaje = await Mensaje.findByIdAndUpdate(
            req.params.id,
            { leido: req.body.leido },
            { new: true }
        );

        if (!updatedMensaje)
            return res.status(404)
                .json({ message: ['Mensaje no encontrado'] });

        res.json(updatedMensaje);
    } catch (error) {
        console.log(error);
        res.status(500)
            .json({ message: ['Error al actualizar el mensaje'] });
    }
}; //Fin de updateMensaje

//Función para eliminar un mensaje (administrador)
export const deleteMensaje = async (req, res) => {
    try {
        const deletedMensaje = await Mensaje.findByIdAndDelete(req.params.id);

        if (!deletedMensaje)
            return res.status(404)
                .json({ message: ['Mensaje no encontrado'] });

        res.json({ message: ['Mensaje eliminado'], id: deletedMensaje._id });
    } catch (error) {
        console.log(error);
        res.status(500)
            .json({ message: ['Error al eliminar el mensaje'] });
    }
}; //Fin de deleteMensaje
