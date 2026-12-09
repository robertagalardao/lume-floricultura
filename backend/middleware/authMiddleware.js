//middleware para autenticação de usuários e autorização de administradores

//verifica se o usuário está logado
function autenticarUsuario(req, res, next) {
    if (!req.session.usuario) {
        return res.status(401).json({
            erro: "Faça login para acessar este recurso."
        });
    }

    next();
}

//verifica se o usuário logado é um administrador para usar recursos de admin 
function exigirAdmin(req, res, next) {
    if (req.session.usuario.tipo !== "admin") {
        return res.status(403).json({
            erro: "Acesso permitido somente para administradores."
        });
    }

    next();
}

//exporta as funções para serem usadas em outros arquivos
module.exports = {
    autenticarUsuario,
    exigirAdmin
};
