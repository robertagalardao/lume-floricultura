const express = require("express");
const db = require("./database");
const path = require("path");
const session = require("express-session");
const bcrypt = require("bcrypt");
const authRoutes = require("./routes/authRoutes");
const arranjoRoutes = require("./routes/arranjoRoutes");
const encomendaRoutes = require("./routes/encomendaRoutes");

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

app.use("/api/arranjos", arranjoRoutes);

app.use("/api/encomendas", encomendaRoutes);

//acesso aos arquivos do frontend
app.use(express.static(path.join(__dirname, "../frontend")));

// Rota inicial
app.get("/", (req, res) => {
    res.status(200).json({
        mensagem: "Bem-vindo à API da Lume!"
    });
});

module.exports = app;
