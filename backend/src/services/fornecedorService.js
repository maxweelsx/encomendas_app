const prisma = require("../prisma");
const AppError = require("../utils/AppError");
const { apenasDigitos } = require("../utils/validadores");

async function listar() {
  return prisma.fornecedor.findMany({ orderBy: { nomeEmpresa: "asc" } });
}

async function criar({ nomeEmpresa, cnpj }) {
  if (!nomeEmpresa || !cnpj) {
    throw new AppError("nomeEmpresa e cnpj são obrigatórios");
  }

  try {
    return await prisma.fornecedor.create({
      data: { nomeEmpresa: nomeEmpresa.trim(), cnpj: apenasDigitos(cnpj) },
    });
  } catch (e) {
    if (e.code === "P2002") throw new AppError("Já existe um fornecedor com esse CNPJ", 409);
    throw e;
  }
}

async function atualizar(id, { nomeEmpresa, cnpj }) {

  try {
    return await prisma.fornecedor.update({
      where: { id },
      data: {
        nomeEmpresa: nomeEmpresa?.trim(),
        cnpj: cnpj ? apenasDigitos(cnpj) : undefined,
      },
    });
  } catch (e) {
    if (e.code === "P2002") throw new AppError("Já existe um fornecedor com esse CNPJ", 409);
    if (e.code === "P2025") throw new AppError("Fornecedor não encontrado", 404);
    throw e;
  }
}

async function remover(id) {
  try {
    await prisma.fornecedor.delete({ where: { id } });
  } catch (e) {
    if (e.code === "P2025") throw new AppError("Fornecedor não encontrado", 404);
    if (e.code === "P2003") {
      throw new AppError("Não é possível excluir: este fornecedor tem encomendas vinculadas", 409);
    }
    throw e;
  }
}

async function listarEncomendasDoFornecedor(fornecedorId) {
  return prisma.encomenda.findMany({
    where: { fornecedorId },
    include: { cliente: true, fornecedor: true },
    orderBy: { dataRecebimento: "desc" },
  });
}

module.exports = { listar, criar, atualizar, remover, listarEncomendasDoFornecedor };
