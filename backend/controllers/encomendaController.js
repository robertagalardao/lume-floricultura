//lógica de negócio para o gerenciamento de encomendas, executa as operações no banco de dados
const db = require("../database");

//cria uma nova encomenda
function criarEncomenda(req, res) {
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
}

//lista/faz select de todas as encomendas do usuário logado
function listarEncomendas(req, res) {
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
}

//cancela uma encomenda do usuário logado, se ela estiver pendente
function cancelarEncomenda(req, res) {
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
}

//exporta as funções do controller de encomendas
module.exports = {
    criarEncomenda,
    listarEncomendas,
    cancelarEncomenda
};
