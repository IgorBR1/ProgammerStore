import express from "express";
import cors from "cors";
import swaggerUi from "swagger-ui-express";

import routes from "./routes";
import swaggerDocument from "./config/swagger";

const app = express();

app.use(cors());
app.use(express.json());

app.use(
    "/api/docs",
    swaggerUi.serve,
    swaggerUi.setup(swaggerDocument)
);

const PORT = process.env.PORT || 3000;

app.use("/api", routes);

app.listen(PORT, () => {
    console.log(`Servidor rodando na porta ${PORT}`);
});