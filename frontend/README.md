# Encomendas — Front-end (HTML/CSS/JS puro)

Painel único de gestão com três abas — **Encomendas**, **Clientes** e
**Fornecedores** — cada uma com CRUD completo e busca. Sem frameworks:
HTML, CSS e JavaScript puro.

## Como rodar

Esta pasta deve ficar **ao lado** da pasta `backend` (como irmã dela):

```
projeto/
├── backend/
└── frontend/   (esta pasta)
```

O próprio backend já serve estes arquivos automaticamente. Depois de seguir
o `README.md` do backend e rodar `npm run dev`, acesse:

```
http://localhost:3333/index.html
```

Não é preciso instalar nada nem rodar um segundo servidor.

## Estrutura

```
frontend/
├── index.html         → página única: abas + tabela + modais de criar/editar/excluir
├── css/
│   └── styles.css      → paleta de cores e componentes reutilizáveis
└── js/
    ├── api.js           → chamadas à API (fetch)
    ├── app.js            → lógica das 3 abas (CRUD genérico configurável)
    ├── formatadores.js    → máscara de CPF/CNPJ/data
    └── ui.js              → toast, badges de status, escape de HTML
```

## Como funciona

O `app.js` define um objeto `ABAS` com a configuração de cada aba
(campos do formulário, colunas da tabela, chamadas de API). O restante do
código — carregar lista, abrir formulário, salvar, excluir — é genérico e
reaproveitado pelas três abas, então adicionar uma nova entidade no futuro
significaria só acrescentar mais uma configuração em `ABAS`.

A busca filtra os registros já carregados no navegador (client-side), sem
nova chamada à API a cada tecla digitada.

## Encomendas: status e regra de negócio

Uma encomenda com status "Entregue" ou "Devolvido" é considerada
finalizada — o backend rejeita a tentativa de voltar o status pra
"Aguardando retirada" nesse caso.
