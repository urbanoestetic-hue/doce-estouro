/* ==========================================================================
   Doce Estouro Pipoca Gourmet — Interatividade, Construtor, Sacola & Simulador
   WhatsApp Oficial: (14) 99749-3970 · @doceestourooficial
   ========================================================================== */

(() => {
  const WA_NUMBER = "5514997493970";

  function waUrl(text) {
    return `https://wa.me/${WA_NUMBER}?text=${encodeURIComponent(text)}`;
  }

  // Year & global direct WA links
  const yearEl = document.getElementById("yearNow");
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  document.querySelectorAll(".wa-direct").forEach((el) => {
    el.href = waUrl(
      "Olá Doce Estouro! Vi o site de vocês e gostaria de fazer uma encomenda / consultar os sabores disponíveis 🍿✨"
    );
    el.target = "_blank";
    el.rel = "noopener";
  });

  // Scroll Progress + Sticky Header + Back to Top
  const scrollProgress = document.getElementById("scrollProgress");
  const header = document.getElementById("siteHeader");
  const toTop = document.getElementById("toTop");

  window.addEventListener(
    "scroll",
    () => {
      const top = window.scrollY;
      const max = document.documentElement.scrollHeight - window.innerHeight;
      if (scrollProgress && max > 0) {
        scrollProgress.style.width = `${Math.min(100, (top / max) * 100)}%`;
      }
      if (header) header.classList.toggle("scrolled", top > 20);
      if (toTop) toTop.classList.toggle("show", top > 480);
    },
    { passive: true }
  );

  if (toTop) {
    toTop.addEventListener("click", () => {
      window.scrollTo({ top: 0, behavior: "smooth" });
    });
  }

  // Mobile Menu
  const burgerBtn = document.getElementById("burgerBtn");
  const mobileMenu = document.getElementById("mobileMenu");
  const mmClose = document.getElementById("mmClose");

  function closeMobileMenu() {
    if (!mobileMenu) return;
    mobileMenu.classList.remove("open");
    mobileMenu.setAttribute("aria-hidden", "true");
  }

  if (burgerBtn && mobileMenu) {
    burgerBtn.addEventListener("click", () => {
      mobileMenu.classList.add("open");
      mobileMenu.setAttribute("aria-hidden", "false");
    });
    mmClose?.addEventListener("click", closeMobileMenu);
    mobileMenu.querySelectorAll("a").forEach((a) => a.addEventListener("click", closeMobileMenu));
  }

  // IntersectionObserver for Reveal animations
  const revealEls = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window) {
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("visible");
            io.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.1 }
    );
    revealEls.forEach((el) => io.observe(el));
  } else {
    revealEls.forEach((el) => el.classList.add("visible"));
  }

  // Toast helper
  const toastEl = document.getElementById("toast");
  let toastTimer = null;
  function showToast(msg) {
    if (!toastEl) return;
    toastEl.textContent = msg;
    toastEl.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove("show"), 2600);
  }

  // =========================================================================
  // 1. SACOLA DE PEDIDOS (SHARED CART STATE)
  // =========================================================================
  const bag = [];
  const bagCountEl = document.getElementById("bagCount");
  const bagBody = document.getElementById("bagBody");
  const bagDrawer = document.getElementById("bagDrawer");
  const drawerBackdrop = document.getElementById("drawerBackdrop");
  const openBagBtn = document.getElementById("openBagBtn");
  const closeBagBtn = document.getElementById("closeBagBtn");
  const sendBagWaBtn = document.getElementById("sendBagWaBtn");

  function openBag() {
    bagDrawer?.classList.add("open");
    drawerBackdrop?.classList.add("open");
    bagDrawer?.setAttribute("aria-hidden", "false");
  }

  function closeBag() {
    bagDrawer?.classList.remove("open");
    drawerBackdrop?.classList.remove("open");
    bagDrawer?.setAttribute("aria-hidden", "true");
  }

  openBagBtn?.addEventListener("click", openBag);
  closeBagBtn?.addEventListener("click", closeBag);
  drawerBackdrop?.addEventListener("click", closeBag);

  function addItemToBag(item) {
    const existing = bag.find((x) => x.key === item.key);
    if (existing) {
      existing.qty += item.qty;
    } else {
      bag.push({ ...item });
    }
    renderBag();
    showToast(`Adicionado à sacola: ${item.title}`);
  }

  function renderBag() {
    const totalItems = bag.reduce((acc, it) => acc + it.qty, 0);
    if (bagCountEl) bagCountEl.textContent = String(totalItems);
    if (!bagBody) return;

    if (bag.length === 0) {
      bagBody.innerHTML = `
        <div class="bd-empty">
          <p style="font-size:1.1rem;font-weight:700;margin-bottom:6px">Sua sacola está vazia 🍿</p>
          <p style="font-size:0.9rem">Monte uma Pipoca no Balde ou escolha seus favoritos no Cardápio para montar seu pedido.</p>
        </div>
      `;
      return;
    }

    const wrap = document.createElement("div");
    wrap.className = "bd-items";
    bag.forEach((item, idx) => {
      const row = document.createElement("div");
      row.className = "bd-item";
      row.innerHTML = `
        <img src="${item.img}" alt="${item.title}">
        <div class="bd-item-info">
          <strong>${item.title}</strong>
          <small>${item.detail}</small>
        </div>
        <div class="bd-item-ctrl">
          <button type="button" data-act="dec" data-idx="${idx}" aria-label="Diminuir">−</button>
          <span>${item.qty}</span>
          <button type="button" data-act="inc" data-idx="${idx}" aria-label="Aumentar">+</button>
        </div>
      `;
      wrap.appendChild(row);
    });
    bagBody.innerHTML = "";
    bagBody.appendChild(wrap);

    bagBody.querySelectorAll("button[data-act]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const idx = Number(btn.dataset.idx);
        const act = btn.dataset.act;
        if (act === "inc") bag[idx].qty += 1;
        if (act === "dec") {
          bag[idx].qty -= 1;
          if (bag[idx].qty <= 0) bag.splice(idx, 1);
        }
        renderBag();
      });
    });
  }
  renderBag();

  sendBagWaBtn?.addEventListener("click", () => {
    if (bag.length === 0) {
      showToast("Adicione pelo menos 1 item antes de enviar!");
      return;
    }
    const cname = document.getElementById("bagCustomerName")?.value.trim() || "Cliente";
    const mode = document.getElementById("bagDeliveryMode")?.value || "Delivery personalizado";
    const notes = document.getElementById("bagNotes")?.value.trim();

    const lines = [
      `Olá Doce Estouro! Quero fazer um pedido 🍿✨`,
      ``,
      `*Nome:* ${cname}`,
      `*Recebimento:* ${mode}`,
      ``,
      `*Itens escolhidos:*`,
      ...bag.map((it) => `• ${it.qty}x ${it.title} (${it.detail})`),
    ];
    if (notes) lines.push(``, `*Observação:* ${notes}`);
    lines.push(``, `Pode me confirmar o valor total e o próximo horário de entrega/retirada?`);

    window.open(waUrl(lines.join("\n")), "_blank", "noopener");
  });

  // =========================================================================
  // 2. CONSTRUTOR INTERATIVO: MONTE SUA PIPOCA NO BALDE
  // =========================================================================
  const FLAVORS = [
    { name: "Creme de Ninho", short: "Ninho", color: "#F6E9CE", badge: "" },
    { name: "Creme de Nutella", short: "Nutella", color: "#4E2719", badge: "" },
    { name: "Creme de Pistache", short: "Pistache", color: "#7C9F46", badge: "pistache" },
    { name: "Creme de Brigadeiro", short: "Brigadeiro", color: "#381B12", badge: "new" },
    { name: "Creme de Beijinho", short: "Beijinho", color: "#FFFDF5", badge: "new" },
    { name: "Creme de Avelã", short: "Creme de Avelã", color: "#734229", badge: "" },
    { name: "Creme de Kinder Bueno", short: "Kinder Bueno", color: "#C89566", badge: "" },
  ];

  const builderState = {
    size: "500 ml",
    sizeNote: "Campeão de vendas",
    flavors: ["Creme de Ninho", "Creme de Nutella"],
    delivery: "Delivery personalizado",
    qty: 1,
  };

  const flavorsGrid = document.getElementById("flavorsGrid");
  const builderImg = document.getElementById("builderImg");
  const builderSizeBadge = document.getElementById("builderSizeBadge");
  const builderDeliveryBadge = document.getElementById("builderDeliveryBadge");
  const builderTitle = document.getElementById("builderTitle");
  const builderSwatches = document.getElementById("builderSwatches");
  const selectedCountLabel = document.getElementById("selectedCountLabel");
  const builderQtyEl = document.getElementById("builderQty");
  const directBucketWaBtn = document.getElementById("directBucketWaBtn");

  function pickBuilderImage() {
    const f = builderState.flavors;
    if (f.includes("Creme de Pistache") && f.includes("Creme de Nutella")) {
      return "assets/img/pistache-chocolate-macro.jpg";
    }
    if (f.includes("Creme de Pistache") && f.includes("Creme de Ninho")) {
      return "assets/img/baldes-pistache-topo.jpg";
    }
    if (f.includes("Creme de Pistache")) {
      return "assets/img/baldes-pistache-topo.jpg";
    }
    if (f.includes("Creme de Ninho") && f.includes("Creme de Nutella")) {
      return "assets/img/balde-nutella-ninho.jpg";
    }
    return "assets/img/baldes-dupla.jpg";
  }

  function renderBuilder() {
    // Render flavor buttons
    if (flavorsGrid) {
      flavorsGrid.innerHTML = "";
      FLAVORS.forEach((fl) => {
        const activeIdx = builderState.flavors.indexOf(fl.name);
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = `flavor-btn${activeIdx !== -1 ? " active" : ""}`;
        const badgeHtml =
          fl.badge === "new"
            ? `<span class="tag-new">Novo</span>`
            : fl.badge === "pistache"
            ? `<span class="tag-pistache">Especial</span>`
            : "";
        btn.innerHTML = `
          <span class="fb-left">
            <span class="swatch-dot" style="background:${fl.color}"></span>
            <span class="fb-name">${fl.name}</span>
          </span>
          <span class="fb-badges">
            ${badgeHtml}
            <span class="fb-order">${activeIdx !== -1 ? activeIdx + 1 : "+"}</span>
          </span>
        `;
        btn.addEventListener("click", () => {
          const idx = builderState.flavors.indexOf(fl.name);
          if (idx !== -1) {
            if (builderState.flavors.length > 1) {
              builderState.flavors.splice(idx, 1);
            }
          } else {
            if (builderState.flavors.length >= 2) {
              builderState.flavors.shift();
            }
            builderState.flavors.push(fl.name);
          }
          renderBuilder();
        });
        flavorsGrid.appendChild(btn);
      });
    }

    // Update preview card
    const chosenShorts = builderState.flavors.map(
      (name) => FLAVORS.find((f) => f.name === name)?.short || name
    );
    const titleStr = `Balde ${builderState.size} — ${chosenShorts.join(" + ")}`;
    const nextImg = pickBuilderImage();

    if (builderImg && builderImg.getAttribute("src") !== nextImg) {
      builderImg.style.opacity = "0.55";
      setTimeout(() => {
        builderImg.src = nextImg;
        builderImg.style.opacity = "1";
      }, 110);
    }

    if (builderSizeBadge) {
      builderSizeBadge.textContent = `${builderState.size} · ${builderState.sizeNote}`;
    }
    if (builderDeliveryBadge) {
      builderDeliveryBadge.textContent = builderState.delivery;
    }
    if (builderTitle) {
      builderTitle.textContent = titleStr;
    }
    if (selectedCountLabel) {
      selectedCountLabel.textContent = `${builderState.flavors.length} de 2 escolhidos`;
    }
    if (builderQtyEl) {
      builderQtyEl.textContent = String(builderState.qty);
    }

    if (builderSwatches) {
      builderSwatches.innerHTML = builderState.flavors
        .map((name) => {
          const meta = FLAVORS.find((f) => f.name === name);
          return `<span class="bp-swatch"><span class="swatch-dot" style="background:${meta?.color || "#E8A624"}"></span>${name}</span>`;
        })
        .join("");
    }

    if (directBucketWaBtn) {
      const msg = [
        `Olá Doce Estouro! Quero pedir minha *Pipoca no Balde* 🍿❤️`,
        ``,
        `• *Quantidade:* ${builderState.qty}x Balde de *${builderState.size}*`,
        `• *2 Recheios Cremosos:* ${builderState.flavors.join(" + ")}`,
        `• *Recebimento:* ${builderState.delivery}`,
        ``,
        `Pode me passar o valor e confirmar para entrega/retirada?`,
      ].join("\n");
      directBucketWaBtn.href = waUrl(msg);
      directBucketWaBtn.target = "_blank";
      directBucketWaBtn.rel = "noopener";
    }
  }

  // Size cards
  document.querySelectorAll("#sizeGrid .size-card").forEach((card) => {
    card.addEventListener("click", () => {
      document.querySelectorAll("#sizeGrid .size-card").forEach((c) => c.classList.remove("active"));
      card.classList.add("active");
      builderState.size = card.dataset.size;
      builderState.sizeNote = card.dataset.note;
      renderBuilder();
    });
  });

  // Combo presets
  document.querySelectorAll(".combo-chip").forEach((chip) => {
    chip.addEventListener("click", () => {
      builderState.flavors = chip.dataset.combo.split(",");
      renderBuilder();
    });
  });

  // Delivery mode
  document.querySelectorAll("#deliveryRow .deliv-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      document.querySelectorAll("#deliveryRow .deliv-btn").forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      builderState.delivery = btn.dataset.delivery;
      renderBuilder();
    });
  });

  // Qty stepper
  document.getElementById("qtyMinus")?.addEventListener("click", () => {
    if (builderState.qty > 1) {
      builderState.qty -= 1;
      renderBuilder();
    }
  });
  document.getElementById("qtyPlus")?.addEventListener("click", () => {
    builderState.qty += 1;
    renderBuilder();
  });

  // Add Builder Bucket to Bag
  document.getElementById("addBucketToBagBtn")?.addEventListener("click", () => {
    const detail = `${builderState.flavors.join(" + ")} · ${builderState.delivery}`;
    addItemToBag({
      key: `balde|${builderState.size}|${builderState.flavors.join("+")}`,
      title: `Pipoca no Balde ${builderState.size}`,
      detail,
      qty: builderState.qty,
      img: pickBuilderImage(),
    });
  });

  renderBuilder();

  // =========================================================================
  // 3. CARDÁPIO COMPLETO COM ABAS
  // =========================================================================
  const MENU_PRODUCTS = [
    {
      cat: "balde",
      badge: "Mais Pedido",
      title: "Balde Duplo Cremoso",
      desc: "Milho mushroom caramelizado servido no balde (250ml, 500ml ou 1L) com 2 camadas generosas de recheio à sua escolha.",
      tags: ["250ml", "500ml", "1 Litro", "2 Recheios"],
      hint: "7 opções de creme",
      img: "assets/img/baldes-dupla.jpg",
    },
    {
      cat: "balde",
      badge: "Sabor Nobre",
      title: "Balde Pistache & Leite Ninho",
      desc: "Creme aveludado de pistache com pedaços crocantes de pistache torrado combinado com creme de Leite Ninho.",
      tags: ["Pistache Real", "Creme de Ninho", "Mushroom"],
      hint: "Edição especial",
      img: "assets/img/baldes-pistache-topo.jpg",
    },
    {
      cat: "balde",
      badge: "Clássico",
      title: "Balde Ninho com Nutella",
      desc: "O casamento perfeito entre a cremosidade da Nutella pura e a suavidade do creme de Leite Ninho sobre pipoca crocante.",
      tags: ["Nutella Original", "Leite Ninho", "500ml / 1L"],
      hint: "Favorito #1",
      img: "assets/img/balde-nutella-ninho.jpg",
    },
    {
      cat: "gourmet",
      badge: "Irresistível",
      title: "Pipoca Gourmet Morango c/ Ninho",
      desc: "Grãos mushroom envoltos em chocolate branco marmorizado com pó de morango e leite Ninho. Doce equilibrado e viciante.",
      tags: ["Morango", "Chocolate Branco", "Milho Mushroom"],
      hint: "Pacote lacrado",
      img: "assets/img/pipoca-morango-ninho.jpg",
    },
    {
      cat: "gourmet",
      badge: "Clássico da Casa",
      title: "Pipoca Gourmet Leite Ninho",
      desc: "Nossa pipoca mais amada: caramelização dourada banhada no chocolate branco e finalizada com camada generosa de Leite Ninho.",
      tags: ["Leite Ninho", "Choconinho", "Nutella"],
      hint: "Pronta p/ presente",
      img: "assets/img/pipoca-ninho-laco-verde.jpg",
    },
    {
      cat: "gourmet",
      badge: "Cobertura Dupla",
      title: "Pipoca Gourmet Choconinho & Pistache",
      desc: "Grãos caramelizados com chocolate cremoso intenso e pistache triturado — equilíbrio perfeito entre crocância e dulçor.",
      tags: ["Choconinho", "Pistache", "Artesanal"],
      hint: "Sabor intenso",
      img: "assets/img/pistache-chocolate-macro.jpg",
    },
    {
      cat: "balas",
      badge: "Novidade",
      title: "Balas de Brigadeiro Gourmet",
      desc: "Derretem na boca! Sabores Tradicional (chocolate ao leite cremoso) e Leite Ninho, feitas artesanalmente.",
      tags: ["Tradicional", "Leite Ninho", "Misto"],
      hint: "Potes selados",
      img: "assets/img/balas-gourmet-dupla.jpg",
    },
    {
      cat: "balas",
      badge: "Presenteável",
      title: "Pote Bala de Brigadeiro c/ Selo",
      desc: "Porção generosa em pote transparente com o selo oficial Doce Estouro — ideal para consumo diário ou mimos corporativos.",
      tags: ["Bala Gourmet", "Lacre Higiênico"],
      hint: "Sob encomenda",
      img: "assets/img/pote-bala-brigadeiro.jpg",
    },
    {
      cat: "balas",
      badge: "Edição Presente",
      title: "Potinho de Vidro c/ Laço de Cetim",
      desc: "Potinho de vidro reutilizável com tampa xadrez, laço de cetim e tag temática recheado com balas de brigadeiro.",
      tags: ["Pote de Vidro", "Laço de Cetim", "Presente"],
      hint: "Personalizável",
      img: "assets/img/pote-brigadeiro-laco.jpg",
    },
    {
      cat: "donuts",
      badge: "Para Festas",
      title: "Mini Donuts Confeitados & Recheados",
      desc: "Massa fofinha e coberturas coloridas de chocolate, granulado e confeitos para mesa de docinhos ou lembrancinhas.",
      tags: ["Confeitados", "Recheados", "Mesa de Doces"],
      hint: "Consulte combos",
      img: "assets/img/mini-donuts.jpg",
    },
    {
      cat: "datas",
      badge: "Sazonal & Presentes",
      title: "Kits Presenteáveis & Datas Especiais",
      desc: "Caixas com laços de cetim, potes de vidro decorados para Dia dos Professores, Natal e lembranças exclusivas.",
      tags: ["Natal", "Dia dos Professores", "Laço de Cetim"],
      hint: "Agenda aberta",
      img: "assets/img/kit-natal-lacos.jpg",
    },
    {
      cat: "datas",
      badge: "Edição Natal",
      title: "Kit Natal Mix com Laços",
      desc: "Combo festivo com pipocas gourmet e doces em embalagens natalinas com fitas de cetim vermelhas, verdes e tags.",
      tags: ["Kit Natal", "Edição Limitada", "Presente"],
      hint: "Sob encomenda",
      img: "assets/img/kit-natal-mix.jpg",
    },
    {
      cat: "datas",
      badge: "Homenagens",
      title: "Mimo Especial Dia dos Professores",
      desc: "Lembrança carinhosa em pote decorado com maçãzinha temática e laço laranja — perfeito para escolas e equipes.",
      tags: ["Professores", "Corporativo", "Tag Exclusiva"],
      hint: "Pedidos em lote",
      img: "assets/img/pote-brigadeiro-laco.jpg",
    },
  ];

  const menuGrid = document.getElementById("menuGrid");
  function renderMenu(catFilter = "all") {
    if (!menuGrid) return;
    const filtered =
      catFilter === "all"
        ? MENU_PRODUCTS
        : MENU_PRODUCTS.filter((p) => p.cat === catFilter);
    menuGrid.innerHTML = "";
    filtered.forEach((item) => {
      const card = document.createElement("article");
      card.className = "prod-card";
      card.innerHTML = `
        <div class="prod-img">
          <img src="${item.img}" alt="${item.title}" loading="lazy">
          <span class="prod-chip">${item.badge}</span>
        </div>
        <div class="prod-body">
          <h3>${item.title}</h3>
          <p>${item.desc}</p>
          <div class="prod-tags">
            ${item.tags.map((t) => `<span>${t}</span>`).join("")}
          </div>
          <div class="prod-foot">
            <span class="prod-price-hint"><b>${item.hint}</b></span>
            <button type="button" class="btn btn-red btn-sm">+ Adicionar</button>
          </div>
        </div>
      `;
      card.querySelector("button").addEventListener("click", () => {
        addItemToBag({
          key: `menu|${item.title}`,
          title: item.title,
          detail: item.tags.slice(0, 2).join(" · "),
          qty: 1,
          img: item.img,
        });
      });
      menuGrid.appendChild(card);
    });
  }

  document.querySelectorAll(".menu-tab").forEach((tab) => {
    tab.addEventListener("click", () => {
      document.querySelectorAll(".menu-tab").forEach((t) => t.classList.remove("active"));
      tab.classList.add("active");
      renderMenu(tab.dataset.cat);
    });
  });
  renderMenu("all");

  // =========================================================================
  // 4. SIMULADOR DE LEMBRANCINHAS PERSONALIZADAS
  // =========================================================================
  const simState = {
    occasion: "Aniversário Infantil",
    format: "Saquinho c/ Laço de Cetim",
    unitPrice: 4.8,
    qty: 50,
  };

  const simTotalEl = document.getElementById("simTotalEstimate");
  const simSummaryEl = document.getElementById("simSummaryLine");
  const simQtyRange = document.getElementById("simQtyRange");
  const simQtyOut = document.getElementById("simQtyOut");

  function updateSim() {
    const total = simState.qty * simState.unitPrice;
    const formatted = total.toLocaleString("pt-BR", {
      style: "currency",
      currency: "BRL",
    });
    if (simQtyOut) simQtyOut.textContent = `${simState.qty} unidades`;
    if (simTotalEl) simTotalEl.textContent = `A partir de ${formatted}`;
    if (simSummaryEl) {
      simSummaryEl.textContent = `${simState.qty} unidades · ${simState.format} · ${simState.occasion}`;
    }
  }

  document.querySelectorAll("#simOccasionChips .s-chip").forEach((ch) => {
    ch.addEventListener("click", () => {
      document.querySelectorAll("#simOccasionChips .s-chip").forEach((c) => c.classList.remove("active"));
      ch.classList.add("active");
      simState.occasion = ch.dataset.val;
      updateSim();
    });
  });

  document.querySelectorAll("#simFormatChips .s-chip").forEach((ch) => {
    ch.addEventListener("click", () => {
      document.querySelectorAll("#simFormatChips .s-chip").forEach((c) => c.classList.remove("active"));
      ch.classList.add("active");
      simState.format = ch.dataset.val;
      simState.unitPrice = Number(ch.dataset.unit || 4.8);
      updateSim();
    });
  });

  simQtyRange?.addEventListener("input", () => {
    simState.qty = Number(simQtyRange.value);
    updateSim();
  });

  document.getElementById("favorSimForm")?.addEventListener("submit", (e) => {
    e.preventDefault();
    const name = document.getElementById("simName")?.value.trim() || "Cliente";
    const theme = document.getElementById("simTheme")?.value.trim() || "A combinar";
    const flavor = document.getElementById("simFlavor")?.value || "Leite Ninho";
    const dateVal = document.getElementById("simDate")?.value;
    const dateFmt = dateVal ? dateVal.split("-").reverse().join("/") : "A combinar";

    const msg = [
      `Olá Doce Estouro! Quero orçamento de *Lembrancinhas Personalizadas* 🎉🍿`,
      ``,
      `• *Nome:* ${name}`,
      `• *Ocasião:* ${simState.occasion}`,
      `• *Formato:* ${simState.format}`,
      `• *Quantidade:* ${simState.qty} unidades`,
      `• *Tema / Cores:* ${theme}`,
      `• *Sabor preferido:* ${flavor}`,
      `• *Data do evento:* ${dateFmt}`,
      ``,
      `Pode me confirmar a disponibilidade e os valores exatos para essa personalização?`,
    ].join("\n");

    window.open(waUrl(msg), "_blank", "noopener");
  });

  updateSim();

  // =========================================================================
  // 5. GALERIA FILTRÁVEL + LIGHTBOX
  // =========================================================================
  const GALLERY_ITEMS = [
    { src: "assets/img/baldes-dupla.jpg", cat: "balde", label: "Pipoca no Balde", cap: "Baldes de Pipoca Gourmet com milho mushroom e 2 recheios cremosos" },
    { src: "assets/img/baldes-pistache-topo.jpg", cat: "balde", label: "Pipoca no Balde", cap: "Combinação Pistache com Ninho — cremosidade absurda" },
    { src: "assets/img/pistache-chocolate-macro.jpg", cat: "balde", label: "Pipoca no Balde", cap: "Macro de chocolate cremoso com pistache crocante" },
    { src: "assets/img/balde-nutella-ninho.jpg", cat: "balde", label: "Pipoca no Balde", cap: "Ninho com Nutella pura derretendo sobre a pipoca caramelizada" },
    { src: "assets/img/pipoca-morango-ninho.jpg", cat: "gourmet", label: "Pipocas Gourmet", cap: "Pipoca gourmet sabor Morango com Leite Ninho" },
    { src: "assets/img/pipoca-ninho-laco-verde.jpg", cat: "gourmet", label: "Pipocas Gourmet", cap: "Pipoca mushroom de Leite Ninho com laços verde-esmeralda" },
    { src: "assets/img/balas-gourmet-dupla.jpg", cat: "gourmet", label: "Balas Gourmet", cap: "Balas de Brigadeiro Gourmet nos sabores Tradicional e Ninho" },
    { src: "assets/img/pote-bala-brigadeiro.jpg", cat: "gourmet", label: "Balas Gourmet", cap: "Potes transparentes com selo oficial Doce Estouro" },
    { src: "assets/img/lembrancinha-cones-coloridos.jpg", cat: "lembrancinhas", label: "Lembrancinhas", cap: "Cones personalizados com laços de cetim nas cores da festa" },
    { src: "assets/img/lembrancinha-minnie.jpg", cat: "lembrancinhas", label: "Lembrancinhas", cap: "Pipoqueiras temáticas Minnie Rosa com laço e strass" },
    { src: "assets/img/lembrancinha-buque-kraft.jpg", cat: "lembrancinhas", label: "Lembrancinhas", cap: "Buquês artesanais em kraft com flores secas e tag personalizada" },
    { src: "assets/img/lembrancinha-laco-lilas.jpg", cat: "lembrancinhas", label: "Lembrancinhas", cap: "Lembrancinhas delicadas finalizadas com cetim lilás" },
    { src: "assets/img/lembrancinha-kits-elegantes.jpg", cat: "lembrancinhas", label: "Lembrancinhas", cap: "Kits em sacolinhas brancas, kraft visor coração e potinhos" },
    { src: "assets/img/pote-brigadeiro-laco.jpg", cat: "especiais", label: "Datas Especiais", cap: "Potinho decorado com laço laranja — especial Dia dos Professores" },
    { src: "assets/img/mini-donuts.jpg", cat: "especiais", label: "Mini Donuts", cap: "Mini donuts artesanais confeitados para lembrancinhas e mesa de doces" },
    { src: "assets/img/kit-natal-lacos.jpg", cat: "especiais", label: "Natal", cap: "Caixas presenteáveis de Natal com laços de cetim vermelhos" },
    { src: "assets/img/kit-natal-mix.jpg", cat: "especiais", label: "Natal", cap: "Kits natalinos Doce Estouro com tags e fitas festivas" },
    { src: "assets/img/sacola-delivery.jpg", cat: "gourmet", label: "Delivery Real", cap: "Sacola kraft personalizada entregue fresquinha para nossos clientes" },
  ];

  const galleryGrid = document.getElementById("galleryGrid");
  const lightbox = document.getElementById("lightbox");
  const lbImg = document.getElementById("lbImg");
  const lbCap = document.getElementById("lbCap");
  const lbWaLink = document.getElementById("lbWaLink");
  let visibleGallery = [...GALLERY_ITEMS];
  let lbIndex = 0;

  function renderGallery(filter = "all") {
    if (!galleryGrid) return;
    visibleGallery =
      filter === "all" ? [...GALLERY_ITEMS] : GALLERY_ITEMS.filter((g) => g.cat === filter);

    galleryGrid.innerHTML = "";
    visibleGallery.forEach((item, idx) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "gal-item";
      btn.innerHTML = `
        <img src="${item.src}" alt="${item.cap}" loading="lazy">
        <span class="gal-cap">
          <small>${item.label}</small>
          <strong>${item.cap}</strong>
        </span>
      `;
      btn.addEventListener("click", () => openLightbox(idx));
      galleryGrid.appendChild(btn);
    });
  }

  function openLightbox(idx) {
    lbIndex = (idx + visibleGallery.length) % visibleGallery.length;
    const item = visibleGallery[lbIndex];
    if (lbImg) {
      lbImg.src = item.src;
      lbImg.alt = item.cap;
    }
    if (lbCap) lbCap.textContent = item.cap;
    if (lbWaLink) {
      lbWaLink.href = waUrl(`Olá Doce Estouro! Vi essa foto no site (${item.cap}) e gostaria de encomendar!`);
    }
    lightbox?.classList.add("open");
    lightbox?.setAttribute("aria-hidden", "false");
  }

  function closeLightbox() {
    lightbox?.classList.remove("open");
    lightbox?.setAttribute("aria-hidden", "true");
  }

  document.querySelectorAll(".gal-filter").forEach((btn) => {
    btn.addEventListener("click", () => {
      document.querySelectorAll(".gal-filter").forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      renderGallery(btn.dataset.filter);
    });
  });

  document.getElementById("lbClose")?.addEventListener("click", closeLightbox);
  document.getElementById("lbPrev")?.addEventListener("click", () => openLightbox(lbIndex - 1));
  document.getElementById("lbNext")?.addEventListener("click", () => openLightbox(lbIndex + 1));
  lightbox?.addEventListener("click", (e) => {
    if (e.target === lightbox) closeLightbox();
  });

  renderGallery("all");

  // =========================================================================
  // 6. STORY MODAL INTERATIVO (DESTAQUES DO INSTAGRAM)
  // =========================================================================
  const STORIES = [
    {
      title: "Pipoca no Balde",
      img: "assets/img/baldes-dupla.jpg",
      cap: "Milho mushroom caramelizado servido em baldes de 250ml, 500ml ou 1 Litro com 2 recheios cremosos!",
      ctaText: "Montar meu Balde →",
      ctaHref: "#montar-balde",
    },
    {
      title: "7 Recheios Cremosos",
      img: "assets/img/story-sabores-balde.jpg",
      cap: "Ninho, Nutella, Pistache, Brigadeiro (Novo!), Beijinho (Novo!), Creme de Avelã e Kinder Bueno.",
      ctaText: "Escolher meus 2 sabores →",
      ctaHref: "#montar-balde",
    },
    {
      title: "Lembrancinhas p/ Festa",
      img: "assets/img/lembrancinha-cones-coloridos.jpg",
      cap: "Cones, saquinhos com laço de cetim, buquês kraft e pipoqueiras em qualquer tema a partir de R$ 4,80!",
      ctaText: "Simular orçamento →",
      ctaHref: "#lembrancinhas",
    },
    {
      title: "Balas & Mini Donuts",
      img: "assets/img/balas-gourmet-dupla.jpg",
      cap: "Balas de Brigadeiro Gourmet Tradicional & Ninho e Mini Donuts artesanais que derretem na boca.",
      ctaText: "Ver no Cardápio →",
      ctaHref: "#cardapio",
    },
    {
      title: "Feedbacks Reais",
      img: "assets/img/depoimento-whatsapp.jpg",
      cap: "Mensagens reais de clientes que provaram o balde de Ninho com Nutella e já querem pedir os outros sabores!",
      ctaText: "Garantir o meu →",
      ctaHref: "#montar-balde",
    },
    {
      title: "Datas Especiais",
      img: "assets/img/kit-natal-lacos.jpg",
      cap: "Embalagens temáticas para Natal, Dia dos Professores e datas comemorativas com acabamento impecável.",
      ctaText: "Consultar agenda →",
      ctaHref: "#lembrancinhas",
    },
  ];

  const storyModal = document.getElementById("storyModal");
  const smBars = document.getElementById("smBars");
  const smTitle = document.getElementById("smTitle");
  const smImg = document.getElementById("smImg");
  const smCap = document.getElementById("smCap");
  const smCta = document.getElementById("smCta");
  let storyIdx = 0;

  function openStory(idx) {
    storyIdx = (idx + STORIES.length) % STORIES.length;
    const st = STORIES[storyIdx];
    if (smBars) {
      smBars.innerHTML = STORIES.map((_, i) =>
        `<span class="${i < storyIdx ? "done" : i === storyIdx ? "active" : ""}"></span>`
      ).join("");
    }
    if (smTitle) smTitle.textContent = st.title;
    if (smImg) {
      smImg.src = st.img;
      smImg.alt = st.title;
    }
    if (smCap) smCap.textContent = st.cap;
    if (smCta) {
      smCta.textContent = st.ctaText;
      smCta.href = st.ctaHref;
    }
    storyModal?.classList.add("open");
    storyModal?.setAttribute("aria-hidden", "false");
  }

  function closeStory() {
    storyModal?.classList.remove("open");
    storyModal?.setAttribute("aria-hidden", "true");
  }

  document.querySelectorAll(".story-pill").forEach((pill) => {
    pill.addEventListener("click", () => openStory(Number(pill.dataset.story || 0)));
  });

  document.getElementById("smClose")?.addEventListener("click", closeStory);
  document.getElementById("smPrev")?.addEventListener("click", () => openStory(storyIdx - 1));
  document.getElementById("smNext")?.addEventListener("click", () => openStory(storyIdx + 1));
  smCta?.addEventListener("click", closeStory);
  storyModal?.addEventListener("click", (e) => {
    if (e.target === storyModal) closeStory();
  });

  // Keyboard shortcuts for modals & drawers
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      closeBag();
      closeStory();
      closeLightbox();
      closeMobileMenu();
    } else if (lightbox?.classList.contains("open")) {
      if (e.key === "ArrowLeft") openLightbox(lbIndex - 1);
      if (e.key === "ArrowRight") openLightbox(lbIndex + 1);
    } else if (storyModal?.classList.contains("open")) {
      if (e.key === "ArrowLeft") openStory(storyIdx - 1);
      if (e.key === "ArrowRight") openStory(storyIdx + 1);
    }
  });

  // =========================================================================
  // 7. SLIDER DE DEPOIMENTOS REAIS
  // =========================================================================
  const tTrack = document.getElementById("tTrack");
  const tDots = document.getElementById("tDots");
  const slides = tTrack ? Array.from(tTrack.children) : [];
  let slideIdx = 0;

  function goToSlide(idx) {
    if (!slides.length || !tTrack) return;
    slideIdx = (idx + slides.length) % slides.length;
    tTrack.style.transform = `translateX(-${slideIdx * 100}%)`;
    if (tDots) {
      Array.from(tDots.children).forEach((d, i) => d.classList.toggle("active", i === slideIdx));
    }
  }

  if (tDots && slides.length) {
    slides.forEach((_, i) => {
      const dot = document.createElement("button");
      dot.type = "button";
      dot.setAttribute("aria-label", `Ver depoimento ${i + 1}`);
      if (i === 0) dot.classList.add("active");
      dot.addEventListener("click", () => goToSlide(i));
      tDots.appendChild(dot);
    });
  }

  document.getElementById("tPrev")?.addEventListener("click", () => goToSlide(slideIdx - 1));
  document.getElementById("tNext")?.addEventListener("click", () => goToSlide(slideIdx + 1));
})();
