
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
                        style: "currency",
                        currency: "BRL"
                    })}</span>
                </div>
            `;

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
