const express = require("express");
const router = express.Router();

const encomendaController = require("../controllers/encomendaController");
const { autenticarUsuario } = require("../middleware/authMiddleware");

//criar encomenda
router.post("/", autenticarUsuario, encomendaController.criarEncomenda);

//listar encomendas
router.get("/", autenticarUsuario, encomendaController.listarEncomendas);

//cancelar encomenda    
router.patch("/:id/cancelar", autenticarUsuario, encomendaController.cancelarEncomenda);

module.exports = router;
