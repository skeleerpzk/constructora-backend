import { z } from 'zod';

//Esquema para cambiar el orden de una imagen dentro de la galería
export const updateImagenSchema = z.object({
    orden: z.number('Orden de la imagen requerido')
        .int({ error: 'El orden debe ser un número entero' })
        .min(0, { error: 'El orden debe ser mayor o igual a 0' })
}); //Fin de updateImagenSchema
