//inicia o servidor na porta 3000
const app = require("./app");

const PORT = 3000;

app.listen(PORT, () => {
    console.log(`Servidor da Lume rodando na porta ${PORT}`);
});
