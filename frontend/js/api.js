// O próprio backend serve este front-end, então usamos caminhos relativos.
const Api = (() => {
  async function requisitar(metodo, caminho, corpo) {
    const resp = await fetch(caminho, {
      method: metodo,
      headers: corpo ? { "Content-Type": "application/json" } : undefined,
      body: corpo ? JSON.stringify(corpo) : undefined,
    });

    if (resp.status === 204) return null;

    let dados = null;
    try {
      dados = await resp.json();
    } catch (_) {
      // sem corpo JSON
    }

    if (!resp.ok) {
      throw new Error((dados && dados.erro) || `Erro inesperado (${resp.status})`);
    }
    return dados;
  }

  return {
    // Clientes
    listarClientes: () => requisitar("GET", "/clientes"),
    criarCliente: (dados) => requisitar("POST", "/clientes", dados),
    atualizarCliente: (id, dados) => requisitar("PUT", `/clientes/${id}`, dados),
    removerCliente: (id) => requisitar("DELETE", `/clientes/${id}`),

    // Fornecedores
    listarFornecedores: () => requisitar("GET", "/fornecedores"),
    criarFornecedor: (dados) => requisitar("POST", "/fornecedores", dados),
    atualizarFornecedor: (id, dados) => requisitar("PUT", `/fornecedores/${id}`, dados),
    removerFornecedor: (id) => requisitar("DELETE", `/fornecedores/${id}`),

    // Encomendas
    listarEncomendas: () => requisitar("GET", "/encomendas"),
    criarEncomenda: (dados) => requisitar("POST", "/encomendas", dados),
    atualizarEncomenda: (id, dados) => requisitar("PUT", `/encomendas/${id}`, dados),
    confirmarRecebimento: (id) => requisitar("PATCH", `/encomendas/${id}/confirmar-recebimento`),
    removerEncomenda: (id) => requisitar("DELETE", `/encomendas/${id}`),
  };
})();
