const STATUS_INFO = {
  AGUARDANDO_RETIRADA: { label: "Aguardando retirada", cor: "var(--status-aguardando)" },
  EM_TRANSITO: { label: "Em trânsito", cor: "var(--status-transito)" },
  ENTREGUE: { label: "Entregue", cor: "var(--status-entregue)" },
  DEVOLVIDO: { label: "Devolvido", cor: "var(--status-devolvido)" },
};

function statusLabel(status) {
  return (STATUS_INFO[status] || {}).label || status;
}
function statusCor(status) {
  return (STATUS_INFO[status] || {}).cor || "#999";
}

// Escapa texto antes de colocar em innerHTML (evita XSS e HTML quebrado).
function esc(valor) {
  return String(valor ?? "").replace(/[&<>"']/g, (c) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;",
  }[c]));
}

function capitalizar(texto) {
  return texto.charAt(0).toUpperCase() + texto.slice(1);
}

function badgeStatus(status) {
  const cor = statusCor(status);
  return `<span class="badge" style="background:color-mix(in srgb, ${cor} 18%, transparent);color:${cor}">${esc(statusLabel(status))}</span>`;
}

function mostrarToast(mensagem) {
  let toast = document.getElementById("toast-global");
  if (!toast) {
    toast = document.createElement("div");
    toast.id = "toast-global";
    toast.className = "toast";
    toast.setAttribute("role", "status");
    document.body.appendChild(toast);
  }
  toast.textContent = mensagem;
  toast.classList.add("mostrar");
  clearTimeout(toast._timer);
  toast._timer = setTimeout(() => toast.classList.remove("mostrar"), 2600);
}

function formatarDataHora(iso) {
  return iso ? new Date(iso).toLocaleDateString("pt-BR") : "";
}
