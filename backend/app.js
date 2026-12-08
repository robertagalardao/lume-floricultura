const express = require("express");
const db = require("./database");
const path = require("path");

const app = express();

//acesso aos arquivos do frontend
app.use(express.static(path.join(__dirname, "../frontend")));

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

// Cadastrar um novo arranjo
app.post("/api/arranjos", (req, res) => {
    try {
        const { nome, descricao, preco, imagem } = req.body;

        // Validar os dados recebidos
        if (
            !nome ||
            typeof nome !== "string" ||
            !Number.isFinite(preco) ||
            preco <= 0
        ) {
            return res.status(400).json({
                erro: "Nome e preço válido são obrigatórios."
            });
        }

        // Inserir no banco de dados
        const resultado = db.prepare(`
            INSERT INTO arranjos (nome, descricao, preco, imagem)
            VALUES (?, ?, ?, ?)
        `).run(
            nome.trim(),
            descricao || "",
            preco,
            imagem || null
        );

        // Buscar o arranjo cadastrado
        const novoArranjo = db.prepare(`
            SELECT * FROM arranjos WHERE id = ?
        `).get(resultado.lastInsertRowid);

        res.status(201).json({
            mensagem: "Arranjo cadastrado com sucesso!",
            arranjo: novoArranjo
        });

    } catch (erro) {
        console.error(erro);

        res.status(500).json({
            erro: "Erro ao cadastrar arranjo."
        });
    }
});

// Atualizar um arranjo
app.put("/api/arranjos/:id", (req, res) => {
    try {
        const id = Number(req.params.id);
        const { nome, descricao, preco, imagem } = req.body;

        // Validar o ID
        if (!Number.isInteger(id) || id <= 0) {
            return res.status(400).json({
                erro: "ID inválido."
            });
        }

        // Validar os dados
        if (
            !nome ||
            typeof nome !== "string" ||
            !Number.isFinite(preco) ||
            preco <= 0
        ) {
            return res.status(400).json({
                erro: "Nome e preço válido são obrigatórios."
            });
        }

        // Verificar se o arranjo existe
        const existente = db.prepare(
            "SELECT * FROM arranjos WHERE id = ?"
        ).get(id);

        if (!existente) {
            return res.status(404).json({
                erro: "Arranjo não encontrado."
            });
        }

        // Atualizar os dados
        db.prepare(`
            UPDATE arranjos
            SET nome = ?, descricao = ?, preco = ?, imagem = ?
            WHERE id = ?
        `).run(
            nome.trim(),
            descricao || "",
            preco,
            imagem || null,
            id
        );

        const arranjoAtualizado = db.prepare(
            "SELECT * FROM arranjos WHERE id = ?"
        ).get(id);

        res.status(200).json({
            mensagem: "Arranjo atualizado com sucesso!",
            arranjo: arranjoAtualizado
        });

    } catch (erro) {
        console.error(erro);

        res.status(500).json({
            erro: "Erro ao atualizar arranjo."
        });
    }
});

 // Excluir um arranjo
app.delete("/api/arranjos/:id", (req, res) => {
    try {
        const id = Number(req.params.id);

        if (!Number.isInteger(id) || id <= 0) {
            return res.status(400).json({
                erro: "ID inválido."
            });
        }

        const existente = db.prepare(
            "SELECT * FROM arranjos WHERE id = ?"
        ).get(id);

        if (!existente) {
            return res.status(404).json({
                erro: "Arranjo não encontrado."
            });
        }

        db.prepare(
            "DELETE FROM arranjos WHERE id = ?"
        ).run(id);

        res.status(204).end();

    } catch (erro) {
        console.error(erro);

        res.status(500).json({
            erro: "Erro ao excluir arranjo."
        });
    }
});

module.exports = app;
