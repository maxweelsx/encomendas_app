// Aplica máscara automaticamente enquanto a pessoa digita só números.
// Uso: aplicarMascaraCpf(document.querySelector('#cpf'))

function somenteDigitos(texto) {
  return (texto || "").replace(/\D/g, "");
}

function formatarCpf(digitos) {
  const d = digitos.slice(0, 11);
  let r = "";
  for (let i = 0; i < d.length; i++) {
    r += d[i];
    if (i === 2 || i === 5) r += ".";
    if (i === 8) r += "-";
  }
  return r;
}

function formatarCnpj(digitos) {
  const d = digitos.slice(0, 14);
  let r = "";
  for (let i = 0; i < d.length; i++) {
    r += d[i];
    if (i === 1 || i === 4) r += ".";
    if (i === 7) r += "/";
    if (i === 11) r += "-";
  }
  return r;
}

function formatarData(digitos) {
  const d = digitos.slice(0, 8);
  let r = "";
  for (let i = 0; i < d.length; i++) {
    r += d[i];
    if (i === 1 || i === 3) r += "/";
  }
  return r;
}

function aplicarMascara(input, formatador) {
  input.addEventListener("input", () => {
    const pos = input.selectionStart;
    const antes = input.value.length;
    input.value = formatador(somenteDigitos(input.value));
    const depois = input.value.length;
    input.selectionStart = input.selectionEnd = pos + (depois - antes);
  });
}

function aplicarMascaraCpf(input) {
  aplicarMascara(input, formatarCpf);
}
function aplicarMascaraCnpj(input) {
  aplicarMascara(input, formatarCnpj);
}
function aplicarMascaraData(input) {
  aplicarMascara(input, formatarData);
}

// Converte "DD/MM/AAAA" em "AAAA-MM-DD" (formato que a API/input date aceita),
// ou null se inválido.
function dataDigitadaParaIso(texto) {
  const m = /^(\d{2})\/(\d{2})\/(\d{4})$/.exec(texto || "");
  if (!m) return null;
  const [_, dia, mes, ano] = m;
  const d = Number(dia), mo = Number(mes), a = Number(ano);
  if (mo < 1 || mo > 12) return null;
  const data = new Date(a, mo - 1, d);
  if (data.getFullYear() !== a || data.getMonth() !== mo - 1 || data.getDate() !== d) return null;
  if (data > new Date()) return null;
  return `${ano}-${mes}-${dia}`;
}

function dataIsoParaTexto(iso) {
  if (!iso) return "";
  const [ano, mes, dia] = iso.substring(0, 10).split("-");
  return `${dia}/${mes}/${ano}`;
}
