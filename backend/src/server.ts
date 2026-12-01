import express from "express";
import cors from "cors";
import routes from "./routes";
const app = express();

app.use(cors());
app.use(express.json());

const PORT = process.env.PORT || 3000;
app.use("/api", routes);
app.listen(PORT, () => {
    console.log(`Servidor rodando na porta ${PORT}`);
});