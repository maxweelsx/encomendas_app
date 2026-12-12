/// Envolve uma função de controller assíncrona e encaminha qualquer erro
/// pro Express (next(erro)), que cai no errorHandler. Sem isso, cada
/// controller precisaria do próprio try/catch repetido.
function asyncHandler(fn) {
  return (req, res, next) => {
    Promise.resolve(fn(req, res, next)).catch(next);
  };
}

module.exports = asyncHandler;
