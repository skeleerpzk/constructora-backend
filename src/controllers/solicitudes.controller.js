import Solicitud from '../models/solicitud.models.js';
import Propiedad from '../models/propiedad.models.js';

//Función para crear una solicitud de visita (usuario con sesión iniciada)
export const createSolicitud = async (req, res) => {
    try {
        const { propiedades, fecha_visita, horario, telefono, comentarios } = req.body;

        //Verificamos que todas las propiedades existan y estén disponibles
        const encontradas = await Propiedad.find({ _id: { $in: propiedades } })
            .select('titulo precio estatus');

        if (encontradas.length !== propiedades.length)
            return res.status(404)
                .json({ message: ['Alguna de las propiedades seleccionadas ya no existe'] });

        const vendidas = encontradas.filter((p) => p.estatus !== 'disponible');
        if (vendidas.length > 0)
            return res.status(400)
                .json({ message: vendidas.map((p) => `La propiedad "${p.titulo}" ya no está disponible`) });

        const newSolicitud = new Solicitud({
            usuario: req.user.id, //Se toma del token, no del body
            propiedades: encontradas.map((p) => ({ propiedad: p._id, titulo: p.titulo, precio: p.precio })),
            fecha_visita: new Date(fecha_visita + 'T12:00:00'),
            horario,
            telefono,
            comentarios
        });
        const savedSolicitud = await newSolicitud.save();
        res.status(201).json(savedSolicitud);
    } catch (error) {
        console.log(error);
        res.status(500)
            .json({ message: ['Error al crear la solicitud'] });
    }
}; //Fin de createSolicitud

//Función para que el usuario consulte sus propias solicitudes
export const getMisSolicitudes = async (req, res) => {
    try {
        const solicitudes = await Solicitud.find({ usuario: req.user.id })
            .sort({ createdAt: -1 });
        res.json(solicitudes);
    } catch (error) {
        console.log(error);
        res.status(500)
            .json({ message: ['Error al obtener las solicitudes'] });
    }
}; //Fin de getMisSolicitudes

//Función para que el usuario cancele una de sus solicitudes (solo si está pendiente)
export const cancelarSolicitud = async (req, res) => {
    try {
        //Se busca por id Y por usuario, así nadie puede cancelar solicitudes de otros
        const solicitud = await Solicitud.findOne({ _id: req.params.id, usuario: req.user.id });

        if (!solicitud)
            return res.status(404)
                .json({ message: ['Solicitud no encontrada'] });

        if (solicitud.estatus !== 'pendiente')
            return res.status(400)
                .json({ message: ['Solo se pueden cancelar solicitudes pendientes'] });

        solicitud.estatus = 'cancelada';
        await solicitud.save();
        res.json(solicitud);
    } catch (error) {
        console.log(error);
        res.status(500)
            .json({ message: ['Error al cancelar la solicitud'] });
    }
}; //Fin de cancelarSolicitud

//Función para que el administrador consulte todas las solicitudes
export const getSolicitudes = async (req, res) => {
    try {
        const estatusValidos = ['pendiente', 'confirmada', 'realizada', 'cancelada'];
        const filtro = estatusValidos.includes(req.query.estatus) ? { estatus: req.query.estatus } : {};

        const solicitudes = await Solicitud.find(filtro)
            .sort({ createdAt: -1 })
            .populate('usuario', 'nombre email');
        res.json(solicitudes);
    } catch (error) {
        console.log(error);
        res.status(500)
            .json({ message: ['Error al obtener las solicitudes'] });
    }
}; //Fin de getSolicitudes

//Función para que el administrador cambie el estatus de una solicitud
export const updateEstatusSolicitud = async (req, res) => {
    try {
        const updated = await Solicitud.findByIdAndUpdate(
            req.params.id,
            { estatus: req.body.estatus },
            { new: true, runValidators: true }
        ).populate('usuario', 'nombre email');

        if (!updated)
            return res.status(404)
                .json({ message: ['Solicitud no encontrada'] });

        res.json(updated);
    } catch (error) {
        console.log(error);
        res.status(500)
            .json({ message: ['Error al actualizar la solicitud'] });
    }
}; //Fin de updateEstatusSolicitud
