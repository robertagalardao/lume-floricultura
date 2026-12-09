const express = require("express");
const router = express.Router();

const arranjoController = require("../controllers/arranjoController");
const { autenticarUsuario, exigirAdmin } = require("../middleware/authMiddleware");

// LISTAR ARRANJOS
router.get("/", arranjoController.listarArranjos);

// CADASTRAR ARRANJO
router.post("/", autenticarUsuario, exigirAdmin, arranjoController.cadastrarArranjo);

// ATUALIZAR ARRANJO
router.put("/:id", autenticarUsuario, exigirAdmin, arranjoController.atualizarArranjo);

// EXCLUIR ARRANJO
router.delete("/:id", autenticarUsuario, exigirAdmin, arranjoController.excluirArranjo);

module.exports = router;
