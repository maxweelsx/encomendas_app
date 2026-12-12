const express = require("express");
const fornecedorController = require("../controllers/fornecedorController");
const asyncHandler = require("../utils/asyncHandler");

const router = express.Router();

router.get("/", asyncHandler(fornecedorController.listar));
router.post("/", asyncHandler(fornecedorController.criar));
router.put("/:id", asyncHandler(fornecedorController.atualizar));
router.delete("/:id", asyncHandler(fornecedorController.remover));
router.get("/:id/encomendas", asyncHandler(fornecedorController.listarEncomendas));

module.exports = router;
