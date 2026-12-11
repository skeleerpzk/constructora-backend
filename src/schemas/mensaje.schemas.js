import { z } from 'zod';

//Esquema para el formulario de contacto del portal público
export const mensajeSchema = z.object({
    nombre: z.string('Nombre requerido')
        .trim()
        .min(2, { error: 'El nombre debe tener al menos 2 caracteres' })
        .max(100, { error: 'El nombre no debe exceder 100 caracteres' }),
    telefono: z.string('El teléfono debe ser texto')
        .trim()
        .regex(/^[0-9+()\s-]{7,20}$/, { error: 'Formato de teléfono inválido' })
        .optional(),
    email: z.email({
        error: (email) => email.input === undefined ? 'Email es requerido'
                                                    : 'Formato de email inválido'
    }),
    mensaje: z.string('Mensaje requerido')
        .trim()
        .min(10, { error: 'El mensaje debe tener al menos 10 caracteres' })
        .max(1000, { error: 'El mensaje no debe exceder 1000 caracteres' }),
    propiedad_id: z.string('El id de la propiedad debe ser texto')
        .regex(/^[0-9a-fA-F]{24}$/, { error: 'El id de la propiedad no es válido' })
        .optional()
}); //Fin de mensajeSchema

//Esquema para marcar un mensaje como leído o no leído
export const updateMensajeSchema = z.object({
    leido: z.boolean('El campo leido debe ser true o false')
}); //Fin de updateMensajeSchema
