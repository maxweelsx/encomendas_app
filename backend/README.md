# Encomendas — Backend

API em Node.js + Express + Prisma + MySQL para o sistema de gestão de
encomendas (clientes, fornecedores e encomendas). Este mesmo servidor
também serve as páginas do front-end (HTML/CSS/JS puro) da pasta
`../frontend`.

## Arquitetura

O código é organizado em camadas, cada uma com uma responsabilidade única:

```
src/
├── routes/        → define os endpoints e qual controller cada um chama
├── controllers/    → lida com req/res; não conhece regra de negócio
├── services/       → regra de negócio e acesso ao banco (Prisma)
├── middlewares/
│   └── errorHandler.js   → converte qualquer erro numa resposta JSON padronizada
├── utils/
│   ├── AppError.js       → erro com status HTTP, lançado pelos services
│   ├── asyncHandler.js   → encaminha erros assíncronos pro errorHandler
│   └── validadores.js    → validação de CPF/CNPJ (dígito verificador)
├── prisma.js        → instância única do Prisma Client
└── server.js         → monta o Express, registra rotas + errorHandler e serve o front-end
```

Fluxo de uma requisição: **rota → controller → service → Prisma**, e o
caminho de volta de qualquer erro é sempre **service → AppError →
errorHandler → resposta JSON**. Isso evita repetir `try/catch` em todo
lugar e mantém a regra de negócio isolada do Express.

## Estrutura esperada do projeto

```
projeto/
├── backend/    (esta pasta)
└── frontend/   (páginas HTML/CSS/JS — veja o README dentro dela)
```

O `backend/src/server.js` serve os arquivos de `frontend/` automaticamente,
então com o servidor rodando você acessa tudo por `http://localhost:3333`.

## Pré-requisitos

- Node.js 18 ou superior
- Docker (recomendado, para subir o MySQL) — ou um MySQL já instalado

## Como rodar localmente

1. Instale as dependências:
   ```bash
   npm install
   ```

2. Copie o arquivo de variáveis de ambiente:
   ```bash
   cp .env.example .env
   ```
   (No Windows: `copy .env.example .env`)

3. Suba o banco MySQL com Docker:
   ```bash
   docker compose up -d
   ```
   Isso cria um MySQL local na porta `3306`, banco `encomendas`, usuário
   `encomendas` / senha `encomendas` (já configurado no `.env.example`).

   Se já tiver um MySQL instalado, ajuste `DATABASE_URL` no `.env` em vez
   de rodar o Docker. Espere uns 10-15 segundos após o `docker compose up`
   antes do próximo passo — o MySQL demora um pouco pra inicializar.

4. Rode as migrations do Prisma (cria as tabelas no banco):
   ```bash
   npx prisma migrate dev
   ```

5. Popule o banco com dados de teste:
   ```bash
   npm run seed
   ```
   Isso cria:
   - Fornecedor: **Empresa Exemplo LTDA**, CNPJ `12.345.678/0001-90`
   - Cliente: **Ana Souza**, CPF `123.456.789-00`, nascimento `12/04/1995`
   - Cliente: **Carlos Lima**, CPF `987.654.321-00`, nascimento `03/11/1988`
   - 3 encomendas de exemplo com status diferentes

6. Inicie o servidor:
   ```bash
   npm run dev
   ```
   Acesse `http://localhost:3333/index.html` para abrir o front-end.

## Como ver os dados gravados no banco

- **Pelo terminal:** o `morgan` já está configurado — toda requisição que
  chegar na API aparece logada no terminal onde o `npm run dev` está rodando.
- **Visualmente:** rode `npm run studio` (ou `npx prisma studio`). Isso abre
  uma interface web em `http://localhost:5555` onde dá pra ver e editar
  as tabelas `Fornecedor`, `Cliente` e `Encomenda` diretamente.

## Endpoints

| Método | Rota | Descrição |
|---|---|---|
| GET | `/clientes` | Lista todos os clientes |
| POST | `/clientes` | Cadastra um novo cliente `{ nome, cpf, dataNascimento }` |
| PUT | `/clientes/:id` | Atualiza um cliente |
| DELETE | `/clientes/:id` | Exclui um cliente |
| GET | `/clientes/:id/encomendas` | Encomendas de um cliente específico |
| GET | `/fornecedores` | Lista todos os fornecedores |
| POST | `/fornecedores` | Cadastra um novo fornecedor `{ nomeEmpresa, cnpj }` |
| PUT | `/fornecedores/:id` | Atualiza um fornecedor |
| DELETE | `/fornecedores/:id` | Exclui um fornecedor |
| GET | `/fornecedores/:id/encomendas` | Encomendas cadastradas por um fornecedor específico |
| GET | `/encomendas?search=&status=&fornecedorId=` | Lista encomendas, com busca e filtros |
| GET | `/encomendas/:id` | Detalhe de uma encomenda |
| POST | `/encomendas` | Cadastra uma encomenda `{ ..., clienteId, fornecedorId }` |
| PUT | `/encomendas/:id` | Atualiza uma encomenda |
| PATCH | `/encomendas/:id/confirmar-recebimento` | Marca uma encomenda como entregue |
| DELETE | `/encomendas/:id` | Exclui uma encomenda |

## Validação de CPF/CNPJ

Ao cadastrar ou editar um cliente/fornecedor, o CPF e o CNPJ passam por
validação de dígito verificador de verdade (não só contagem de dígitos).
Alguns exemplos válidos pra testar:
- CPF: `111.444.777-35`
- CNPJ: `11.222.333/0001-81`

Os dados de teste do seed (`123.456.789-00`, `12.345.678/0001-90`) são só
para exibição/demonstração inicial — eles já estão no banco, então a
validação não é reaplicada a eles.

## Regras de negócio

- Uma encomenda nasce com status "Aguardando retirada" (se nenhum status
  for informado na criação).
- Uma encomenda com status "Entregue" ou "Devolvido" é considerada
  finalizada e não pode voltar para "Aguardando retirada".
- O código de rastreio é único — não é possível cadastrar duas encomendas
  com o mesmo código.
- Não é possível excluir um cliente ou fornecedor que tenha encomendas
  vinculadas (a API retorna erro explicando o motivo).
