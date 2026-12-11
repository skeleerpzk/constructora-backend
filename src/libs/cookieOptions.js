import { ENVIRONMENT } from '../config.js';

//Opciones de la cookie de sesión
//httpOnly: el JavaScript del navegador no puede leer el token (protege contra XSS)
//Localmente (back y front en localhost) se usa sameSite: 'lax'.
//En Render (servidores remotos) se usa sameSite: 'none' con secure: true (solo HTTPS).
const esLocal = ENVIRONMENT === 'local';

export const cookieOptions = {
    httpOnly: true,
    sameSite: esLocal ? 'lax' : 'none',
    secure: !esLocal,
    maxAge: 24 * 60 * 60 * 1000 //1 día, igual que la expiración del token
};
