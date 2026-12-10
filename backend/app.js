const express = require("express");
const path = require("path");
const session = require("express-session");

const authRoutes = require("./routes/authRoutes");
const arranjoRoutes = require("./routes/arranjoRoutes");
const encomendaRoutes = require("./routes/encomendaRoutes");
const { autenticarUsuario } = require("./middleware/authMiddleware");

const app = express();

// Permite receber dados em JSON
app.use(express.json());

// Configuração da sessão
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

// Disponibiliza os arquivos do frontend
app.use(express.static(path.join(__dirname, "../frontend")));

// Rotas da API
app.use("/api", authRoutes);
app.use("/api/arranjos", arranjoRoutes);
app.use("/api/encomendas", encomendaRoutes);

// Rota protegida para demonstrar autenticação
app.get("/api/area-restrita", autenticarUsuario, (req, res) => {
    res.status(200).json({
        mensagem: "Acesso autorizado!",
        usuario: req.session.usuario.nome
    });
});

module.exports = app;
