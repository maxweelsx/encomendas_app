const AppError = require("../utils/AppError");

/// Converte qualquer erro lançado pelos services/controllers numa resposta
/// JSON padronizada. Deve ser o ÚLTIMO app.use() no server.js.
// eslint-disable-next-line no-unused-vars
function errorHandler(err, req, res, next) {
  if (err instanceof AppError) {
    return res.status(err.statusCode).json({ erro: err.message });
  }

  // Erro do Prisma que escapou do service (ex: P2002, P2025, P2003)
  // tratado de forma genérica caso algum service não tenha convertido.
  if (err.code === "P2002") {
    return res.status(409).json({ erro: "Já existe um registro com esse valor único" });
  }
  if (err.code === "P2025") {
    return res.status(404).json({ erro: "Registro não encontrado" });
  }
  if (err.code === "P2003") {
    return res.status(409).json({ erro: "Não é possível excluir: existem registros vinculados" });
  }

  console.error(err);
  return res.status(500).json({ erro: "Erro interno no servidor" });
}

module.exports = errorHandler;
