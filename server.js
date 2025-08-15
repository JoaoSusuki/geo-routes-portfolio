const express = require("express");
const cors = require("cors");
const geoRoutes = require("./routes/geoRoutes"); // importa a API de rotas
require("dotenv").config();
const path = require("path");

const app = express();
app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, "public"))); // front-end

app.use("/api/geo", geoRoutes); // todas as rotas do geoRoutes começam com /api/geo

app.listen(process.env.PORT, () => {
  console.log(`🚀 Servidor rodando na porta ${process.env.PORT}`);
});
