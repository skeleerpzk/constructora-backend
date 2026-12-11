import { v2 as cloudinary } from 'cloudinary';

//Elimina una imagen de Cloudinary a partir de su public_id
//Regresa true si se eliminó o si ya no existía en Cloudinary
export const deleteFromCloudinary = async (publicId) => {
    const result = await cloudinary.uploader.destroy(publicId);
    return result.result === 'ok' || result.result === 'not found';
};
