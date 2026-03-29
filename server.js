const http = require('http');
const fs = require('fs').promises;
const url = require('url');

const PORT = 3000;

// 🔹 leer archivo
async function leerArchivo(nombre) {
    const data = await fs.readFile(nombre, 'utf-8');
    return data.split('\n').filter(l => l);
}

// 🔹 guardar
async function guardar(nombre, texto) {
    await fs.appendFile(nombre, '\n' + texto);
}

// 🔹 eliminar
async function eliminar(nombreArchivo, nombreEliminar) {
    let data = await fs.readFile(nombreArchivo, 'utf-8');
    let lineas = data.split('\n');

    const nuevas = lineas.filter(l => !l.toLowerCase().includes(nombreEliminar.toLowerCase()));

    await fs.writeFile(nombreArchivo, nuevas.join('\n'));
}

const server = http.createServer(async (req, res) => {

    const parsedUrl = url.parse(req.url, true);
    const tipo = parsedUrl.query.tipo;

    // =========================
    // 🟢 GET
    // =========================
    if (req.method === 'GET') {

        try {
            if (tipo === 'peliculas') {
                const data = await leerArchivo('peliculas.txt');
                return res.end(JSON.stringify(data));
            }

            if (tipo === 'series') {
                const data = await leerArchivo('series.txt');
                return res.end(JSON.stringify(data));
            }

            res.writeHead(400);
            res.end(JSON.stringify({ error: 'tipo requerido' }));

        } catch (e) {
            res.writeHead(500);
            res.end(JSON.stringify({ error: e.message }));
        }
    }

    // =========================
    // 🔵 POST
    // =========================
    else if (req.method === 'POST') {

        let body = '';

        req.on('data', chunk => body += chunk);

        req.on('end', async () => {
            const data = JSON.parse(body);

            if (tipo === 'peliculas') {
                const texto = `${data.nombre}, ${data.director}, ${data.anio}`;
                await guardar('peliculas.txt', texto);
            }

            if (tipo === 'series') {
                const texto = `${data.nombre}, ${data.anio}, ${data.temporadas}`;
                await guardar('series.txt', texto);
            }

            res.writeHead(201);
            res.end(JSON.stringify({ mensaje: 'Agregado' }));
        });
    }

    // =========================
    // 🔴 DELETE
    // =========================
    else if (req.method === 'DELETE') {

        const nombre = parsedUrl.query.nombre;

        if (tipo === 'peliculas') {
            await eliminar('peliculas.txt', nombre);
        }

        if (tipo === 'series') {
            await eliminar('series.txt', nombre);
        }

        res.end(JSON.stringify({ mensaje: 'Eliminado' }));
    }

    // =========================
    // ❌ OTROS
    // =========================
    else {
        res.writeHead(405);
        res.end(JSON.stringify({ error: 'Método no permitido' }));
    }

});

server.listen(PORT, () => {
    console.log(`Servidor en http://localhost:${PORT}`);
});