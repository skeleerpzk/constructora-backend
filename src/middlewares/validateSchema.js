//Middleware que valida el body de la petición con un esquema de Zod
export const validateSchema = (schema) => (req, res, next) => {
    try {
        //parse valida los datos y regresa solo los campos definidos en el esquema,
        //así se descartan campos extra que el cliente intente colar (ej. creado_por)
        req.body = schema.parse(req.body ?? {});
        next();
    } catch (error) {
        return res.status(400)
            .json({
                message: error.issues.map((error) => error.message)
            });
    } //Fin del catch
}; //Fin de validateSchema

//Middleware que valida los parámetros de consulta (?tipo=casa&precioMin=...)
//En Express 5 req.query es de solo lectura, por eso guardamos el resultado en req.filtros
export const validateQuery = (schema) => (req, res, next) => {
    try {
        req.filtros = schema.parse(req.query);
        next();
    } catch (error) {
        return res.status(400)
            .json({
                message: error.issues.map((error) => error.message)
            });
    } //Fin del catch
}; //Fin de validateQuery
