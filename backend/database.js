//prepara e disponibiliza o banco para o controller de encomendas realizar as operações

const Database = require("better-sqlite3");
const path = require("path");

const db = new Database(path.join(__dirname, "lume.db"));

db.pragma("foreign_keys = ON");

db.exec(`
    CREATE TABLE IF NOT EXISTS usuarios (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        nome TEXT NOT NULL,
        email TEXT NOT NULL UNIQUE,
        senha_hash TEXT NOT NULL,
        tipo TEXT NOT NULL DEFAULT 'cliente'
            CHECK (tipo IN ('cliente', 'admin')),
        criado_em TEXT DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS arranjos (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        nome TEXT NOT NULL,
        descricao TEXT,
        preco REAL NOT NULL CHECK (preco > 0),
        imagem TEXT,
        disponivel INTEGER NOT NULL DEFAULT 1
            CHECK (disponivel IN (0, 1)),
        criado_em TEXT DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS encomendas (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        usuario_id INTEGER NOT NULL,
        arranjo_id INTEGER NOT NULL,
        quantidade INTEGER NOT NULL CHECK (quantidade > 0),
        preco_unitario REAL NOT NULL,
        status TEXT NOT NULL DEFAULT 'pendente'
            CHECK (status IN ('pendente', 'confirmada', 'concluida', 'cancelada')),
        criada_em TEXT DEFAULT CURRENT_TIMESTAMP,

        FOREIGN KEY (usuario_id) REFERENCES usuarios(id),
        FOREIGN KEY (arranjo_id) REFERENCES arranjos(id)
            ON DELETE RESTRICT
    );
`);

//inserir arranjos iniciais apenas se a tabela estiver vazia
const totalArranjos = db.prepare(
    "SELECT COUNT(*) AS total FROM arranjos"
).get();

if (totalArranjos.total === 0) {
    const inserir = db.prepare(`
        INSERT INTO arranjos (nome, descricao, preco, imagem)
        VALUES (?, ?, ?, ?)
    `);

    inserir.run(
        "Essência",
        "Arranjo delicado em tons claros, perfeito para presentear.",
        129.90,
        "essencia.jpg"
    );

    inserir.run(
        "Jardim",
        "Uma composição alegre e cheia de personalidade.",
        159.90,
        "jardim.jpg"
    );

    inserir.run(
        "Serenidade",
        "Flores selecionadas em uma composição elegante.",
        189.90,
        "serenidade.jpg"
    );
}

//console para indicar que o banco de dados foi conectado com sucesso
console.log("Banco de dados da Lume conectado!");

module.exports = db;