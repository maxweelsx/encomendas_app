const clienteService = require("../services/clienteService");

async function listar(req, res) {
  res.json(await clienteService.listar());
}

async function criar(req, res) {
  const cliente = await clienteService.criar(req.body);
  res.status(201).json(cliente);
}

async function atualizar(req, res) {
  const cliente = await clienteService.atualizar(Number(req.params.id), req.body);
  res.json(cliente);
}

async function remover(req, res) {
  await clienteService.remover(Number(req.params.id));
  res.status(204).send();
}

async function listarEncomendas(req, res) {
  const encomendas = await clienteService.listarEncomendasDoCliente(Number(req.params.id));
  res.json(encomendas);
}

module.exports = { listar, criar, atualizar, remover, listarEncomendas };
