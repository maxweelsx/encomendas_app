const express = require("express");
const encomendaController = require("../controllers/encomendaController");
const asyncHandler = require("../utils/asyncHandler");

const router = express.Router();

router.get("/", asyncHandler(encomendaController.listar));
router.get("/:id", asyncHandler(encomendaController.buscarPorId));
router.post("/", asyncHandler(encomendaController.criar));
router.put("/:id", asyncHandler(encomendaController.atualizar));
router.patch("/:id/confirmar-recebimento", asyncHandler(encomendaController.confirmarRecebimento));
router.delete("/:id", asyncHandler(encomendaController.remover));

module.exports = router;
