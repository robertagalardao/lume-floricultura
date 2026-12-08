
const express = require("express");
const db = require("./database");

const app = express();

app.use(express.json());

// Rota inicial
app.get("/", (req, res) => {
    res.status(200).json({
        mensagem: "Bem-vindo à API da Lume!"
    });
});

// Listar arranjos disponíveis
app.get("/api/arranjos", (req, res) => {
    try {
        const arranjos = db.prepare(`
            SELECT * FROM arranjos
            WHERE disponivel = 1
            ORDER BY id
        `).all();

        res.status(200).json(arranjos);

    } catch (erro) {
        console.error(erro);

        res.status(500).json({
            erro: "Erro ao buscar os arranjos."
        });
    }
});

module.exports = app;
