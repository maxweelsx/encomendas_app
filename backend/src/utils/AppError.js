/// Erro de aplicação com status HTTP embutido. Services lançam este erro
/// em vez de responder diretamente — quem decide o formato da resposta
/// é sempre o errorHandler, num lugar só.
class AppError extends Error {
  constructor(message, statusCode = 400) {
    super(message);
    this.name = "AppError";
    this.statusCode = statusCode;
  }
}

module.exports = AppError;
