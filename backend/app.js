const express = require("express");
const db = require("./database");
const path = require("path");
const session = require("express-session");
const bcrypt = require("bcrypt");
const authRoutes = require("./routes/authRoutes");

const app = express();

app.use(express.json());

// Configuração das sessões
app.use(session({
    secret: process.env.SESSION_SECRET || "lume-chave-desenvolvimento",
    resave: false,
    saveUninitialized: false,
    cookie: {
        httpOnly: true,
        secure: true,
        sameSite: "lax",
        maxAge: 1000 * 60 * 60 * 2
    }
}));

//middleware para proteger rotas
function autenticarUsuario(req, res, next) {
    if (!req.session.usuario) {
        return res.status(401).json({
            erro: "Faça login para acessar este recurso."
        });
    }

    next();
}

function exigirAdmin(req, res, next) {
    if (req.session.usuario.tipo !== "admin") {
        return res.status(403).json({
            erro: "Acesso permitido somente para administradores."
        });
    }

    next();
}

// executa o middleware antes de permitir o acesso a rota
app.get("/api/area-restrita", autenticarUsuario, (req, res) => {
    res.status(200).json({
        mensagem: "Acesso autorizado!",
        usuario: req.session.usuario.nome
    });
});

app.use("/api", authRoutes);

//acesso aos arquivos do frontend
app.use(express.static(path.join(__dirname, "../frontend")));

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
app.post("/api/arranjos", autenticarUsuario, exigirAdmin, (req, res) => {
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
app.put("/api/arranjos/:id", autenticarUsuario, exigirAdmin, (req, res) => {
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
app.delete("/api/arranjos/:id", autenticarUsuario, exigirAdmin, (req, res) => {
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

 // Criar uma encomenda
app.post("/api/encomendas", autenticarUsuario, (req, res) => {
    try {
        const { arranjo_id, quantidade } = req.body;

        if (
            !Number.isInteger(arranjo_id) ||
            arranjo_id <= 0 ||
            !Number.isInteger(quantidade) ||
            quantidade <= 0
        ) {
            return res.status(400).json({
                erro: "Informe um arranjo e uma quantidade válida."
            });
        }

        const arranjo = db.prepare(`
            SELECT * FROM arranjos
            WHERE id = ? AND disponivel = 1
        `).get(arranjo_id);

        if (!arranjo) {
            return res.status(404).json({
                erro: "Arranjo não encontrado ou indisponível."
            });
        }

        const resultado = db.prepare(`
            INSERT INTO encomendas
            (usuario_id, arranjo_id, quantidade, preco_unitario)
            VALUES (?, ?, ?, ?)
        `).run(
            req.session.usuario.id,
            arranjo_id,
            quantidade,
            arranjo.preco
        );

        res.status(201).json({
            mensagem: "Encomenda realizada com sucesso!",
            encomenda: {
                id: resultado.lastInsertRowid,
                arranjo: arranjo.nome,
                quantidade,
                preco_unitario: arranjo.preco,
                total: arranjo.preco * quantidade,
                status: "pendente"
            }
        });

    } catch (erro) {
        console.error(erro);

        res.status(500).json({
            erro: "Erro ao realizar encomenda."
        });
    }
});

// Listar encomendas do usuário logado
app.get("/api/encomendas", autenticarUsuario, (req, res) => {
    try {
        const encomendas = db.prepare(`
            SELECT
                encomendas.id,
                arranjos.nome AS arranjo,
                encomendas.quantidade,
                encomendas.preco_unitario,
                (encomendas.quantidade * encomendas.preco_unitario) AS total,
                encomendas.status,
                encomendas.criada_em
            FROM encomendas
            JOIN arranjos ON arranjos.id = encomendas.arranjo_id
            WHERE encomendas.usuario_id = ?
            ORDER BY encomendas.criada_em DESC
        `).all(req.session.usuario.id);

        res.status(200).json(encomendas);

    } catch (erro) {
        console.error(erro);

        res.status(500).json({
            erro: "Erro ao buscar encomendas."
        });
    }
});

// Cancelar uma encomenda
app.patch("/api/encomendas/:id/cancelar", autenticarUsuario, (req, res) => {
    try {
        const id = Number(req.params.id);

        if (!Number.isInteger(id) || id <= 0) {
            return res.status(400).json({
                erro: "ID da encomenda inválido."
            });
        }

        const encomenda = db.prepare(`
            SELECT * FROM encomendas
            WHERE id = ? AND usuario_id = ?
        `).get(id, req.session.usuario.id);

        if (!encomenda) {
            return res.status(404).json({
                erro: "Encomenda não encontrada."
            });
        }

        if (encomenda.status !== "pendente") {
            return res.status(409).json({
                erro: "Somente encomendas pendentes podem ser canceladas."
            });
        }

        db.prepare(`
            UPDATE encomendas
            SET status = 'cancelada'
            WHERE id = ?
        `).run(id);

        res.status(200).json({
            mensagem: "Encomenda cancelada com sucesso!"
        });

    } catch (erro) {
        console.error(erro);

        res.status(500).json({
            erro: "Erro ao cancelar encomenda."
        });
    }
});

module.exports = app;
