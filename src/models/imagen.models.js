import mongoose from 'mongoose';

//Colección: imagenes (galería de cada propiedad, almacenadas en Cloudinary)
const imagenSchema = new mongoose.Schema({
    propiedad_id: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Propiedad',
        required: true
    },
    url: {
        type: String,
        required: true
    },
    public_id: {
        type: String, //Identificador de la imagen en Cloudinary, se usa para borrarla
        required: true
    },
    orden: {
        type: Number,
        default: 0
    }
}, {
    timestamps: true,
    collection: 'imagenes'
});

imagenSchema.index({ propiedad_id: 1, orden: 1 });

export default mongoose.model('Imagen', imagenSchema);
