
const express = require("express");

const app = express();

//permissao para receber os dados em JSON
app.use(express.json());

//rota inicial para testar o servidor
app.get("/", (req, res) => {
    res.status(200).json({
        mensagem: "Bem-vindo à API da Lume!"
    });
});

module.exports = app;
