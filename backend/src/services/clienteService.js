const prisma = require("../prisma");
const AppError = require("../utils/AppError");
const { apenasDigitos } = require("../utils/validadores");

async function listar() {
  return prisma.cliente.findMany({ orderBy: { nome: "asc" } });
}

async function criar({ nome, cpf, dataNascimento }) {
  if (!nome || !cpf || !dataNascimento) {
    throw new AppError("nome, cpf e dataNascimento são obrigatórios");
  }

  try {
    return await prisma.cliente.create({
      data: {
        nome: nome.trim(),
        cpf: apenasDigitos(cpf),
        dataNascimento: new Date(dataNascimento),
      },
    });
  } catch (e) {
    if (e.code === "P2002") throw new AppError("Já existe um cliente com esse CPF", 409);
    throw e;
  }
}

async function atualizar(id, { nome, cpf, dataNascimento }) {

  try {
    return await prisma.cliente.update({
      where: { id },
      data: {
        nome: nome?.trim(),
        cpf: cpf ? apenasDigitos(cpf) : undefined,
        dataNascimento: dataNascimento ? new Date(dataNascimento) : undefined,
      },
    });
  } catch (e) {
    if (e.code === "P2002") throw new AppError("Já existe um cliente com esse CPF", 409);
    if (e.code === "P2025") throw new AppError("Cliente não encontrado", 404);
    throw e;
  }
}

async function remover(id) {
  try {
    await prisma.cliente.delete({ where: { id } });
  } catch (e) {
    if (e.code === "P2025") throw new AppError("Cliente não encontrado", 404);
    if (e.code === "P2003") {
      throw new AppError("Não é possível excluir: este cliente tem encomendas vinculadas", 409);
    }
    throw e;
  }
}

async function listarEncomendasDoCliente(clienteId) {
  return prisma.encomenda.findMany({
    where: { clienteId },
    orderBy: { dataRecebimento: "desc" },
  });
}

module.exports = { listar, criar, atualizar, remover, listarEncomendasDoCliente };
