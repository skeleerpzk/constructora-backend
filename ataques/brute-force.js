//Script de prueba de seguridad: simula un ataque de fuerza bruta al login.
//Envía muchas peticiones con contraseñas distintas para comprobar que el
//limitador de peticiones (express-rate-limit) bloquea al atacante.
//Uso (con el BackEnd en ejecución): node brute-force.js
const URL_LOGIN = process.env.URL_LOGIN || 'http://localhost:4000/api/login';
const EMAIL = 'admin@constructora.com';

const passwords = Array.from({ length: 15 }, (_, i) => `Intento${i + 1}*`);

const main = async () => {
    for (const [i, password] of passwords.entries()) {
        const response = await fetch(URL_LOGIN, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email: EMAIL, password })
        });
        const data = await response.json();
        console.log(`Intento ${i + 1}: ${response.status} ->`, data.message.join(', '));
        if (response.status === 429) {
            console.log('El servidor bloqueó las peticiones. Ataque detenido por el rate limit.');
            break;
        }
    }
};

main();
