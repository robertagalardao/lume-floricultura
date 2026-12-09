const express = require("express");
const router = express.Router();

const encomendaController = require("../controllers/encomendaController");
const { autenticarUsuario } = require("../middleware/authMiddleware");

// CRIAR ENCOMENDA
router.post("/", autenticarUsuario, encomendaController.criarEncomenda);

// LISTAR ENCOMENDAS
router.get("/", autenticarUsuario, encomendaController.listarEncomendas);

// CANCELAR ENCOMENDA
router.patch("/:id/cancelar", autenticarUsuario, encomendaController.cancelarEncomenda);

module.exports = router;
