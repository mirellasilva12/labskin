const quizModal = document.querySelector("#quiz-modal");
const accountModal = document.querySelector("#account-modal");
const cartPanel = document.querySelector("#cart-panel");
const cartBackdrop = document.querySelector("#cart-backdrop");
const screenPanels = [...document.querySelectorAll("[data-screen]")];
const screenNames = new Set(screenPanels.map((panel) => panel.dataset.screen));

function showScreen(screenName, updateHistory) {
    if (!screenNames.has(screenName)) return;

    screenPanels.forEach((panel) => {
        const active = panel.dataset.screen === screenName;
        panel.hidden = !active;
        panel.classList.toggle("tela-ativa", active);
    });

    document.querySelectorAll("[data-screen-link]").forEach((link) => {
        const active = link.dataset.screenLink === screenName;
        if (link.closest("nav")) {
            if (active) link.setAttribute("aria-current", "page");
            else link.removeAttribute("aria-current");
        }
    });

    if (updateHistory && location.hash !== `#${screenName}`) {
        history.pushState({ screen: screenName }, "", `#${screenName}`);
    }
    window.scrollTo({ top: 0, behavior: "smooth" });
}

document.querySelectorAll("[data-screen-link]").forEach((link) => {
    link.addEventListener("click", (event) => {
        event.preventDefault();
        showScreen(link.dataset.screenLink, true);
    });
});

function syncScreenWithHash() {
    const requestedScreen = location.hash.slice(1) || "inicio";
    showScreen(requestedScreen, false);
}

window.addEventListener("popstate", syncScreenWithHash);
window.addEventListener("hashchange", syncScreenWithHash);
syncScreenWithHash();

function openModal(modal) {
    modal.classList.add("aberto");
    modal.setAttribute("aria-hidden", "false");
    document.body.classList.add("modal-aberto");
    const firstInput = modal.querySelector("input, button");
    if (firstInput) firstInput.focus();
}

function closeModal(modal) {
    modal.classList.remove("aberto");
    modal.setAttribute("aria-hidden", "true");
    if (!document.querySelector(".camada-modal.aberto") && !cartPanel.classList.contains("aberto")) {
        document.body.classList.remove("modal-aberto");
    }
}

document.querySelectorAll("[data-open-quiz]").forEach((button) => {
    button.addEventListener("click", () => openModal(quizModal));
});

document.querySelectorAll("[data-open-account]").forEach((button) => {
    button.addEventListener("click", () => openModal(accountModal));
});

document.querySelectorAll("[data-close-modal]").forEach((button) => {
    button.addEventListener("click", () => closeModal(button.closest(".camada-modal")));
});

[quizModal, accountModal].forEach((modal) => {
    modal.addEventListener("click", (event) => {
        if (event.target === modal) closeModal(modal);
    });
});

document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") {
        document.querySelectorAll(".camada-modal.aberto").forEach(closeModal);
        closeCart();
    }
});

const quiz = document.querySelector("#skin-quiz");
const quizSteps = [...document.querySelectorAll(".quiz-passo")];
const quizNext = document.querySelector("#quiz-next");
const quizBack = document.querySelector("#quiz-back");
const quizSubmit = document.querySelector("#quiz-submit");
const quizRestart = document.querySelector("#quiz-restart");
const quizResult = document.querySelector("#quiz-result");
let currentQuizStep = 0;

function showQuizStep(step) {
    currentQuizStep = step;
    quizSteps.forEach((element, index) => element.classList.toggle("ativo", index === step));
    document.querySelector("#quiz-progress").style.width = `${((step + 1) / quizSteps.length) * 100}%`;
    document.querySelector("#quiz-step-label").textContent = `Etapa ${step + 1} de ${quizSteps.length}`;
    quizBack.hidden = step === 0;
    quizNext.hidden = step === quizSteps.length - 1;
    quizSubmit.hidden = step !== quizSteps.length - 1;
}

quizNext.addEventListener("click", () => {
    const selected = quizSteps[currentQuizStep].querySelector('input[type="radio"]:checked');
    if (!selected) {
        const firstChoice = quizSteps[currentQuizStep].querySelector('input[type="radio"]');
        firstChoice.focus();
        firstChoice.reportValidity();
        return;
    }
    showQuizStep(currentQuizStep + 1);
});

quizBack.addEventListener("click", () => showQuizStep(Math.max(0, currentQuizStep - 1)));

const depthLabels = {
    "claro": "claro",
    "medio-claro": "médio claro",
    "medio": "médio",
    "medio-escuro": "médio escuro",
    "escuro": "escuro"
};
const undertoneLabels = { quente: "quente", frio: "frio", neutro: "neutro" };
const routineSuggestions = {
    seca: "Sua pele pode gostar de uma limpeza gentil e de um hidratante mais nutritivo. O Creme Facial e o Hidratante Facial podem ser bons pontos de partida.",
    oleosa: "Uma rotina simples com limpeza suave e hidratação leve pode ajudar no conforto da pele. Conheça o Gel de Limpeza e o Sérum Facial.",
    mista: "Prefira uma limpeza equilibrada e hidratação confortável, adaptando a quantidade por região. O Gel de Limpeza e o Hidratante Facial são opções para explorar.",
    equilibrada: "Mantenha uma rotina consistente de limpeza, hidratação e proteção solar. O Daily Clean e o Hidratante Facial podem compor seus cuidados."
};

quiz.addEventListener("submit", (event) => {
    event.preventDefault();
    const answers = new FormData(quiz);
    const depth = answers.get("depth");
    const undertone = answers.get("undertone");
    const skinType = answers.get("skinType");
    if (!depth || !undertone || !skinType) return;

    const result = {
        depth: depthLabels[depth],
        undertone: undertoneLabels[undertone],
        skinType,
        createdAt: new Date().toISOString()
    };
    localStorage.setItem("labskin-skin-profile", JSON.stringify(result));
    quizSteps.forEach((step) => step.classList.remove("ativo"));
    quizResult.hidden = false;
    quizResult.innerHTML = `
        <p class="tom-resumo">Seu perfil de pele</p>
        <h3>Tom ${result.depth} · subtom ${result.undertone}</h3>
        <p>${routineSuggestions[skinType]}</p>
        <p>Use protetor solar adequado à sua pele diariamente. Introduza produtos novos aos poucos e interrompa o uso se houver irritação.</p>
    `;
    quizNext.hidden = true;
    quizBack.hidden = true;
    quizSubmit.hidden = true;
    quizRestart.hidden = false;
    document.querySelector("#quiz-step-label").textContent = "Sua sugestão personalizada";
    document.querySelector("#quiz-progress").style.width = "100%";
});

quizRestart.addEventListener("click", () => {
    quiz.reset();
    quizResult.hidden = true;
    quizRestart.hidden = true;
    showQuizStep(0);
});

const accountTabs = [...document.querySelectorAll("[data-account-tab]")];
const accountName = document.querySelector("#account-name");
const accountNameLabel = document.querySelector("#account-name-label");
const accountPassword = document.querySelector("#account-password");
const accountMessage = document.querySelector("#account-message");
const accountForm = document.querySelector("#account-form");
let accountMode = "login";

function setAccountMode(mode) {
    accountMode = mode;
    accountTabs.forEach((tab) => {
        const active = tab.dataset.accountTab === mode;
        tab.classList.toggle("ativa", active);
        tab.setAttribute("aria-selected", String(active));
    });
    const registering = mode === "register";
    accountName.hidden = !registering;
    accountName.required = registering;
    accountNameLabel.hidden = !registering;
    accountPassword.autocomplete = registering ? "new-password" : "current-password";
    document.querySelector("#account-submit").textContent = registering ? "Criar minha conta" : "Entrar";
    accountMessage.textContent = "";
    accountForm.reset();
}

accountTabs.forEach((tab) => tab.addEventListener("click", () => setAccountMode(tab.dataset.accountTab)));

accountForm.addEventListener("submit", (event) => {
    event.preventDefault();
    const email = document.querySelector("#account-email").value.trim().toLowerCase();
    const users = JSON.parse(localStorage.getItem("labskin-users") || "{}");
    if (accountMode === "register") {
        const name = accountName.value.trim();
        if (users[email]) {
            accountMessage.textContent = "Já existe um perfil de demonstração com este e-mail. Entre na sua conta.";
            return;
        }
        users[email] = { name };
        localStorage.setItem("labskin-users", JSON.stringify(users));
        localStorage.setItem("labskin-session", JSON.stringify({ email, name }));
        accountMessage.textContent = `Conta de demonstração criada. Que bom ter você, ${name}!`;
    } else {
        if (!users[email]) {
            accountMessage.textContent = "Não encontramos uma conta de demonstração com este e-mail. Crie sua conta para continuar.";
            return;
        }
        localStorage.setItem("labskin-session", JSON.stringify({ email, name: users[email].name }));
        accountMessage.textContent = `Que bom ter você de volta, ${users[email].name}!`;
    }
    document.querySelector("[data-open-account] span").textContent = users[email].name.split(" ")[0];
    accountPassword.value = "";
});

const cartStorageKey = "labskin-cart";
let cart = JSON.parse(localStorage.getItem(cartStorageKey) || "[]");

function escapeHtml(value) {
    return String(value).replace(/[&<>"']/g, (character) => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
    })[character]);
}

function saveCart() {
    localStorage.setItem(cartStorageKey, JSON.stringify(cart));
    renderCart();
}

function renderCart() {
    const quantity = cart.reduce((total, item) => total + item.quantity, 0);
    const subtotal = cart.reduce((total, item) => total + item.price * item.quantity, 0);
    document.querySelector("#cart-count").textContent = quantity;
    document.querySelector("#cart-heading-count").textContent = `(${quantity})`;
    document.querySelector("#cart-subtotal").textContent = subtotal.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });

    const container = document.querySelector("#cart-items");
    if (cart.length === 0) {
        container.innerHTML = '<p class="carrinho-vazio">Sua sacola ainda está vazia. Explore nossos cuidados e encontre seus favoritos.</p>';
        return;
    }
    container.innerHTML = cart.map((item) => `
        <article class="item-carrinho">
            <div><strong>${escapeHtml(item.name)}</strong><span>${(item.price * item.quantity).toLocaleString("pt-BR", { style: "currency", currency: "BRL" })}</span></div>
            <div class="controles-item">
                <button type="button" data-cart-action="decrease" data-name="${item.name}" aria-label="Diminuir quantidade">−</button>
                <span>${item.quantity}</span>
                <button type="button" data-cart-action="increase" data-name="${item.name}" aria-label="Aumentar quantidade">+</button>
                <button type="button" class="remover-item" data-cart-action="remove" data-name="${escapeHtml(item.name)}" aria-label="Remover ${escapeHtml(item.name)}"><i class="fa-regular fa-trash-can"></i></button>
            </div>
        </article>
    `).join("");
}

function openCart() {
    cartPanel.classList.add("aberto");
    cartBackdrop.classList.add("aberto");
    cartPanel.setAttribute("aria-hidden", "false");
    cartBackdrop.setAttribute("aria-hidden", "false");
    document.body.classList.add("modal-aberto");
    cartPanel.querySelector("[data-close-cart]").focus();
}

function closeCart() {
    cartPanel.classList.remove("aberto");
    cartBackdrop.classList.remove("aberto");
    cartPanel.setAttribute("aria-hidden", "true");
    cartBackdrop.setAttribute("aria-hidden", "true");
    if (!document.querySelector(".camada-modal.aberto")) document.body.classList.remove("modal-aberto");
}

document.querySelector("[data-open-cart]").addEventListener("click", openCart);
document.querySelector("[data-close-cart]").addEventListener("click", closeCart);
cartBackdrop.addEventListener("click", closeCart);
document.querySelector("#checkout-button").addEventListener("click", closeCart);

document.querySelectorAll("[data-add-to-cart]").forEach((button) => {
    button.addEventListener("click", () => {
        const existing = cart.find((item) => item.name === button.dataset.name);
        if (existing) existing.quantity += 1;
        else cart.push({
            name: button.dataset.name,
            price: Number(button.dataset.price),
            quantity: 1
        });
        saveCart();
        openCart();
    });
});

document.querySelector("#cart-items").addEventListener("click", (event) => {
    const button = event.target.closest("[data-cart-action]");
    if (!button) return;
    const item = cart.find((product) => product.name === button.dataset.name);
    if (!item) return;
    if (button.dataset.cartAction === "increase") item.quantity += 1;
    if (button.dataset.cartAction === "decrease") item.quantity -= 1;
    if (button.dataset.cartAction === "remove" || item.quantity <= 0) {
        cart = cart.filter((product) => product.name !== button.dataset.name);
    }
    saveCart();
});

document.querySelector("#newsletter-form").addEventListener("submit", (event) => {
    event.preventDefault();
    document.querySelector("#newsletter-message").textContent = "Obrigada! Este formulário é uma demonstração e ainda não envia cadastros.";
    event.currentTarget.reset();
});

const activeSession = JSON.parse(localStorage.getItem("labskin-session") || "null");
if (activeSession) {
    document.querySelector("[data-open-account] span").textContent = activeSession.name.split(" ")[0];
}
renderCart();
showQuizStep(0);
