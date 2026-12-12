const { PrismaClient } = require("@prisma/client");
const prisma = new PrismaClient();

async function main() {

  const fornecedor = await prisma.fornecedor.upsert({
    where: { cnpj: "12345678000190" },
    update: {},
    create: {
      nomeEmpresa: "Empresa Exemplo LTDA",
      cnpj: "12345678000190",
    },
  });

  const ana = await prisma.cliente.upsert({
    where: { cpf: "12345678900" },
    update: {},
    create: {
      nome: "Ana Souza",
      cpf: "12345678900",
      dataNascimento: new Date("1995-04-12"),
    },
  });

  const carlos = await prisma.cliente.upsert({
    where: { cpf: "98765432100" },
    update: {},
    create: {
      nome: "Carlos Lima",
      cpf: "98765432100",
      dataNascimento: new Date("1988-11-03"),
    },
  });

  await prisma.encomenda.createMany({
    data: [
      {
        codigoRastreio: "BR123456789",
        remetente: "Loja Virtual XPTO",
        endereco: "Rua das Flores, 123 - Centro",
        clienteId: ana.id,
        fornecedorId: fornecedor.id,
        status: "AGUARDANDO_RETIRADA",
      },
      {
        codigoRastreio: "BR987654321",
        remetente: "Mercado Livre",
        endereco: "Av. Brasil, 500 - Jardim América",
        clienteId: ana.id,
        fornecedorId: fornecedor.id,
        status: "EM_TRANSITO",
      },
      {
        codigoRastreio: "BR555000111",
        remetente: "Amazon",
        endereco: "Rua dos Pinheiros, 45",
        clienteId: carlos.id,
        fornecedorId: fornecedor.id,
        status: "ENTREGUE",
        dataEntrega: new Date(),
      },
    ],
    skipDuplicates: true,
  });

  console.log("Seed concluído:");
  console.log("  Fornecedor -> Empresa Exemplo LTDA / CNPJ 12.345.678/0001-90");
  console.log("  Cliente 1  -> Ana Souza / CPF 123.456.789-00 / nasc. 12/04/1995");
  console.log("  Cliente 2  -> Carlos Lima / CPF 987.654.321-00 / nasc. 03/11/1988");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
