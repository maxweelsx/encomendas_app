const fornecedorService = require("../services/fornecedorService");

async function listar(req, res) {
  res.json(await fornecedorService.listar());
}

async function criar(req, res) {
  const fornecedor = await fornecedorService.criar(req.body);
  res.status(201).json(fornecedor);
}

async function atualizar(req, res) {
  const fornecedor = await fornecedorService.atualizar(Number(req.params.id), req.body);
  res.json(fornecedor);
}

async function remover(req, res) {
  await fornecedorService.remover(Number(req.params.id));
  res.status(204).send();
}

async function listarEncomendas(req, res) {
  const encomendas = await fornecedorService.listarEncomendasDoFornecedor(Number(req.params.id));
  res.json(encomendas);
}

module.exports = { listar, criar, atualizar, remover, listarEncomendas };
