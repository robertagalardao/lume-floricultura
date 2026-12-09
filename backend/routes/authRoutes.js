//rotas do backend para autenticação de usuários e administração de contas
const express = require("express"); //express para criar as rotas 
const router = express.Router(); //agrupador de rotas, para separar as rotas em arquivos diferentes

const db = require("../database"); 
const bcrypt = require("bcrypt");

//cadastro de usuários
router.post("/usuarios", async (req, res) => {
    try {
        const { nome, email, senha } = req.body;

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

        const usuarioExistente = db.prepare(
            "SELECT id FROM usuarios WHERE email = ?"
        ).get(emailNormalizado);

        if (usuarioExistente) {
            return res.status(409).json({
                erro: "Este e-mail já está cadastrado."
            });
        }

        const senhaHash = await bcrypt.hash(senha, 10);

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

//login 
router.post("/login", async (req, res) => {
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

//verifica se o usuário está autenticado
router.get("/usuario", (req, res) => {
    if (!req.session.usuario) {
        return res.status(401).json({
            erro: "Usuário não autenticado."
        });
    }

    res.status(200).json({
        usuario: req.session.usuario
    });
});

//logout 
router.post("/logout", (req, res) => {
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

module.exports = router;
