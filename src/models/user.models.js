import mongoose from 'mongoose';

//Colección: usuarios (administradores y usuarios regulares)
const userSchema = new mongoose.Schema({
    nombre: {
        type: String,
        required: true,
        trim: true
    },
    email: {
        type: String,
        required: true,
        unique: true,
        trim: true,
        lowercase: true
    },
    password: {
        type: String,
        required: true
    },
    role: {
        ref: 'Role', //Referencia a la colección roles
        type: mongoose.Schema.Types.ObjectId,
        required: true
    }
}, {
    timestamps: true, //Agrega createdAt y updatedAt automáticamente
    collection: 'usuarios'
});

export default mongoose.model('User', userSchema);
