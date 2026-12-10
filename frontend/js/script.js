
const productGrid = document.getElementById("product-grid");

// Imagens utilizadas nos cards da Lume
const imagens = {
    "Essência": "https://images.unsplash.com/photo-1520763185298-1b434c919102?w=800",
    "Jardim": "https://images.unsplash.com/photo-1561181286-d3fee7d55364?w=800",
    "Serenidade": "https://images.unsplash.com/photo-1494972308805-463bc619d34e?w=800"
};

// Busca os arranjos na API
async function carregarArranjos() {
    try {
        const resposta = await fetch("/api/arranjos");

        if (!resposta.ok) {
            throw new Error("Não foi possível carregar os arranjos.");
        }

        const arranjos = await resposta.json();

        productGrid.innerHTML = "";

        if (arranjos.length === 0) {
            productGrid.innerHTML = "<p>Nenhum arranjo disponível no momento.</p>";
            return;
        }

        arranjos.forEach((arranjo) => {
            const card = document.createElement("article");
            card.classList.add("product-card");

            const imagem = imagens[arranjo.nome] || arranjo.imagem;


            card.innerHTML = `
    <img src="${imagem}" alt="${arranjo.nome}">
    <div class="product-info">
        <h3>${arranjo.nome}</h3>
        <p>${arranjo.descricao}</p>
        <span>${Number(arranjo.preco).toLocaleString("pt-BR", {
                style: "currency", currency: "BRL"
            })}</span>
        <button class="order-button">Encomendar</button>
    </div>`;

            card.querySelector(".order-button").addEventListener("click", async () => {
                const quantidade = Number(prompt("Quantas unidades deseja encomendar?"));

                if (!Number.isInteger(quantidade) || quantidade <= 0) {
                    alert("Informe uma quantidade válida.");
                    return;
                }

                try {
                    const resposta = await fetch("/api/encomendas", {
                        method: "POST",
                        headers: {
                            "Content-Type": "application/json"
                        },
                        body: JSON.stringify({
                            arranjo_id: arranjo.id,
                            quantidade
                        })
                    });

                    const dados = await resposta.json();

                    if (!resposta.ok) {
                        throw new Error(dados.erro);
                    }

                    alert("Encomenda realizada com sucesso!");

                } catch (erro) {
                    alert(erro.message);
                }
            });


            productGrid.appendChild(card);
        });

    } catch (erro) {
        console.error("Erro:", erro);

        productGrid.innerHTML =
            "<p>Não foi possível carregar os arranjos. Tente novamente.</p>";
    }
}

// Executa quando a página carrega
carregarArranjos();


// CADASTRO DE USUÁRIO
const registerForm = document.getElementById("register-form");

registerForm.addEventListener("submit", async (event) => {
    event.preventDefault();

    const nome = document.getElementById("register-nome").value;
    const email = document.getElementById("register-email").value;
    const senha = document.getElementById("register-senha").value;

    const mensagem = document.getElementById("register-message");

    try {
        const resposta = await fetch("/api/usuarios", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({ nome, email, senha })
        });

        const dados = await resposta.json();

        if (!resposta.ok) {
            throw new Error(dados.erro);
        }

        mensagem.textContent = "Cadastro realizado! Agora faça login.";
        registerForm.reset();

    } catch (erro) {
        mensagem.textContent = erro.message;
    }
});


// LOGIN
const loginForm = document.getElementById("login-form");

loginForm.addEventListener("submit", async (event) => {
    event.preventDefault();

    const email = document.getElementById("login-email").value;
    const senha = document.getElementById("login-senha").value;

    const mensagem = document.getElementById("login-message");

    try {
        const resposta = await fetch("/api/login", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({ email, senha })
        });

        const dados = await resposta.json();

        if (!resposta.ok) {
            throw new Error(dados.erro);
        }

        mensagem.textContent = "Login realizado com sucesso!";
        loginForm.reset();

        verificarUsuario();

    } catch (erro) {
        mensagem.textContent = erro.message;
    }
});


// VERIFICAR USUÁRIO LOGADO

async function verificarUsuario() {
    const resposta = await fetch("/api/usuario");
    const status = document.getElementById("account-status");
    const logoutButton = document.getElementById("logout-button");
    const lista = document.getElementById("orders-list");
    const accountForms = document.querySelector(".account-forms");
    const accountHeading = document.querySelector("#conta .section-heading");

    if (resposta.ok) {
        const dados = await resposta.json();

        status.textContent = `Olá, ${dados.usuario.nome}!`;
        logoutButton.hidden = false;

        accountForms.hidden = true;
        accountHeading.hidden = true;

        carregarEncomendas();

    } else {
        status.textContent = "Você ainda não está logado.";
        logoutButton.hidden = true;

        accountForms.hidden = false;
        accountHeading.hidden = false;

        lista.innerHTML = "<p>Faça login para consultar suas encomendas.</p>";
    }
}

// LOGOUT
document.getElementById("logout-button").addEventListener("click", async () => {
    await fetch("/api/logout", { method: "POST" });
    verificarUsuario();
});

verificarUsuario();

async function carregarEncomendas() {
    const lista = document.getElementById("orders-list");

    try {
        const resposta = await fetch("/api/encomendas");

        if (!resposta.ok) {
            lista.innerHTML = "<p>Não foi possível carregar suas encomendas.</p>";
            return;
        }

        const encomendas = await resposta.json();

        if (encomendas.length === 0) {
            lista.innerHTML = "<p>Você ainda não possui encomendas.</p>";
            return;
        }

        lista.innerHTML = "";

        encomendas.forEach((encomenda) => {
            const item = document.createElement("div");

            item.innerHTML = `
                <h3>${encomenda.arranjo}</h3>
                <p>Quantidade: ${encomenda.quantidade}</p>
                <p>Total: ${Number(encomenda.total).toLocaleString("pt-BR", {
                    style: "currency",
                    currency: "BRL"
                })}</p>
                <p>Status: ${encomenda.status}</p>
                ${encomenda.status === "pendente"
                    ? '<button class="cancel-order">Cancelar encomenda</button>'
                    : ""}
            `;

            const botao = item.querySelector(".cancel-order");

            if (botao) {
                botao.addEventListener("click", async () => {
                    if (!confirm("Deseja cancelar esta encomenda?")) return;

                    const cancelamento = await fetch(
                        `/api/encomendas/${encomenda.id}/cancelar`,
                        { method: "PATCH" }
                    );

                    const dados = await cancelamento.json();

                    if (!cancelamento.ok) {
                        throw new Error(dados.erro || "Não foi possível cancelar a encomenda.");
                    } 
                    alert("Encomenda cancelada!");
                    carregarEncomendas();
                });
            }

            lista.appendChild(item);
        });

    } catch (erro) {
        lista.innerHTML = "<p>Erro ao carregar encomendas.</p>";
    }
}
