import mongoose from 'mongoose';

//Colección: propiedades (entidad central del sistema)
const propiedadSchema = new mongoose.Schema({
    titulo: {
        type: String,
        required: true,
        trim: true
    },
    descripcion: {
        type: String,
        trim: true,
        default: ''
    },
    precio: {
        type: Number,
        required: true,
        min: 0
    },
    tipo: {
        type: String,
        required: true,
        enum: ['casa', 'departamento', 'terreno']
    },
    direccion: {
        type: String,
        required: true,
        trim: true
    },
    ubicacion: {
        lat: { type: Number, required: true },
        lng: { type: Number, required: true }
    },
    recamaras: {
        type: Number,
        required: true,
        min: 0
    },
    banos: {
        type: Number,
        required: true,
        min: 0
    },
    superficie_terreno: {
        type: Number,
        min: 0
    },
    superficie_construccion: {
        type: Number,
        min: 0
    },
    estatus: {
        type: String,
        enum: ['disponible', 'vendida'],
        default: 'disponible'
    },
    creado_por: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User', //Referencia al administrador que registró la propiedad
        required: true
    }
}, {
    timestamps: true,
    collection: 'propiedades'
});

//Índices para agilizar los filtros del catálogo (precio y tipo)
propiedadSchema.index({ estatus: 1, tipo: 1, precio: 1 });

export default mongoose.model('Propiedad', propiedadSchema);
