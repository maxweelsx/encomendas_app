// Cada aba é descrita por uma configuração: campos do formulário, colunas
// da tabela e funções da API. O CRUD (listar, criar, editar, excluir) é
// o mesmo para as três — só muda a configuração.

const estado = { encomendas: [], clientes: [], fornecedores: [] };

const ABAS = {
  encomendas: {
    singular: "encomenda",
    botaoNovo: "Nova encomenda",
    busca: "Buscar por código, remetente, cliente ou status",
    vazio: "Nenhuma encomenda cadastrada. Use “Nova encomenda” para começar.",
    api: {
      listar: () => Api.listarEncomendas(),
      criar: (d) => Api.criarEncomenda(d),
      atualizar: (id, d) => Api.atualizarEncomenda(id, d),
      remover: (id) => Api.removerEncomenda(id),
    },
    nome: (e) => e.codigoRastreio,
    texto: (e) =>
      [e.codigoRastreio, e.remetente, e.cliente?.nome, e.fornecedor?.nomeEmpresa, statusLabel(e.status)].join(" "),
    campos: [
      { nome: "codigoRastreio", rotulo: "Código de rastreio", obrigatorio: true },
      { nome: "remetente", rotulo: "Remetente", obrigatorio: true },
      { nome: "clienteId", rotulo: "Cliente (destinatário)", tipo: "select", obrigatorio: true, numero: true,
        opcoes: () => estado.clientes.map((c) => [c.id, c.nome]) },
      { nome: "fornecedorId", rotulo: "Fornecedor", tipo: "select", obrigatorio: true, numero: true,
        opcoes: () => estado.fornecedores.map((f) => [f.id, f.nomeEmpresa]) },
      { nome: "endereco", rotulo: "Endereço de entrega", obrigatorio: true },
      { nome: "observacoes", rotulo: "Observações (opcional)", tipo: "textarea" },
      { nome: "status", rotulo: "Status", tipo: "select", padrao: "AGUARDANDO_RETIRADA",
        opcoes: () => Object.entries(STATUS_INFO).map(([v, i]) => [v, i.label]) },
    ],
    colunas: [
      ["Código", (e) => `<strong>${esc(e.codigoRastreio)}</strong>`],
      ["Cliente", (e) => esc(e.cliente?.nome)],
      ["Fornecedor", (e) => esc(e.fornecedor?.nomeEmpresa)],
      ["Remetente", (e) => esc(e.remetente)],
      ["Status", (e) => badgeStatus(e.status)],
      ["Recebida em", (e) => formatarDataHora(e.dataRecebimento)],
    ],
    acaoExtra: (e) =>
      e.status === "ENTREGUE" || e.status === "DEVOLVIDO"
        ? ""
        : `<button class="link" data-acao="entregar" data-id="${e.id}">Marcar como entregue</button>`,
  },

  clientes: {
    singular: "cliente",
    botaoNovo: "Novo cliente",
    busca: "Buscar por nome ou CPF",
    vazio: "Nenhum cliente cadastrado. Use “Novo cliente” para começar.",
    api: {
      listar: () => Api.listarClientes(),
      criar: (d) => Api.criarCliente(d),
      atualizar: (id, d) => Api.atualizarCliente(id, d),
      remover: (id) => Api.removerCliente(id),
    },
    nome: (c) => c.nome,
    texto: (c) => `${c.nome} ${c.cpf} ${formatarCpf(c.cpf)}`,
    campos: [
      { nome: "nome", rotulo: "Nome completo", obrigatorio: true },
      { nome: "cpf", rotulo: "CPF", obrigatorio: true, mascara: aplicarMascaraCpf, paraTela: formatarCpf },
      { nome: "dataNascimento", rotulo: "Data de nascimento", obrigatorio: true, placeholder: "DD/MM/AAAA",
        mascara: aplicarMascaraData, paraTela: dataIsoParaTexto,
        paraApi: (v) => {
          const iso = dataDigitadaParaIso(v);
          if (!iso) throw new Error("Informe uma data de nascimento válida (DD/MM/AAAA)");
          return iso;
        } },
    ],
    colunas: [
      ["Nome", (c) => `<strong>${esc(c.nome)}</strong>`],
      ["CPF", (c) => formatarCpf(c.cpf)],
      ["Nascimento", (c) => dataIsoParaTexto(c.dataNascimento)],
    ],
  },

  fornecedores: {
    singular: "fornecedor",
    botaoNovo: "Novo fornecedor",
    busca: "Buscar por nome ou CNPJ",
    vazio: "Nenhum fornecedor cadastrado. Use “Novo fornecedor” para começar.",
    api: {
      listar: () => Api.listarFornecedores(),
      criar: (d) => Api.criarFornecedor(d),
      atualizar: (id, d) => Api.atualizarFornecedor(id, d),
      remover: (id) => Api.removerFornecedor(id),
    },
    nome: (f) => f.nomeEmpresa,
    texto: (f) => `${f.nomeEmpresa} ${f.cnpj} ${formatarCnpj(f.cnpj)}`,
    campos: [
      { nome: "nomeEmpresa", rotulo: "Nome da empresa", obrigatorio: true },
      { nome: "cnpj", rotulo: "CNPJ", obrigatorio: true, mascara: aplicarMascaraCnpj, paraTela: formatarCnpj },
    ],
    colunas: [
      ["Empresa", (f) => `<strong>${esc(f.nomeEmpresa)}</strong>`],
      ["CNPJ", (f) => formatarCnpj(f.cnpj)],
    ],
  },
};

let abaAtual = "encomendas";
let editandoId = null;
let excluindoId = null;

const $ = (id) => document.getElementById(id);

// ---------- Listagem ----------

async function carregar(aba) {
  try {
    estado[aba] = await ABAS[aba].api.listar();
  } catch (e) {
    mostrarToast(e.message);
  }
  if (aba === abaAtual) renderizar();
}

function renderizar() {
  const cfg = ABAS[abaAtual];
  const termo = $("busca").value.trim().toLowerCase();
  const itens = estado[abaAtual].filter((i) => !termo || cfg.texto(i).toLowerCase().includes(termo));

  if (itens.length === 0) {
    $("tabela").innerHTML = `<div class="lista-vazia">${
      estado[abaAtual].length === 0 ? cfg.vazio : `Nenhum resultado para “${esc($("busca").value)}”.`
    }</div>`;
    return;
  }

  const cabecalho = cfg.colunas.map(([t]) => `<th>${t}</th>`).join("") + "<th>Ações</th>";
  const linhas = itens
    .map((i) => {
      const celulas = cfg.colunas.map(([, f]) => `<td>${f(i)}</td>`).join("");
      const extra = cfg.acaoExtra ? cfg.acaoExtra(i) : "";
      return `<tr>${celulas}<td class="acoes">
        ${extra}
        <button class="link" data-acao="editar" data-id="${i.id}">Editar</button>
        <button class="link perigo" data-acao="excluir" data-id="${i.id}">Excluir</button>
      </td></tr>`;
    })
    .join("");

  $("tabela").innerHTML = `<div class="tabela-wrap"><table>
    <thead><tr>${cabecalho}</tr></thead><tbody>${linhas}</tbody></table></div>`;
}

function trocarAba(aba) {
  abaAtual = aba;
  document.querySelectorAll("#abas button").forEach((b) => b.classList.toggle("ativa", b.dataset.aba === aba));
  $("btn-novo").textContent = "+ " + ABAS[aba].botaoNovo;
  $("busca").placeholder = ABAS[aba].busca;
  $("busca").value = "";
  renderizar();
}

// ---------- Formulário (criar / editar) ----------

function abrirFormulario(id) {
  const cfg = ABAS[abaAtual];
  const item = id ? estado[abaAtual].find((i) => i.id === id) : null;
  editandoId = id || null;

  $("form-titulo").textContent = item ? `Editar ${cfg.singular}` : cfg.botaoNovo;
  $("form-salvar").textContent = item ? "Salvar alterações" : "Cadastrar";
  $("form-erro").hidden = true;

  $("form-campos").innerHTML = cfg.campos
    .map((c) => {
      const bruto = item ? item[c.nome] : c.padrao;
      const valor = bruto == null ? "" : c.paraTela ? c.paraTela(bruto) : bruto;
      const attrs = `id="campo-${c.nome}" name="${c.nome}"${c.obrigatorio ? " required" : ""}`;
      let controle;
      if (c.tipo === "select") {
        const opcoes = c.opcoes().map(([v, t]) => `<option value="${esc(v)}"${String(v) === String(valor) ? " selected" : ""}>${esc(t)}</option>`);
        controle = `<select ${attrs}>${opcoes.join("")}</select>`;
      } else if (c.tipo === "textarea") {
        controle = `<textarea ${attrs} rows="2">${esc(valor)}</textarea>`;
      } else {
        controle = `<input ${attrs} value="${esc(valor)}" placeholder="${esc(c.placeholder || "")}" ${c.mascara ? 'inputmode="numeric"' : ""} />`;
      }
      return `<label for="campo-${c.nome}">${c.rotulo}</label>${controle}`;
    })
    .join("");

  cfg.campos.forEach((c) => c.mascara && c.mascara($(`campo-${c.nome}`)));
  $("dlg-form").showModal();
}

$("form").addEventListener("submit", async (ev) => {
  ev.preventDefault();
  const cfg = ABAS[abaAtual];
  const erro = $("form-erro");
  erro.hidden = true;

  try {
    const dados = {};
    for (const c of cfg.campos) {
      let v = $(`campo-${c.nome}`).value.trim();
      if (c.obrigatorio && !v) throw new Error(`Preencha o campo “${c.rotulo}”`);
      if (c.paraApi) v = c.paraApi(v);
      dados[c.nome] = c.numero ? Number(v) : v;
    }

    $("form-salvar").disabled = true;
    if (editandoId) await cfg.api.atualizar(editandoId, dados);
    else await cfg.api.criar(dados);

    $("dlg-form").close();
    mostrarToast(editandoId ? `${capitalizar(cfg.singular)} atualizado(a)` : `${capitalizar(cfg.singular)} cadastrado(a)`);
    carregar(abaAtual);
  } catch (e) {
    erro.textContent = e.message;
    erro.hidden = false;
  } finally {
    $("form-salvar").disabled = false;
  }
});

// ---------- Exclusão ----------

function abrirExclusao(id) {
  const cfg = ABAS[abaAtual];
  const item = estado[abaAtual].find((i) => i.id === id);
  excluindoId = id;
  $("excluir-titulo").textContent = `Excluir ${cfg.singular}`;
  $("excluir-texto").textContent = `Excluir “${cfg.nome(item)}”? Essa ação não pode ser desfeita.`;
  $("excluir-erro").hidden = true;
  $("dlg-excluir").showModal();
}

$("excluir-confirmar").addEventListener("click", async () => {
  const cfg = ABAS[abaAtual];
  try {
    await cfg.api.remover(excluindoId);
    $("dlg-excluir").close();
    mostrarToast(`${capitalizar(cfg.singular)} excluído(a)`);
    carregar(abaAtual);
  } catch (e) {
    // Ex.: cliente/fornecedor com encomendas vinculadas
    $("excluir-erro").textContent = e.message;
    $("excluir-erro").hidden = false;
  }
});

// ---------- Eventos ----------

$("tabela").addEventListener("click", async (ev) => {
  const btn = ev.target.closest("button[data-acao]");
  if (!btn) return;
  const id = Number(btn.dataset.id);
  if (btn.dataset.acao === "editar") abrirFormulario(id);
  if (btn.dataset.acao === "excluir") abrirExclusao(id);
  if (btn.dataset.acao === "entregar") {
    try {
      await Api.confirmarRecebimento(id);
      mostrarToast("Encomenda marcada como entregue");
      carregar("encomendas");
    } catch (e) {
      mostrarToast(e.message);
    }
  }
});

$("abas").addEventListener("click", (ev) => {
  const b = ev.target.closest("button[data-aba]");
  if (b) trocarAba(b.dataset.aba);
});
$("busca").addEventListener("input", renderizar);
$("btn-novo").addEventListener("click", () => abrirFormulario());
$("form-fechar").addEventListener("click", () => $("dlg-form").close());
$("form-cancelar").addEventListener("click", () => $("dlg-form").close());
$("excluir-cancelar").addEventListener("click", () => $("dlg-excluir").close());

// ---------- Início ----------

trocarAba("encomendas");
// Clientes e fornecedores também alimentam os selects do formulário de encomenda.
["clientes", "fornecedores", "encomendas"].forEach(carregar);
