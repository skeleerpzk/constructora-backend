import { z } from 'zod';

const objectId = z.string('El id de la propiedad debe ser texto')
    .regex(/^[0-9a-fA-F]{24}$/, { error: 'El id de la propiedad no es válido' });

//Esquema para crear una solicitud de visita
export const solicitudSchema = z.object({
    propiedades: z.array(objectId, { error: 'Debe seleccionar al menos una propiedad' })
        .min(1, { error: 'Debe seleccionar al menos una propiedad' })
        .max(5, { error: 'Puede solicitar la visita de máximo 5 propiedades' })
        .refine((ids) => new Set(ids).size === ids.length, {
            error: 'Hay propiedades repetidas en la solicitud'
        }),
    fecha_visita: z.string('Fecha de visita requerida')
        .regex(/^\d{4}-\d{2}-\d{2}$/, { error: 'La fecha debe tener el formato AAAA-MM-DD' })
        .refine((f) => {
            const fecha = new Date(f + 'T12:00:00');
            const hoy = new Date(); hoy.setHours(0, 0, 0, 0);
            const limite = new Date(hoy); limite.setDate(limite.getDate() + 60);
            return !isNaN(fecha) && fecha > hoy && fecha <= limite;
        }, { error: 'La fecha de visita debe ser a partir de mañana y dentro de los próximos 60 días' }),
    horario: z.enum(['matutino', 'vespertino'], {
        error: 'El horario debe ser matutino o vespertino'
    }),
    telefono: z.string('Teléfono requerido')
        .trim()
        .regex(/^[0-9+()\s-]{7,20}$/, { error: 'Formato de teléfono inválido' }),
    comentarios: z.string('Los comentarios deben ser texto')
        .trim()
        .max(500, { error: 'Los comentarios no deben exceder 500 caracteres' })
        .optional()
}); //Fin de solicitudSchema

//Esquema para que el administrador cambie el estatus de una solicitud
export const estatusSolicitudSchema = z.object({
    estatus: z.enum(['pendiente', 'confirmada', 'realizada', 'cancelada'], {
        error: 'El estatus debe ser pendiente, confirmada, realizada o cancelada'
    })
}); //Fin de estatusSolicitudSchema
