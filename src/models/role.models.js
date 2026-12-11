import mongoose from 'mongoose';

//Colección: roles (administrador y usuario regular)
const roleSchema = new mongoose.Schema({
    role: {
        type: String,
        required: true,
        unique: true,
        trim: true
    }
}, {
    collection: 'roles'
}); //Fin de roleSchema

export default mongoose.model('Role', roleSchema);
