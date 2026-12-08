const express = require("express");
const db = require("./database");
const path = require("path");
const session = require("express-session");
const bcrypt = require("bcrypt");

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

app.use(express.static(path.join(__dirname, "../frontend")));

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

// Configuração das sessões dos usuários
app.use(session({
    secret: process.env.SESSION_SECRET || "lume-chave-desenvolvimento",
    resave: false,
    saveUninitialized: false,
    cookie: {
        httpOnly: true,
        secure: false,
        sameSite: "lax",
        maxAge: 1000 * 60 * 60 * 2
    }
}));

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

//cadastrar usuário
app.post("/api/usuarios", async (req, res) => {
    try {
        const { nome, email, senha } = req.body;

        // Validar os campos
        if (
            !nome ||
            !email ||
            !senha ||
            typeof nome !== "string" ||
            typeof email !== "string" ||
            typeof senha !== "string"
        ) {
            return res.status(400).json({
                erro: "Preencha todos os campos corretamente."
            });
        }

        if (nome.trim().length < 2 || senha.length < 6) {
            return res.status(400).json({
                erro: "Nome deve ter pelo menos 2 caracteres e senha, 6."
            });
        }

        const emailNormalizado = email.trim().toLowerCase();

        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailNormalizado)) {
            return res.status(400).json({
                erro: "E-mail inválido."
            });
        }

        // Verificar se o e-mail já está cadastrado
        const usuarioExistente = db.prepare(
            "SELECT id FROM usuarios WHERE email = ?"
        ).get(emailNormalizado);

        if (usuarioExistente) {
            return res.status(409).json({
                erro: "Este e-mail já está cadastrado."
            });
        }

        // Criar hash da senha
        const senhaHash = await bcrypt.hash(senha, 10);

        // Salvar usuário no banco
        const resultado = db.prepare(`
            INSERT INTO usuarios (nome, email, senha_hash)
            VALUES (?, ?, ?)
        `).run(nome.trim(), emailNormalizado, senhaHash);

        res.status(201).json({
            mensagem: "Usuário cadastrado com sucesso!",
            usuario: {
                id: resultado.lastInsertRowid,
                nome: nome.trim(),
                email: emailNormalizado
            }
        });

    } catch (erro) {
        console.error(erro);

        res.status(500).json({
            erro: "Erro ao cadastrar usuário."
        });
    }
});


// Login do usuário
app.post("/api/login", async (req, res) => {
    try {
        const { email, senha } = req.body;

        if (
            typeof email !== "string" ||
            typeof senha !== "string" ||
            !email.trim() ||
            !senha
        ) {
            return res.status(400).json({
                erro: "Informe e-mail e senha."
            });
        }

        const emailNormalizado = email.trim().toLowerCase();

        const usuario = db.prepare(
            "SELECT * FROM usuarios WHERE email = ?"
        ).get(emailNormalizado);

        if (!usuario) {
            return res.status(401).json({
                erro: "E-mail ou senha incorretos."
            });
        }

        const senhaCorreta = await bcrypt.compare(
            senha,
            usuario.senha_hash
        );

        if (!senhaCorreta) {
            return res.status(401).json({
                erro: "E-mail ou senha incorretos."
            });
        }

        req.session.usuario = {
            id: usuario.id,
            nome: usuario.nome,
            email: usuario.email,
            tipo: usuario.tipo
        };

        res.status(200).json({
            mensagem: "Login realizado com sucesso!",
            usuario: req.session.usuario
        });

    } catch (erro) {
        console.error(erro);

        res.status(500).json({
            erro: "Erro ao realizar login."
        });
    }
});

// Verificar usuário autenticado
app.get("/api/usuario", (req, res) => {
    if (!req.session.usuario) {
        return res.status(401).json({
            erro: "Usuário não autenticado."
        });
    }

    res.status(200).json({
        usuario: req.session.usuario
    });
});

// Logout do usuário
app.post("/api/logout", (req, res) => {
    req.session.destroy((erro) => {
        if (erro) {
            return res.status(500).json({
                erro: "Erro ao encerrar a sessão."
            });
        }

        res.clearCookie("connect.sid");

        res.status(200).json({
            mensagem: "Logout realizado com sucesso!"
        });
    });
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
