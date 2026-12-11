import { z } from 'zod';

//Esquema para registrar usuarios
export const registerSchema = z.object({
    nombre: z.string('Nombre requerido')
        .trim()
        .min(3, {
            error: 'El nombre debe tener al menos 3 caracteres'
        })
        .max(100, {
            error: 'El nombre no debe exceder 100 caracteres'
        }),
    email: z.email({
        error: (email) => email.input === undefined ? 'Email es requerido'
                                                    : 'Formato de email inválido'
    }),
    //Política de complejidad de contraseñas
    password: z.string('Contraseña requerida')
        .min(8, { error: 'La contraseña debe tener al menos 8 caracteres' })
        .max(64, { error: 'La contraseña no debe exceder 64 caracteres' })
        .regex(/[A-Z]/, { error: 'La contraseña debe incluir al menos una letra mayúscula' })
        .regex(/[a-z]/, { error: 'La contraseña debe incluir al menos una letra minúscula' })
        .regex(/[0-9]/, { error: 'La contraseña debe incluir al menos un número' })
        .regex(/[^A-Za-z0-9]/, { error: 'La contraseña debe incluir al menos un carácter especial' })
}); //Fin de registerSchema

//Esquema para iniciar sesión
export const loginSchema = z.object({
    email: z.email({
        error: (email) => email.input === undefined ? 'Email es requerido'
                                                    : 'Formato de email inválido'
    }),
    password: z.string('Contraseña requerida')
        .min(1, { error: 'Contraseña requerida' })
}); //Fin de loginSchema
