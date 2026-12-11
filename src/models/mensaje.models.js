import mongoose from 'mongoose';

//Colección: mensajes (formulario de contacto del portal público)
const mensajeSchema = new mongoose.Schema({
    nombre: {
        type: String,
        required: true,
        trim: true
    },
    telefono: {
        type: String,
        trim: true
    },
    email: {
        type: String,
        required: true,
        trim: true,
        lowercase: true
    },
    mensaje: {
        type: String,
        required: true,
        trim: true
    },
    propiedad_id: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Propiedad' //Opcional: propiedad desde donde se envió el mensaje
    },
    fecha: {
        type: Date,
        default: Date.now
    },
    leido: {
        type: Boolean,
        default: false
    }
}, {
    collection: 'mensajes'
});

export default mongoose.model('Mensaje', mensajeSchema);
