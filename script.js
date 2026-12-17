const produtos = [
    {id: 1, nome: "Bolo de Chocolate", preco: 45, imagem: "./imagens/bolo-1.jpg"},
    {id: 2, nome: "Bolo de Morango", preco: 55, imagem: "./imagens/bolo-2.jpg"},
    {id: 3, nome: "Bolo de Cenoura", preco: 40, imagem: "./imagens/bolo-3.jpg"},
    {id: 4, nome: "Bolo Red Velvet", preco: 65, imagem: "./imagens/bolo-4.jpg"},
    {id: 5, nome: "Bolo de Prestígio", preco: 50, imagem: "./imagens/bolo-5.jpg"},
    {id: 6, nome: "Bolo de Aniversário", preco: 85, imagem: "./imagens/bolo-6.jpg"}
];

let carrinho = JSON.parse(localStorage.getItem("carrinho")) || [];

const vitrine = document.getElementById("vitrine");
const lista = document.getElementById("lista-carrinho");

function moeda(valor) {
    return valor.toLocaleString("pt-BR", {
        style: "currency",
        currency: "BRL"
    });
}

function renderizarProdutos() {
    vitrine.innerHTML = "";

    produtos.forEach(produto => {
        const card = document.createElement("article");
        card.className = "produto";

        const imagem = document.createElement("img");
        imagem.src = produto.imagem;
        imagem.alt = produto.nome;

        const nome = document.createElement("h3");
        nome.textContent = produto.nome;

        const preco = document.createElement("p");
        preco.textContent = moeda(produto.preco);

        const botao = document.createElement("button");
        botao.textContent = "Adicionar ao carrinho";

        botao.addEventListener("click", () => {
            carrinho.push({...produto});
            salvar();
            renderizarCarrinho();
        });

        card.append(imagem, nome, preco, botao);
        vitrine.appendChild(card);
    });
}

function salvar() {
    localStorage.setItem("carrinho", JSON.stringify(carrinho));
}

function renderizarCarrinho() {
    lista.innerHTML = "";

    carrinho.forEach((produto, indice) => {
        const item = document.createElement("div");
        item.className = "item";

        const texto = document.createElement("span");
        texto.textContent = `${produto.nome} - ${moeda(produto.preco)}`;

        const botao = document.createElement("button");
        botao.textContent = "Remover";

        botao.addEventListener("click", () => {
            carrinho = carrinho.filter((p, i) => i !== indice);
            salvar();
            renderizarCarrinho();
        });

        item.append(texto, botao);
        lista.appendChild(item);
    });

    const total = carrinho.reduce((soma, p) => soma + p.preco, 0);
    document.getElementById("total").textContent = moeda(total);

    document.getElementById("finalizar").disabled = carrinho.length === 0;
}

document.getElementById("finalizar").addEventListener("click", () => {
    if (!carrinho.length) return;

    document.getElementById("total-checkout").textContent =
        moeda(carrinho.reduce((s, p) => s + p.preco, 0));

    document.getElementById("checkout").hidden = false;
});

async function buscarEndereco(cep) {
    cep = cep.replace(/\D/g, "");

    const mensagem = document.getElementById("mensagem-cep");

    if (!/^\d{8}$/.test(cep)) {
        mensagem.textContent = "Digite um CEP válido.";
        return;
    }

    try {
        const resposta = await fetch(
            `https://viacep.com.br/ws/${cep}/json/`
        );

        if (!resposta.ok) throw new Error("Erro na consulta.");

        const dados = await resposta.json();

        if (dados.erro) throw new Error("CEP não encontrado.");

        document.getElementById("rua").value = dados.logradouro || "";
        document.getElementById("bairro").value = dados.bairro || "";
        document.getElementById("cidade").value = dados.localidade || "";
        document.getElementById("uf").value = dados.uf || "";

        mensagem.textContent = "Endereço encontrado!";

    } catch (erro) {
        mensagem.textContent = erro.message;
    }
}

document.getElementById("buscar-cep").addEventListener("click", () => {
    buscarEndereco(document.getElementById("cep").value);
});

document.getElementById("form-checkout").addEventListener("submit", event => {
    event.preventDefault();

    if (!carrinho.length) return;

    const total = carrinho.reduce((s, p) => s + p.preco, 0);

    const rua = document.getElementById("rua").value;
    const numero = document.getElementById("numero").value;
    const bairro = document.getElementById("bairro").value;
    const cidade = document.getElementById("cidade").value;
    const uf = document.getElementById("uf").value;

    const mensagem = document.getElementById("mensagem-final");
    mensagem.innerHTML = "";

    const titulo = document.createElement("h2");
    titulo.textContent = "🎉 Pedido realizado com sucesso!";

    const texto = document.createElement("p");
    texto.textContent =
        `Sua compra de ${moeda(total)} será enviada para ${rua}, ${numero} - ${bairro}, ${cidade}/${uf}.`;

    mensagem.append(titulo, texto);
    mensagem.hidden = false;

    carrinho = [];
    localStorage.removeItem("carrinho");

    renderizarCarrinho();

    document.getElementById("form-checkout").reset();
    document.getElementById("checkout").hidden = true;
});

renderizarProdutos();
renderizarCarrinho();

