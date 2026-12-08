//inicia o servidor na porta 3001
const app = require("./app");

const PORT = 3001;

app.listen(PORT, () => {
    console.log(`Servidor da Lume rodando na porta ${PORT}`);
});
