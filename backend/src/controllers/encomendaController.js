const encomendaService = require("../services/encomendaService");

async function listar(req, res) {
  const { search, status, fornecedorId } = req.query;
  res.json(await encomendaService.listar({ search, status, fornecedorId }));
}

async function buscarPorId(req, res) {
  res.json(await encomendaService.buscarPorId(Number(req.params.id)));
}

async function criar(req, res) {
  const encomenda = await encomendaService.criar(req.body);
  res.status(201).json(encomenda);
}

async function atualizar(req, res) {
  const encomenda = await encomendaService.atualizar(Number(req.params.id), req.body);
  res.json(encomenda);
}

async function confirmarRecebimento(req, res) {
  const encomenda = await encomendaService.confirmarRecebimento(Number(req.params.id));
  res.json(encomenda);
}

async function remover(req, res) {
  await encomendaService.remover(Number(req.params.id));
  res.status(204).send();
}

module.exports = { listar, buscarPorId, criar, atualizar, confirmarRecebimento, remover };
