// Store catalog, search and filters, basket quantities, and wallet state.
(() => {
  "use strict";

  const CART_KEY = "katonga_cart_items";
  const WALLET_KEY = "katonga_wallet_ugx";
  const LEGACY_STATE_KEY = "katonga-supermarket-state-v1";
  const DEFAULT_WALLET_BALANCE = 25000;
  const MAX_AMOUNT = Number.MAX_SAFE_INTEGER;

  const CATEGORY_LABELS = {
    packs: "Hostel Packs",
    breakfast: "Breakfast & Cereals",
    snacks: "Snacks & Drinks",
    groceries: "Groceries & Cooking",
    toiletries: "Toiletries & Care",
  };

  const CATALOG = [
    { id: "exam-night-pack", name: "Exam Night Pack", category: "packs", description: "Noodles + juice + crisps", price: 8500, image: "images/exam_night_pack_picture.jpg", placeholderText: "Pack photo", alt: "Study snack packets arranged beside a notebook for late-night revision" },
    { id: "breakfast-pack", name: "Breakfast Pack", category: "packs", description: "Bread + milk + bananas", price: 7000, image: "images/breakfast_image.jpg", placeholderText: "Breakfast photo", alt: "Breakfast cereal served in a glass beside a bowl" },
    { id: "toiletries-kit", name: "Toiletries Kit", category: "packs", description: "Toothpaste + brush + soap", price: 9000, image: "images/toiletries.jpg", placeholderText: "Care pack photo", alt: "Toiletries and soap arranged together" },
    { id: "roommate-restock-pack", name: "Roommate Restock Pack", category: "packs", description: "Shared UHT milk + Sumz crisps + cookies", price: 12000, image: "images/restock_pack_picture.jpg", placeholderText: "Shared pack photo", alt: "Grocery restock items packed together for roommates" },
    { id: "kwality-corn-flakes-mega-saver-pack", name: "Kwality Corn Flakes Mega Saver Pack", category: "breakfast", description: "Large red & yellow pouch", price: 30000, image: "images/kwality_cornflakes_saver_pack.jpg", placeholderText: "Cereal photo", alt: "Large red and yellow Kwality Corn Flakes pouch" },
    { id: "temmys-corn-flakes", name: "Temmy's Corn Flakes", category: "breakfast", description: "Box with +5 Vitamins & Minerals", price: 21000, image: "images/Temmy's_cornflakes.jfif", placeholderText: "Cereal photo", alt: "Temmy's Corn Flakes box with added vitamins and minerals" },
    { id: "weetabix-cornflakes-extra-crunchy", name: "Weetabix Cornflakes Extra Crunchy", category: "breakfast", description: "Crunchy cereal box", price: 18000, image: "images/weetabix_extra_crunchy.jpeg", placeholderText: "Cereal photo", alt: "Weetabix Extra Crunchy cornflakes cereal box" },
    { id: "weetabix-original-biscuits", name: "Weetabix Original Biscuits", category: "breakfast", description: "Classic wheat biscuits box", price: 15000, image: "images/weetabix_original.jpeg", placeholderText: "Cereal photo", alt: "Box of classic Weetabix Original wheat biscuits" },
    { id: "lato-milk-powder-tin", name: "Lato Milk Powder Tin", category: "breakfast", description: "Blue tin container", price: 18000, image: "images/lato_milk_tin.png", placeholderText: "Milk photo", alt: "Blue tin of Lato milk powder" },
    { id: "lato-milk-sachet", name: "Lato Milk Sachet", category: "groceries", description: "Yellow single-serve whole milk sachet", price: 800, image: "images/lato_milk_sachet.jpg", placeholderText: "Milk photo", alt: "Yellow single-serve Lato whole milk sachet" },
    { id: "fresh-dairy-uht-milk-500ml", name: "Fresh Dairy Full Cream UHT Milk 500ml", category: "groceries", description: "Full cream UHT pouch", price: 3000, image: "images/fresh_dairy_milk_500g.jpg", placeholderText: "Milk photo", alt: "500 millilitre pouch of Fresh Dairy full cream UHT milk" },
    { id: "supa-loaf-bread-1kg", name: "Supa Loaf Bread (1kg)", category: "groceries", tag: "GROCERIES", description: "Fresh 1kg sliced family loaf for breakfast or tea", price: 6000, image: "images/supa-loaf-sweet-white-1-kg.jpg", placeholderText: "Bread photo", alt: "Supa Loaf 1kg sliced bread loaf" },
    { id: "supa-loaf-bread-500g", name: "Supa Loaf Bread (500g)", category: "groceries", tag: "GROCERIES", description: "Fresh 500g small sliced loaf for quick hostel meals", price: 3500, image: "images/supa-loaf-sweet-white-1-kg.jpg", placeholderText: "Bread photo", alt: "Supa Loaf 500g small sliced bread loaf" },
    { id: "azam-fortified-wheat-flour-2kg", name: "Azam Fortified Wheat Flour 2kg", category: "groceries", description: "Unga Safi Wa Ngano bag", price: 7500, image: "images/azam_fortified_flour.jpeg", placeholderText: "Flour photo", alt: "Two kilogram bag of Azam fortified wheat flour" },
    { id: "fortune-butto-cooking-oil-500ml", name: "Fortune Butto Cooking Oil 500ml", category: "groceries", description: "Cooking oil pouch", price: 5200, image: "images/fortune_butto_500mls.jpg", placeholderText: "Cooking photo", alt: "500 millilitre pouch of Fortune Butto cooking oil" },
    { id: "royco-mchuzi-mix", name: "Royco Mchuzi Mix", category: "groceries", description: "Seasoned cooking mix", price: 2000, image: "images/royco_muchuzi_mix.jpeg", placeholderText: "Cooking photo", alt: "Packet of Royco Mchuzi Mix seasoning" },
    { id: "zesta-tomato-ketchup", name: "Zesta Tomato Ketchup", category: "groceries", description: "One bottle of tomato ketchup", price: 4500, image: "images/zesta_ketchup.jpg", placeholderText: "Ketchup photo", alt: "Bottle of Zesta tomato ketchup" },
    { id: "zesta-mayonnaise", name: "Zesta Mayonnaise", category: "groceries", description: "One jar of mayonnaise", price: 5500, image: "images/zesta_mayonaise.jpg", placeholderText: "Mayonnaise photo", alt: "Jar of Zesta mayonnaise" },

    
    // Non-pack multi-product listings are separate cards; prices are per-item UGX estimates.
    { id: "sumz-gonja-crisps", name: "Sumz Gonja Crisps", category: "snacks", description: "Crispy plantain crisps, one pack", price: 1500, image: "images/sumz_gonja_crisps.jpg", placeholderText: "Gonja crisps photo", alt: "Pack of Sumz crispy plantain gonja crisps" },
    { id: "sumz-potato-crisps", name: "Sumz Potato Crisps", category: "snacks", description: "Crispy potato crisps, one pack", price: 1500, image: "images/sumz_crisps.jpg", placeholderText: "Potato crisps photo", alt: "Pack of Sumz crispy potato crisps" },
    { id: "sumz-coconut-cookies", name: "Sumz Coconut Cookies", category: "snacks", description: "Sweet coconut cookies, one pack", price: 2000, image: "images/sumz_cookies.jpeg", placeholderText: "Coconut cookies photo", alt: "Pack of Sumz coconut cookies" },
    { id: "sumz-ginger-lemon-cookies", name: "Sumz Ginger Lemon Cookies", category: "snacks", description: "Ginger and lemon cookies, one pack", price: 2000, image: "images/sumz_cookies.jpeg", placeholderText: "Ginger lemon cookies photo", alt: "Pack of Sumz ginger lemon cookies" },
    { id: "newmans-roasted-peanuts", name: "Newman's Roasted Peanuts", category: "snacks", description: "Roasted groundnuts, one pack", price: 1500, image: "images/newmans_roasted_peanuts.jpeg", placeholderText: "Peanuts photo", alt: "Pack of Newman's roasted peanuts" },
    { id: "newmans-crisps", name: "Newman's Crisps", category: "snacks", description: "Crispy snack, one pack", price: 1500, image: "images/Newman's_crisps.png", placeholderText: "Crisps photo", alt: "Pack of Newman's crisps" },
    { id: "sunshine-happy-snack", name: "Sunshine Happy Snack", category: "snacks", description: "Crunchy corn snack, one pack", price: 1000, image: "images/sunshine_crips.jpeg", placeholderText: "Happy Snack photo", alt: "Pack of Sunshine Happy Snack crunchy puffs" },
    { id: "gorillos-snack", name: "Gorillos Snack", category: "snacks", description: "Ready-to-eat crunchy snack, one pack", price: 1000, image: "images/gorillos_snacks.jpg", placeholderText: "Gorillos photo", alt: "Pack of Gorillos crunchy snacks" },
    { id: "riham-cake-bar", name: "Riham Cake Bar", category: "snacks", description: "Individual cake bar", price: 1000, image: "images/riham_cake_bar.jpeg", placeholderText: "Cake bar photo", alt: "Single Riham cake bar" },
    { id: "kareo-cream-biscuits", name: "Kareo Cream Biscuits", category: "snacks", description: "Cream-filled biscuits, one pack", price: 1500, image: "images/kareo_cream_biscuits.jpeg", placeholderText: "Biscuits photo", alt: "Pack of Kareo cream biscuits" },
    { id: "dairy-milk-chocolate-bar", name: "Dairy Milk Chocolate Bar", category: "snacks", description: "One small chocolate bar", price: 2500, image: "images/cadbury_dairy_milk_chocolatebar.jpg", placeholderText: "Chocolate photo", alt: "Single Cadbury Dairy Milk chocolate bar" },
    { id: "snickers-chocolate-bar", name: "Snickers Chocolate Bar", category: "snacks", description: "One chocolate and peanut bar", price: 3000, image: "images/snickers_chocolate_bar.jpg", placeholderText: "Chocolate bar photo", alt: "Single Snickers chocolate and peanut bar" },
    { id: "mentos-mint-roll", name: "Mentos Mint Roll", category: "snacks", description: "One roll of chewy mints", price: 1000, image: "images/mentos_mints.jpg", placeholderText: "Mints photo", alt: "Single roll of Mentos mint sweets" },
    { id: "assorted-sweets", name: "Assorted Sweets", category: "snacks", description: "One individually wrapped sweet from the assortment", price: 500, image: "images/assorted_sweets.jpeg", placeholderText: "Sweet photo", alt: "Assortment of wrapped chocolate bars and sweets" },
    { id: "soft-drink-bottle", name: "Soft Drink Bottle", category: "snacks", description: "One chilled soft drink bottle", price: 2000, image: "images/soft_drinks_image.jpg", placeholderText: "Soft drink photo", alt: "Three bottles of Sprite, Fanta, and Coca-Cola soft drinks" },
    { id: "bottled-water-500ml", name: "Bottled Water 500ml", category: "snacks", description: "500 millilitre bottle of water", price: 1000, image: "images/bottled_water_500ml.jpg", placeholderText: "Water photo", alt: "500 millilitre bottle of drinking water" },
    { id: "energy-drink-can", name: "Energy Drink Can", category: "snacks", description: "One canned energy drink", price: 2500, image: "images/energy_drink.jpg", placeholderText: "Energy drink photo", alt: "Single can of energy drink" },
    { id: "white-star-laundry-bar-soap", name: "White Star Laundry Bar Soap", category: "toiletries", description: "Laundry bar for hostel washing", price: 6000, image: "images/whitestar_barsoap.jpg", placeholderText: "Laundry photo", alt: "White Star laundry bar soap for washing clothes" },
    { id: "bath-soap", name: "Bath Soap", category: "toiletries", description: "One bar of personal cleansing soap", price: 2000, image: "images/bath_soap.jpg", placeholderText: "Bath soap photo", alt: "Single bar of bath soap" },
    { id: "body-lotion", name: "Body Lotion", category: "toiletries", description: "One small bottle of body lotion", price: 5000, image: "images/bodylotion_image.jpeg", placeholderText: "Body lotion photo", alt: "Small bottle of body lotion" },
    { id: "sky-soft-napkins", name: "Sky-Soft Napkins", category: "toiletries", description: "One pack of Sky-Soft napkins", price: 2000, image: "images/sky_soft_tissue_napkins.jpeg", placeholderText: "Napkins photo", alt: "Pack of Sky-Soft paper napkins" },
    { id: "toilet-tissue-roll", name: "Toilet Tissue Roll", category: "toiletries", description: "One toilet tissue roll", price: 1500, image: "images/toilet_tissue.jpg", placeholderText: "Tissue photo", alt: "Single roll of toilet tissue" },
  ];

  const elements = {
    search: document.querySelector("#product-search"),
    filters: document.querySelector(".category-filters"),
    grid: document.querySelector("#product-grid"),
    catalogCount: document.querySelector("#catalog-count"),
    noProducts: document.querySelector("#no-products"),
    walletAmount: document.querySelector("#wallet-amount"),
    headerWallet: document.querySelector("[data-wallet-balance]"),
    headerCart: document.querySelector("[data-cart-count]"),
    walletFeedback: document.querySelector("#wallet-feedback"),
    basketItems: document.querySelector("#basket-items"),
    basketCount: document.querySelector("#basket-count"),
    emptyBasket: document.querySelector("#empty-basket"),
    basketTotal: document.querySelector("#basket-total"),
    budgetCheck: document.querySelector("#budget-check"),
    budgetTitle: document.querySelector("#budget-title"),
    budgetMessage: document.querySelector("#budget-message"),
    budgetMeter: document.querySelector("#budget-meter"),
    checkoutLink: document.querySelector("#checkout-link"),
  };

  let selectedCategory = "all";
  let walletBalance = DEFAULT_WALLET_BALANCE;
  let cart = [];
  let storageAvailable = true;

  function formatMoney(amount) {
    return `UGX ${amount.toLocaleString("en-UG")}`;
  }

  function readLegacyState() {
    const raw = window.localStorage.getItem(LEGACY_STATE_KEY);
    if (raw === null) {
      return null;
    }

    const value = JSON.parse(raw);
    if (value === null || typeof value !== "object") {
      return null;
    }
    return value;
  }

  function normalizeCartItem(item) {
    if (!item || typeof item !== "object") {
      return null;
    }

    const name = item.name ?? item.title ?? item.productName;
    const id = item.id ?? item.productId ?? name;
    const price = Number(item.price ?? item.unitPrice ?? item.amount);
    const quantity = Number(item.quantity ?? item.qty ?? item.count ?? 1);
    if (
      typeof id !== "string" ||
      typeof name !== "string" ||
      !name.trim() ||
      !Number.isSafeInteger(price) ||
      price < 0 ||
      !Number.isSafeInteger(quantity) ||
      quantity < 1 ||
      price > MAX_AMOUNT / quantity
    ) {
      return null;
    }
    return { id, name: name.trim(), price, quantity };
  }

  function loadSavedData() {
    const rawCart = window.localStorage.getItem(CART_KEY);
    const rawWallet = window.localStorage.getItem(WALLET_KEY);
    const legacy = rawCart === null || rawWallet === null ? readLegacyState() : null;
    const savedCart = rawCart === null ? legacy?.cart ?? [] : JSON.parse(rawCart);
    const cartItems = Array.isArray(savedCart) ? savedCart : savedCart?.items;
    if (!Array.isArray(cartItems)) {
      throw new TypeError("Saved basket data must be a list of products.");
    }
    cart = cartItems.map(normalizeCartItem);
    if (cart.some((item) => item === null)) {
      throw new TypeError("One or more saved basket items contain invalid data.");
    }

    const savedBalance =
      rawWallet === null ? legacy?.walletBalance ?? DEFAULT_WALLET_BALANCE : Number(rawWallet);
    if (!Number.isSafeInteger(savedBalance) || savedBalance < 0) {
      throw new TypeError("Saved wallet balance must be a positive whole-number UGX amount.");
    }
    walletBalance = savedBalance;
  }

  function saveState() {
    const keys = [CART_KEY, WALLET_KEY, LEGACY_STATE_KEY];
    const oldValues = new Map();

    try {
      keys.forEach((key) => oldValues.set(key, window.localStorage.getItem(key)));
      const legacy = readLegacyState() ?? {};
      const nextLegacyState = {
        ...legacy,
        walletBalance,
        cart: cart.map((item) => ({ ...item })),
      };
      window.localStorage.setItem(CART_KEY, JSON.stringify(cart));
      window.localStorage.setItem(WALLET_KEY, String(walletBalance));
      window.localStorage.setItem(LEGACY_STATE_KEY, JSON.stringify(nextLegacyState));
      storageAvailable = true;
      return true;
    } catch (error) {
      storageAvailable = false;
      oldValues.forEach((value, key) => {
        try {
          if (value === null) {
            window.localStorage.removeItem(key);
          } else {
            window.localStorage.setItem(key, value);
          }
        } catch (restoreError) {
          console.error(`Could not restore ${key} after a failed store update.`, restoreError);
        }
      });
      console.error("Could not save the Katonga basket or wallet to local storage.", error);
      setWalletFeedback("Your changes could not be saved in this browser.", "error");
      return false;
    }
  }

  function setWalletFeedback(message, type = "") {
    elements.walletFeedback.textContent = message;
    elements.walletFeedback.className = `wallet-feedback${type ? ` wallet-feedback--${type}` : ""}`;
  }

  function getBasketTotal() {
    return cart.reduce((total, item) => {
      if (!item || total > MAX_AMOUNT - item.price * item.quantity) {
        throw new RangeError("Basket total exceeds the supported UGX amount.");
      }
      return total + item.price * item.quantity;
    }, 0);
  }

  function makeButton(text, className, attributes = {}) {
    const button = document.createElement("button");
    button.type = "button";
    button.className = className;
    button.textContent = text;
    Object.entries(attributes).forEach(([name, value]) => button.setAttribute(name, value));
    return button;
  }

  function createProductCard(product) {
    const card = document.createElement("article");
    card.className = "product-card";

    if (product.image) {
      const image = document.createElement("img");
      image.className = "product-img";
      image.src = product.image;
      image.alt = product.alt;
      image.loading = "lazy";
      card.append(image);
    } else {
      const placeholder = document.createElement("div");
      placeholder.className = "product-placeholder";
      placeholder.setAttribute("role", "img");
      placeholder.setAttribute("aria-label", product.alt);
      const label = document.createElement("span");
      label.textContent = product.placeholderText || CATEGORY_LABELS[product.category];
      placeholder.append(label);
      card.append(placeholder);
    }

    const category = document.createElement("p");
    category.className = "product-category";
    category.textContent = product.tag ?? CATEGORY_LABELS[product.category];

    const name = document.createElement("h3");
    name.textContent = product.name;

    const description = document.createElement("p");
    description.className = "product-description";
    description.textContent = product.description;

    const price = document.createElement("p");
    price.className = "product-price";
    price.textContent = formatMoney(product.price);

    const actions = document.createElement("div");
    actions.className = "product-actions";
    actions.append(
      makeButton("+ Add to Basket", "button", {
        "data-add-product": product.id,
        "aria-label": `Add ${product.name} to basket`,
      }),
      makeButton("Pay with Wallet", "button button--secondary", {
        "data-checkout-product": product.id,
        "aria-label": `Add ${product.name} and continue to wallet checkout`,
      }),
    );

    card.append(category, name, description, price, actions);
    return card;
  }

  function getVisibleProducts() {
    const query = elements.search.value.trim().toLocaleLowerCase();
    return CATALOG.filter((product) => {
      const categoryMatches = selectedCategory === "all" || product.category === selectedCategory;
      const searchText = [
        product.name,
        product.description,
        product.placeholderText,
        CATEGORY_LABELS[product.category],
      ]
        .join(" ")
        .toLocaleLowerCase();
      return categoryMatches && (!query || searchText.includes(query));
    });
  }

  function renderProducts() {
    const visibleProducts = getVisibleProducts();
    elements.grid.replaceChildren(...visibleProducts.map(createProductCard));
    elements.catalogCount.textContent = `${visibleProducts.length} ${
      visibleProducts.length === 1 ? "student essential" : "student essentials"
    }`;
    elements.noProducts.hidden = visibleProducts.length !== 0;
  }

  function renderBasket() {
    const validItems = cart.filter(Boolean);
    const invalidCount = cart.length - validItems.length;
    if (invalidCount > 0) {
      setWalletFeedback("Some saved basket items are invalid. Remove or rebuild them before checkout.", "error");
    }
    const total = getBasketTotal();
    const count = validItems.reduce((sum, item) => sum + item.quantity, 0);
    elements.basketItems.replaceChildren();

    validItems.forEach((item) => {
      const entry = document.createElement("article");
      entry.className = "basket-item";

      const heading = document.createElement("div");
      heading.className = "basket-item__heading";
      const name = document.createElement("span");
      name.textContent = item.name;
      const price = document.createElement("span");
      price.textContent = formatMoney(item.price * item.quantity);
      heading.append(name, price);

      const controls = document.createElement("div");
      controls.className = "basket-item__controls";
      const quantity = document.createElement("div");
      quantity.className = "quantity-control";
      quantity.setAttribute("aria-label", `Quantity for ${item.name}`);
      quantity.append(
        makeButton("−", "quantity-decrease", {
          "data-quantity-change": item.id,
          "data-quantity-delta": "-1",
          "aria-label": `Decrease ${item.name} quantity`,
        }),
      );
      const output = document.createElement("output");
      output.textContent = String(item.quantity);
      quantity.append(output);
      quantity.append(
        makeButton("+", "quantity-increase", {
          "data-quantity-change": item.id,
          "data-quantity-delta": "1",
          "aria-label": `Increase ${item.name} quantity`,
        }),
      );
      controls.append(quantity);
      controls.append(
        makeButton("Remove", "remove-item", {
          "data-remove-product": item.id,
          "aria-label": `Remove ${item.name} from basket`,
        }),
      );

      entry.append(heading, controls);
      elements.basketItems.append(entry);
    });

    elements.basketCount.textContent = `${count} ${count === 1 ? "item" : "items"}`;
    elements.emptyBasket.hidden = count > 0 && invalidCount === 0;
    elements.basketTotal.textContent = formatMoney(total);

    const cartPercent = walletBalance === 0 ? (total > 0 ? 100 : 0) : Math.min(100, (total / walletBalance) * 100);
    const canAfford = total <= walletBalance;
    elements.budgetCheck.classList.toggle("budget-check--over", !canAfford && total > 0);
    elements.budgetTitle.textContent =
      total === 0 ? "Within your budget" : canAfford ? "Within your budget" : "Over your wallet balance";
    elements.budgetMessage.textContent =
      total === 0
        ? "Add items to see your remaining wallet balance."
        : canAfford
          ? `${formatMoney(walletBalance - total)} left after this order.`
          : `Add ${formatMoney(total - walletBalance)} more or remove items to stay within budget.`;
    elements.budgetMeter.value = Math.round(cartPercent);
    const checkoutDisabled = count === 0 || invalidCount > 0 || !storageAvailable;
    elements.checkoutLink.setAttribute("aria-disabled", String(checkoutDisabled));
    elements.checkoutLink.classList.toggle("checkout-link--disabled", checkoutDisabled);
  }

  function renderHeader() {
    elements.walletAmount.textContent = formatMoney(walletBalance);
    elements.headerWallet.textContent = `Wallet: ${formatMoney(walletBalance)}`;
    const count = cart.reduce((sum, item) => sum + (item ? item.quantity : 0), 0);
    elements.headerCart.textContent = `Cart: ${count}`;
  }

  function render() {
    renderHeader();
    renderProducts();
    renderBasket();
  }

  function updateCart(productId, delta) {
    const product = CATALOG.find((item) => item.id === productId);
    if (!Number.isInteger(delta) || delta === 0) {
      return;
    }

    const existing = cart.find((item) => item?.id === productId);
    if (!existing && (!product || delta < 0)) {
      return;
    }

    const previousCart = cart.map((item) => ({ ...item }));
    if (existing) {
      if (delta > 0 && existing.quantity >= MAX_AMOUNT) {
        setWalletFeedback("That basket quantity is too large.", "error");
        return;
      }
      existing.quantity += delta;
      if (existing.quantity <= 0) {
        cart = cart.filter((item) => item !== existing);
      }
    } else if (delta > 0) {
      cart.push({ id: product.id, name: product.name, price: product.price, quantity: delta });
    }

    if (!saveState()) {
      cart = previousCart;
      render();
      return false;
    }

    setWalletFeedback(`${existing?.name ?? product.name} basket updated.`, "success");
    render();
    return true;
  }

  function removeFromCart(productId) {
    const existing = cart.find((item) => item?.id === productId);
    if (!existing) {
      return;
    }
    const previousCart = cart.map((item) => ({ ...item }));
    cart = cart.filter((item) => item !== existing);
    if (!saveState()) {
      cart = previousCart;
      render();
      return;
    }

    setWalletFeedback(`${existing.name} removed from your basket.`, "success");
    render();
  }

  function topUpWallet(amount) {
    if (!Number.isSafeInteger(amount) || amount <= 0) {
      setWalletFeedback("Choose a valid top-up amount.", "error");
      return;
    }
    if (walletBalance > MAX_AMOUNT - amount) {
      setWalletFeedback("That top-up is larger than the supported wallet balance.", "error");
      return;
    }

    const previousBalance = walletBalance;
    walletBalance += amount;
    if (!saveState()) {
      walletBalance = previousBalance;
      render();
      return;
    }

    setWalletFeedback(`${formatMoney(amount)} added to your wallet.`, "success");
    render();
  }

  function handleFilterClick(event) {
    const button = event.target.closest("[data-category]");
    if (!button || !elements.filters.contains(button)) {
      return;
    }

    selectedCategory = button.dataset.category;
    elements.filters.querySelectorAll("[data-category]").forEach((filter) => {
      const active = filter === button;
      filter.classList.toggle("is-active", active);
      filter.setAttribute("aria-pressed", String(active));
    });
    renderProducts();
  }

  function handleGridClick(event) {
    const addButton = event.target.closest("[data-add-product]");
    const checkoutButton = event.target.closest("[data-checkout-product]");
    if (addButton) {
      updateCart(addButton.dataset.addProduct, 1);
      return;
    }

    if (checkoutButton) {
      if (updateCart(checkoutButton.dataset.checkoutProduct, 1)) {
        window.location.href = "checkout.html";
      }
    }
  }

  function handleBasketClick(event) {
    const quantityButton = event.target.closest("[data-quantity-change]");
    const removeButton = event.target.closest("[data-remove-product]");
    if (quantityButton) {
      updateCart(
        quantityButton.dataset.quantityChange,
        Number(quantityButton.dataset.quantityDelta),
      );
    } else if (removeButton) {
      removeFromCart(removeButton.dataset.removeProduct);
    }
  }

  elements.search.addEventListener("input", renderProducts);
  elements.filters.addEventListener("click", handleFilterClick);
  elements.grid.addEventListener("click", handleGridClick);
  elements.basketItems.addEventListener("click", handleBasketClick);
  document.querySelectorAll("[data-top-up]").forEach((button) => {
    button.addEventListener("click", () => topUpWallet(Number(button.dataset.topUp)));
  });
  elements.checkoutLink.addEventListener("click", (event) => {
    if (!storageAvailable || cart.filter(Boolean).length === 0 || cart.some((item) => !item)) {
      event.preventDefault();
      setWalletFeedback(
        storageAvailable
          ? "Add valid items to your basket before checkout."
          : "Checkout is unavailable until your basket can be saved.",
        "error",
      );
    }
  });

  window.addEventListener("storage", (event) => {
    if (event.key !== CART_KEY && event.key !== WALLET_KEY && event.key !== LEGACY_STATE_KEY) {
      return;
    }
    try {
      loadSavedData();
      storageAvailable = true;
      setWalletFeedback("");
      render();
    } catch (error) {
      console.error("Could not refresh store data after a storage update.", error);
      setWalletFeedback("Saved wallet or basket data is invalid. Refresh after fixing it.", "error");
    }
  });

  try {
    loadSavedData();
  } catch (error) {
    storageAvailable = false;
    cart = [];
    walletBalance = DEFAULT_WALLET_BALANCE;
    setWalletFeedback("Saved wallet or basket data could not be read.", "error");
    console.error("Could not load store data from local storage.", error);
  }

  render();
})();
