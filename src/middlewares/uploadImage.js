import multer from 'multer';
import { v2 as cloudinary } from 'cloudinary';
import { fileTypeFromBuffer } from 'file-type';
import sharp from 'sharp';

//Instanciamos multer para procesar la imagen en memoria
//antes de enviarla a Cloudinary
const storage = multer.memoryStorage();
const upload = multer({
    storage: storage,
    limits: {
        fileSize: 5 * 1024 * 1024, //5MB
    }
}).single('image');

//Middleware para subir la imagen a Cloudinary
export const uploadToCloudinary = async (req, res, next) => {
    //Tipos de archivos permitidos (jpeg incluye .jpg y .jpeg)
    const allowedMimes = ['image/jpeg', 'image/png', 'image/webp'];

    //Subimos la imagen a la memoria usando multer
    upload(req, res, async (err) => {
        try {
            if (err) {
                if (err.code === 'LIMIT_FILE_SIZE')
                    return res.status(400)
                        .json({ message: ['Tamaño máximo del archivo excedido (5MB)'] });
                else
                    return res.status(400)
                        .json({ message: ['Error al subir la imagen'] });
            } //Fin de if(err)

            if (!req.file) //Multer no pudo subir la imagen a memoria
                return res.status(400)
                    .json({ message: ['Error no se encontró la imagen'] });

            //Obtenemos el tipo mime del archivo real que envía el cliente
            //de los primeros bytes del archivo, para proteger de una falsificación de imagen
            const realType = await fileTypeFromBuffer(req.file.buffer);

            if (!realType || !allowedMimes.includes(realType.mime)) {
                //Si el tipo de imagen no está en los tipos permitidos
                return res.status(400)
                    .json({ message: ['Tipo de archivo no permitido. Solo se permiten imágenes (JPG, PNG, WEBP)'] });
            }

            //Reconstruimos la imagen con sharp, conservando únicamente los pixeles.
            //Esto elimina cualquier script oculto o dato adicional que no forma parte de la imagen.
            //limitInputPixels evita imágenes que declaran dimensiones gigantes para saturar la memoria
            const cleanImage = await sharp(req.file.buffer, { limitInputPixels: 4096 * 4096 })
                .rotate() //Respeta la orientación de la foto
                .toBuffer();

            //Convertimos la imagen limpia a base64 para subirla a Cloudinary
            const base64Image = cleanImage.toString('base64');
            const dataUri = 'data:' + realType.mime + ';base64,' + base64Image;

            //Subimos la imagen a Cloudinary
            const uploadResponse = await cloudinary.uploader.upload(dataUri, {
                folder: 'constructora/propiedades',
                resource_type: 'image',
                allowed_formats: ['jpg', 'png', 'webp'],
            });

            //Cloudinary retorna en secure_url la versión HTTPS de la url
            //y en public_id el identificador para poder borrarla después
            req.image = {
                url: uploadResponse.secure_url,
                public_id: uploadResponse.public_id
            };

            next();
        } catch (error) {
            console.log(error);
            return res.status(400)
                .json({ message: ['No se pudo procesar la imagen'] });
        } //Fin del catch
    }); //Fin del upload
}; //Fin de uploadToCloudinary
