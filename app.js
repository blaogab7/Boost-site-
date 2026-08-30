let SERVICES = [];

const categorySelect = document.getElementById("category");
const priceList = document.getElementById("priceList");
const serviceSelect = document.getElementById("service");
const linkInput = document.getElementById("link");
const quantityInput = document.getElementById("quantity");
const totalPrice = document.getElementById("totalPrice");
const orderBtn = document.getElementById("orderBtn");
const orderMsg = document.getElementById("orderMsg");
const statusBtn = document.getElementById("statusBtn");
const statusMsg = document.getElementById("statusMsg");

async function loadServices() {
  try {
    const r = await fetch("/api/services");
    const data = await r.json();
    if (data.error) {
      priceList.innerHTML = `<p style="font-size:0.85rem;">${data.error}</p>`;
      return;
    }
    SERVICES = data;
    const categories = [...new Set(SERVICES.map((s) => s.category))];
    categorySelect.innerHTML = categories.map((c) => `<option>${c}</option>`).join("");
    populateBoard();
    populateServiceSelect();
  } catch (e) {
    priceList.innerHTML = `<p style="font-size:0.85rem;">Impossible de charger les tarifs pour le moment.</p>`;
  }
}

function populateBoard() {
  const cat = categorySelect.value;
  const filtered = SERVICES.filter((s) => s.category === cat);
  priceList.innerHTML = filtered
    .map(
      (s) => `
      <div class="board-item">
        <span class="name">${s.name}</span>
        <span class="dots"></span>
        <span class="price">${s.price_per_1000_xaf} F / 1000</span>
      </div>`
    )
    .join("");
}

function populateServiceSelect() {
  const cat = categorySelect.value;
  const filtered = SERVICES.filter((s) => s.category === cat);
  serviceSelect.innerHTML = filtered
    .map((s) => `<option value="${s.service}">${s.name}</option>`)
    .join("");
  updateTotal();
}

function updateTotal() {
  const s = SERVICES.find((x) => String(x.service) === String(serviceSelect.value));
  const qty = parseInt(quantityInput.value, 10);
  if (!s || !qty || qty <= 0) {
    totalPrice.textContent = "Total : —";
    return;
  }
  const total = Math.round((s.price_per_1000_xaf / 1000) * qty);
  totalPrice.textContent = `Total : ${total} FCFA`;
}

categorySelect.addEventListener("change", () => {
  populateBoard();
  populateServiceSelect();
});
serviceSelect.addEventListener("change", updateTotal);
quantityInput.addEventListener("input", updateTotal);

orderBtn.addEventListener("click", async () => {
  orderMsg.textContent = "";
  orderMsg.className = "msg";
  const service = serviceSelect.value;
  const link = linkInput.value.trim();
  const quantity = quantityInput.value;
  const custName = document.getElementById("custName").value.trim();
  const custPhone = document.getElementById("custPhone").value.trim();
  const s = SERVICES.find((x) => String(x.service) === String(service));

  if (!link || !quantity || !custName || !custPhone) {
    orderMsg.textContent = "Remplis tous les champs (lien, quantité, nom, numéro).";
    orderMsg.classList.add("error");
    return;
  }
  if (!s) {
    orderMsg.textContent = "Service introuvable, réessaie.";
    orderMsg.classList.add("error");
    return;
  }

  const totalXaf = Math.round((s.price_per_1000_xaf / 1000) * parseInt(quantity, 10));

  orderBtn.disabled = true;
  orderBtn.textContent = "Redirection vers le paiement...";

  try {
    const r = await fetch("/api/payment/init", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        service,
        link,
        quantity,
        total_xaf: totalXaf,
        customer_name: custName,
        customer_phone: custPhone,
      }),
    });
    const data = await r.json();
    if (data.error) {
      orderMsg.textContent = data.error;
      orderMsg.classList.add("error");
      orderBtn.disabled = false;
      orderBtn.textContent = "Envoyer la commande";
    } else {
      window.location.href = data.payment_url;
    }
  } catch (e) {
    orderMsg.textContent = "Erreur lors de la création du paiement.";
    orderMsg.classList.add("error");
    orderBtn.disabled = false;
    orderBtn.textContent = "Envoyer la commande";
  }
});

(function checkReturnFromPayment() {
  const params = new URLSearchParams(window.location.search);
  if (params.get("paid") === "1") {
    orderMsg.textContent = "Paiement reçu ! Ta commande est en cours de traitement — vérifie le statut ci-dessous dans quelques minutes, ou contacte-nous si besoin.";
    orderMsg.classList.add("success");
  }
})();

statusBtn.addEventListener("click", async () => {
  const orderId = document.getElementById("orderId").value.trim();
  statusMsg.textContent = "";
  statusMsg.className = "msg";
  if (!orderId) {
    statusMsg.textContent = "Entre un numéro de commande.";
    statusMsg.classList.add("error");
    return;
  }
  try {
    const r = await fetch(`/api/status?order=${encodeURIComponent(orderId)}`);
    const data = await r.json();
    if (data.error) {
      statusMsg.textContent = data.error;
      statusMsg.classList.add("error");
    } else {
      statusMsg.textContent = `Statut : ${data.status || "inconnu"} — Restant : ${data.remains ?? "-"}`;
      statusMsg.classList.add("success");
    }
  } catch (e) {
    statusMsg.textContent = "Erreur lors de la vérification.";
    statusMsg.classList.add("error");
  }
});

// Petite animation ludique sur le compteur de démo du téléphone (aucune donnée réelle)
(function demoCounter() {
  const el = document.getElementById("counterDemo");
  if (!el) return;
  let n = 1204;
  setInterval(() => {
    n += Math.floor(Math.random() * 6) + 1;
    el.textContent = n.toLocaleString("fr-FR");
  }, 1800);
})();

loadServices();
