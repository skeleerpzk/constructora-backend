import mongoose from 'mongoose';

//Colección: solicitudes (solicitudes de visita a propiedades)
//Equivale a los "pedidos" del proyecto de clase: el usuario arma su lista de
//propiedades de interés y envía una solicitud para visitarlas.
const propiedadSolicitadaSchema = new mongoose.Schema({
    propiedad: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Propiedad',
        required: true
    },
    //Se guarda una copia del título y precio al momento de la solicitud
    titulo: { type: String, required: true },
    precio: { type: Number, required: true }
}, { _id: false });

const solicitudSchema = new mongoose.Schema({
    usuario: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    propiedades: {
        type: [propiedadSolicitadaSchema],
        required: true
    },
    fecha_visita: {
        type: Date,
        required: true
    },
    horario: {
        type: String,
        enum: ['matutino', 'vespertino'],
        required: true
    },
    telefono: {
        type: String,
        required: true,
        trim: true
    },
    comentarios: {
        type: String,
        trim: true,
        default: ''
    },
    estatus: {
        type: String,
        enum: ['pendiente', 'confirmada', 'realizada', 'cancelada'],
        default: 'pendiente'
    }
}, {
    timestamps: true,
    collection: 'solicitudes'
});

solicitudSchema.index({ usuario: 1, createdAt: -1 });
solicitudSchema.index({ estatus: 1, fecha_visita: 1 });

export default mongoose.model('Solicitud', solicitudSchema);
