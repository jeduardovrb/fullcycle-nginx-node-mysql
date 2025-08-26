import express from 'express';
import mysql from 'mysql2/promise';


const app = express();
const PORT = process.env.APP_PORT || 3000

const dbConfig = {
    host: process.env.DB_HOST || 'db',
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || 'root',
    database: process.env.DB_NAME || 'nodedb',
    port: Number(process.env.DB_PORT || 3306)
};

let pool;
async function initDb() {
    const maxRetries = 20;
    for (let i = 1; i <= maxRetries; i++) {
        try {
            pool = mysql.createPool({ ...dbConfig, waitForConnections: true, connectionLimit: 10 });
            await pool.query('SELECT 1');
            console.log('Conectado ao MySQL');
            return;
        } catch (err) {
            console.log(`⏳ Tentativa ${i}/${maxRetries} de conectar no MySQL...`);
            await new Promise(r => setTimeout(r, 2000));
        }
    }
    throw new Error('Não foi possível conectar ao MySQL');
}

app.get('/', async (req, res) => {
    try {
        // insere um nome simples a cada requisição
        const name = `User-${Date.now()}`;
        await pool.query('INSERT INTO people(name) VALUES (?)', [name]);

        // busca todos os nomes
        const [rows] = await pool.query('SELECT id, name FROM people ORDER BY id DESC');


        const listItems = rows.map(r => `<li>#${r.id} - ${r.name}</li>`).join('');
        const html = `
        <html>
        <head><meta charset="utf-8"><title>Full Cycle</title></head>
        <body>
        <h1>Full Cycle Rocks!</h1>
        <h2>Lista de nomes</h2>
        <ul>${listItems}</ul>
        </body>
        </html>`;
        res.setHeader('Content-Type', 'text/html; charset=utf-8');
        res.status(200).send(html);
    } catch (err) {
    console.error(err);
    res.status(500).send('Erro no servidor');
    }
});

initDb().then(() => {
    app.listen(PORT, () => console.log(`🚀 App rodando na porta ${PORT}`));
    }).catch(err => {
    console.error('Erro ao inicializar app:', err);
    process.exit(1);
});