import { z } from 'zod';

//Esquema para crear una propiedad (los datos se envían en formato JSON)
export const propiedadSchema = z.object({
    titulo: z.string('Título de la propiedad requerido')
        .trim()
        .min(5, { error: 'El título debe tener al menos 5 caracteres' })
        .max(120, { error: 'El título no debe exceder 120 caracteres' }),
    descripcion: z.string('La descripción debe ser texto')
        .trim()
        .max(2000, { error: 'La descripción no debe exceder 2000 caracteres' })
        .optional(),
    precio: z.number('Precio de la propiedad requerido')
        .positive('El precio debe ser mayor a 0'),
    tipo: z.enum(['casa', 'departamento', 'terreno'], {
        error: 'El tipo debe ser casa, departamento o terreno'
    }),
    direccion: z.string('Dirección requerida')
        .trim()
        .min(10, { error: 'La dirección debe tener al menos 10 caracteres' })
        .max(250, { error: 'La dirección no debe exceder 250 caracteres' }),
    ubicacion: z.object({
        lat: z.number('Latitud requerida')
            .min(-90, { error: 'La latitud debe estar entre -90 y 90' })
            .max(90, { error: 'La latitud debe estar entre -90 y 90' }),
        lng: z.number('Longitud requerida')
            .min(-180, { error: 'La longitud debe estar entre -180 y 180' })
            .max(180, { error: 'La longitud debe estar entre -180 y 180' })
    }, { error: 'Ubicación requerida (lat y lng)' }),
    recamaras: z.number('Número de recámaras requerido')
        .int({ error: 'Las recámaras deben ser un número entero' })
        .min(0, { error: 'Las recámaras deben ser mayor o igual a 0' }),
    banos: z.number('Número de baños requerido')
        .min(0, { error: 'Los baños deben ser mayor o igual a 0' }),
    superficie_terreno: z.number('La superficie de terreno debe ser un número')
        .positive('La superficie de terreno debe ser mayor a 0')
        .optional(),
    superficie_construccion: z.number('La superficie de construcción debe ser un número')
        .positive('La superficie de construcción debe ser mayor a 0')
        .optional(),
    estatus: z.enum(['disponible', 'vendida'], {
        error: 'El estatus debe ser disponible o vendida'
    }).optional()
}); //Fin de propiedadSchema

//Esquema para actualizar una propiedad: todos los campos son opcionales,
//pero se debe enviar al menos uno
export const updatePropiedadSchema = propiedadSchema.partial()
    .refine((data) => Object.keys(data).length > 0, {
        error: 'Debe enviar al menos un campo para actualizar'
    }); //Fin de updatePropiedadSchema

//Esquema para los filtros del catálogo (parámetros de consulta en la URL)
//Los parámetros de la URL siempre llegan como texto, por eso se usa z.coerce
export const filtrosSchema = z.object({
    tipo: z.enum(['casa', 'departamento', 'terreno'], {
        error: 'El tipo debe ser casa, departamento o terreno'
    }).optional(),
    precioMin: z.coerce.number({ error: 'precioMin debe ser un número' })
        .min(0, { error: 'precioMin debe ser mayor o igual a 0' })
        .optional(),
    precioMax: z.coerce.number({ error: 'precioMax debe ser un número' })
        .positive('precioMax debe ser mayor a 0')
        .optional(),
    ubicacion: z.string()
        .trim()
        .max(100, { error: 'La ubicación no debe exceder 100 caracteres' })
        .optional(),
    estatus: z.enum(['disponible', 'vendida', 'todas'], {
        error: 'El estatus debe ser disponible, vendida o todas'
    }).default('disponible'),
    pagina: z.coerce.number({ error: 'pagina debe ser un número' })
        .int({ error: 'pagina debe ser un número entero' })
        .min(1, { error: 'pagina debe ser mayor o igual a 1' })
        .default(1),
    limite: z.coerce.number({ error: 'limite debe ser un número' })
        .int({ error: 'limite debe ser un número entero' })
        .min(1, { error: 'limite debe ser mayor o igual a 1' })
        .max(50, { error: 'limite no debe ser mayor a 50' })
        .default(12)
}).refine((f) => f.precioMin === undefined || f.precioMax === undefined || f.precioMin <= f.precioMax, {
    error: 'precioMin no puede ser mayor que precioMax'
}); //Fin de filtrosSchema
