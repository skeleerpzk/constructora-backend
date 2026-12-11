//Middleware que valida que el :id de la URL tenga el formato de un ObjectId de MongoDB
//(24 caracteres hexadecimales). Evita errores de conversión en la base de datos.
export const validateId = (req, res, next) => {
    if (!/^[0-9a-fA-F]{24}$/.test(req.params.id))
        return res.status(400)
            .json({ message: ['El id proporcionado no es válido'] });
    next();
}; //Fin de validateId
