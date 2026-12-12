require("dotenv").config();
const path = require("path");
const express = require("express");
const cors = require("cors");
const morgan = require("morgan");

const clientesRoutes = require("./routes/clientes");
const encomendasRoutes = require("./routes/encomendas");
const fornecedoresRoutes = require("./routes/fornecedores");
const errorHandler = require("./middlewares/errorHandler");

const app = express();

app.use(cors());
app.use(express.json());
app.use(morgan("dev"));

app.use("/clientes", clientesRoutes);
app.use("/encomendas", encomendasRoutes);
app.use("/fornecedores", fornecedoresRoutes);


app.use(express.static(path.join(__dirname, "..", "..", "frontend")));


app.use(errorHandler);

const PORT = process.env.PORT || 3333;
app.listen(PORT, () => {
  console.log(`Servidor rodando em http://localhost:${PORT}`);
});
