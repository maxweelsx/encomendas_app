const express = require("express");
const clienteController = require("../controllers/clienteController");
const asyncHandler = require("../utils/asyncHandler");

const router = express.Router();

router.get("/", asyncHandler(clienteController.listar));
router.post("/", asyncHandler(clienteController.criar));
router.put("/:id", asyncHandler(clienteController.atualizar));
router.delete("/:id", asyncHandler(clienteController.remover));
router.get("/:id/encomendas", asyncHandler(clienteController.listarEncomendas));

module.exports = router;
