const prisma = require("../prisma");
const AppError = require("../utils/AppError");

const STATUS_VALIDOS = ["AGUARDANDO_RETIRADA", "EM_TRANSITO", "ENTREGUE", "DEVOLVIDO"];
const INCLUIR = { cliente: true, fornecedor: true };

async function listar({ search, status, fornecedorId } = {}) {
  const where = {};
  if (status && STATUS_VALIDOS.includes(status)) where.status = status;
  if (fornecedorId) where.fornecedorId = Number(fornecedorId);
  if (search) {
    where.OR = [
      { codigoRastreio: { contains: search } },
      { remetente: { contains: search } },
      { cliente: { nome: { contains: search } } },
    ];
  }

  return prisma.encomenda.findMany({
    where,
    include: INCLUIR,
    orderBy: { dataRecebimento: "desc" },
  });
}

async function buscarPorId(id) {
  const encomenda = await prisma.encomenda.findUnique({ where: { id }, include: INCLUIR });
  if (!encomenda) throw new AppError("Encomenda não encontrada", 404);
  return encomenda;
}

// RN01: campos obrigatórios / RN02: status inicial padrão (se não informado)
async function criar({ codigoRastreio, remetente, endereco, clienteId, fornecedorId, observacoes, status }) {
  if (!codigoRastreio || !remetente || !endereco || !clienteId || !fornecedorId) {
    throw new AppError("codigoRastreio, remetente, endereco, clienteId e fornecedorId são obrigatórios");
  }
  if (status && !STATUS_VALIDOS.includes(status)) {
    throw new AppError("Status inválido");
  }

  const statusFinal = status || "AGUARDANDO_RETIRADA";

  try {
    return await prisma.encomenda.create({
      data: {
        codigoRastreio,
        remetente,
        endereco,
        observacoes: observacoes || null,
        clienteId: Number(clienteId),
        fornecedorId: Number(fornecedorId),
        status: statusFinal,
        dataEntrega: statusFinal === "ENTREGUE" ? new Date() : null,
      },
      include: INCLUIR,
    });
  } catch (e) {
    if (e.code === "P2002") {
      throw new AppError("Já existe uma encomenda com esse código de rastreio", 409);
    }
    if (e.code === "P2003") {
      throw new AppError("Cliente ou fornecedor não encontrado", 404);
    }
    throw e;
  }
}

async function atualizar(id, dados) {
  const { codigoRastreio, remetente, endereco, clienteId, fornecedorId, observacoes, status } = dados;

  if (status && !STATUS_VALIDOS.includes(status)) {
    throw new AppError("Status inválido");
  }

  const atual = await prisma.encomenda.findUnique({ where: { id } });
  if (!atual) throw new AppError("Encomenda não encontrada", 404);

  // RN05: finalizada (Entregue/Devolvido) não pode voltar para Aguardando retirada
  const finalizada = atual.status === "ENTREGUE" || atual.status === "DEVOLVIDO";
  if (finalizada && status === "AGUARDANDO_RETIRADA") {
    throw new AppError("Uma encomenda finalizada não pode voltar para Aguardando retirada");
  }

  // Só mexe em dataEntrega quando o status foi enviado:
  // vira ENTREGUE -> mantém a data existente ou grava agora; outro status -> limpa.
  let dataEntrega;
  if (status) {
    dataEntrega = status === "ENTREGUE" ? atual.dataEntrega ?? new Date() : null;
  }

  try {
    return await prisma.encomenda.update({
      where: { id },
      data: {
        codigoRastreio,
        remetente,
        endereco,
        observacoes: observacoes === undefined ? undefined : observacoes || null,
        clienteId: clienteId ? Number(clienteId) : undefined,
        fornecedorId: fornecedorId ? Number(fornecedorId) : undefined,
        status,
        dataEntrega,
      },
      include: INCLUIR,
    });
  } catch (e) {
    if (e.code === "P2002") {
      throw new AppError("Já existe uma encomenda com esse código de rastreio", 409);
    }
    if (e.code === "P2003") {
      throw new AppError("Cliente ou fornecedor não encontrado", 404);
    }
    throw e;
  }
}

// RN04: marcar como entregue (atalho da tabela)
async function confirmarRecebimento(id) {
  const atual = await prisma.encomenda.findUnique({ where: { id } });
  if (!atual) throw new AppError("Encomenda não encontrada", 404);

  if (atual.status === "ENTREGUE" || atual.status === "DEVOLVIDO") {
    throw new AppError("Esta encomenda já está finalizada");
  }

  return prisma.encomenda.update({
    where: { id },
    data: { status: "ENTREGUE", dataEntrega: new Date() },
    include: INCLUIR,
  });
}

async function remover(id) {
  try {
    await prisma.encomenda.delete({ where: { id } });
  } catch (e) {
    if (e.code === "P2025") throw new AppError("Encomenda não encontrada", 404);
    throw e;
  }
}

module.exports = {
  STATUS_VALIDOS,
  listar,
  buscarPorId,
  criar,
  atualizar,
  confirmarRecebimento,
  remover,
};
