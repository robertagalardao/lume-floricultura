
const https = require("https");
const fs = require("fs");
const path = require("path");
const app = require("./app");

const opcoes = {
    key: fs.readFileSync(
        path.join(__dirname, "certificados/chave-privada.pem")
    ),
    cert: fs.readFileSync(
        path.join(__dirname, "certificados/certificado.pem")
    )
};

const PORT = 3001;

https.createServer(opcoes, app).listen(PORT, () => {
    console.log(`Servidor HTTPS da Lume rodando em https://localhost:${PORT}`);
});
