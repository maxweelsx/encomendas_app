# Encomendas — Sistema de Gestão de Entregas

Projeto acadêmico de CRUD com persistência em banco de dados, busca e
interface organizada. Permite gerenciar **Clientes** (destinatários),
**Fornecedores** e **Encomendas**, com as quatro operações de CRUD e busca
em cada uma delas.

## Tecnologias

- **Backend:** Node.js, Express, Prisma ORM, MySQL
- **Frontend:** HTML, CSS e JavaScript puro (sem frameworks)
- **Infraestrutura local:** Docker (para o banco de dados)

## Estrutura do repositório

```
.
├── backend/    → API REST (Node.js + Express + Prisma + MySQL)
└── frontend/   → Painel web (HTML/CSS/JS puro)
```

## Como configurar o banco de dados e rodar o projeto localmente

1. Clone o repositório e entre na pasta `backend`:
   ```bash
   git clone <URL_DO_REPOSITORIO>
   cd <pasta-do-projeto>/backend
   ```

2. Instale as dependências:
   ```bash
   npm install
   ```

3. Copie o arquivo de variáveis de ambiente:
   ```bash
   cp .env.example .env
   ```

4. Suba o banco MySQL com Docker (cria usuário, senha e banco já
   configurados no `.env.example`):
   ```bash
   docker compose up -d
   ```
   Aguarde uns 10-15 segundos para o MySQL terminar de inicializar.

5. Crie as tabelas no banco rodando as migrations do Prisma:
   ```bash
   npx prisma migrate dev
   ```

6. Popule o banco com dados de exemplo:
   ```bash
   npm run seed
   ```

7. Inicie o servidor:
   ```bash
   npm run dev
   ```

8. Acesse no navegador:
   ```
   http://localhost:3333/index.html
   ```

O próprio backend serve as páginas do front-end — não é necessário rodar
nenhum servidor adicional nem configurar CORS.

Instruções mais detalhadas (incluindo como visualizar os dados do banco
diretamente, lista completa de endpoints e regras de negócio) estão em
[`backend/README.md`](./backend/README.md) e
[`frontend/README.md`](./frontend/README.md).

## Funcionalidades

- **CRUD completo** em três entidades: Clientes, Fornecedores e Encomendas
- **Busca** em tempo real nas três telas, filtrando por nome, documento,
  código de rastreio ou status
- **Validação de CPF/CNPJ** com dígito verificador real
- **Regras de negócio**: código de rastreio único, status de entrega com
  transições controladas, proteção contra exclusão de registros vinculados

## Vídeo de demonstração

https://drive.google.com/file/d/1zj5G-sCggwrFMeyw6elmDxdc_uKgRE7d/view?usp=sharing

## Link do repositório

https://github.com/maxweelsx/encomendas_app