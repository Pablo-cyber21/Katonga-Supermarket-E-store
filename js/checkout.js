// Checkout flow: validate the order, process payment, and manage the pickup pass.
(() => {
  "use strict";

  const CART_KEY = "katonga_cart_items";
  const WALLET_KEY = "katonga_wallet_ugx";
  const LEGACY_STATE_KEY = "katonga-supermarket-state-v1";
  const PICKUP_KEY = "katonga_pickup_pass";
  const MAX_AMOUNT = Number.MAX_SAFE_INTEGER;

  const form = document.querySelector("#checkout-form");
  if (!form) {
    return;
  }

  const elements = {
    cartCount: document.querySelector("[data-cart-count]"),
    walletBalance: document.querySelector("[data-wallet-balance]"),
    feedback: document.querySelector("#checkout-feedback"),
    summaryCount: document.querySelector("#summary-count"),
    summaryItems: document.querySelector("#summary-items"),
    summaryTotal: document.querySelector("#summary-total"),
    emptyMessage: document.querySelector("#empty-basket-message"),
    paymentNotice: document.querySelector("#payment-notice"),
    submitButton: document.querySelector("#place-order-button"),
    pickupStatus: document.querySelector("#pickup-status"),
    pickupId: document.querySelector("#pickup-id"),
    pickupOrderReference: document.querySelector("#pickup-order-reference"),
    pickupStudentDetails: document.querySelector("#pickup-student-details"),
    pickupItems: document.querySelector("#pickup-items"),
    savePickupButton: document.querySelector("#save-pickup-id"),
  };

  let cart = [];
  let walletBalance = 25000;
  let currentPass = null;

  function formatMoney(amount) {
    return `UGX ${amount.toLocaleString("en-UG")}`;
  }

  function readLegacyState() {
    const raw = window.localStorage.getItem(LEGACY_STATE_KEY);
    if (!raw) {
      return null;
    }

    const state = JSON.parse(raw);
    if (!state || typeof state !== "object") {
      return null;
    }
    return state;
  }

  function normalizeCartItem(item) {
    if (!item || typeof item !== "object") {
      return null;
    }

    const name = item.name ?? item.title ?? item.productName;
    const price = Number(item.price ?? item.unitPrice ?? item.amount);
    const quantity = Number(item.quantity ?? item.qty ?? item.count ?? 1);
    const id = item.id ?? item.productId ?? name;

    if (
      typeof name !== "string" ||
      name.trim() === "" ||
      typeof id !== "string" ||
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

  function readCart() {
    let raw = window.localStorage.getItem(CART_KEY);
    if (raw === null) {
      const legacyState = readLegacyState();
      if (legacyState && Array.isArray(legacyState.cart)) {
        return legacyState.cart.map(normalizeCartItem);
      }
      return [];
    }

    const parsed = JSON.parse(raw);
    const items = Array.isArray(parsed) ? parsed : parsed?.items;
    if (!Array.isArray(items)) {
      throw new TypeError("Saved basket data is not a list of items.");
    }
    return items.map(normalizeCartItem);
  }

  function readWallet() {
    const raw = window.localStorage.getItem(WALLET_KEY);
    let amount;

    if (raw === null) {
      const legacyState = readLegacyState();
      amount = legacyState?.walletBalance ?? 25000;
    } else {
      try {
        amount = JSON.parse(raw);
      } catch {
        amount = Number(raw);
      }
    }

    amount = Number(amount);
    if (!Number.isSafeInteger(amount) || amount < 0) {
      throw new TypeError("Saved wallet balance is not a valid whole-number UGX amount.");
    }
    return amount;
  }

  function getCartTotal() {
    return cart.reduce((total, item) => {
      if (!item || total > MAX_AMOUNT - item.price * item.quantity) {
        throw new RangeError("The basket total exceeds the supported amount.");
      }
      return total + item.price * item.quantity;
    }, 0);
  }

  function showFeedback(message, type = "") {
    elements.feedback.textContent = message;
    elements.feedback.className = `form-feedback${type ? ` form-feedback--${type}` : ""}`;
  }

  function updateHeader() {
    elements.walletBalance.textContent = `Wallet: ${formatMoney(walletBalance)}`;
    elements.cartCount.textContent = `Cart: ${cart.reduce(
      (count, item) => count + (item ? item.quantity : 0),
      0,
    )}`;
  }

  function renderSummary() {
    const validItems = cart.filter(Boolean);
    const invalidCount = cart.length - validItems.length;
    const total = getCartTotal();
    const itemCount = validItems.reduce((count, item) => count + item.quantity, 0);

    elements.summaryItems.replaceChildren();
    validItems.forEach((item) => {
      const row = document.createElement("div");
      row.className = "summary-line";
      const name = document.createElement("span");
      name.textContent = `${item.quantity} × ${item.name}`;
      const price = document.createElement("strong");
      price.textContent = formatMoney(item.price * item.quantity);
      row.append(name, price);
      elements.summaryItems.append(row);
    });

    elements.summaryCount.textContent = `${itemCount} ${itemCount === 1 ? "item" : "items"}`;
    elements.summaryTotal.textContent = formatMoney(total);
    elements.emptyMessage.hidden = itemCount > 0 && invalidCount === 0;
    elements.submitButton.disabled = itemCount === 0 || invalidCount > 0;

    if (invalidCount > 0) {
      showFeedback("Some saved basket items are invalid. Return to the store and rebuild your basket.", "error");
    } else if (itemCount === 0) {
      showFeedback("Your basket is empty. Add items before placing an order.", "error");
    }
  }

  function selectedPaymentMethod() {
    return form.querySelector('input[name="paymentMethod"]:checked')?.value ?? "wallet";
  }

  function updatePaymentNotice() {
    const method = selectedPaymentMethod();
    const messages = {
      wallet: [
        "Pay with Hostel Wallet",
        `Available balance: ${formatMoney(walletBalance)}. Your balance is checked before payment.`,
      ],
      "mobile-money": [
        "Mobile Money payment",
        "This demo cannot collect Mobile Money payments. Pay at Katonga Supermarket to verify pickup.",
      ],
      cash: [
        "Cash payment at pickup",
        "Your order will be saved as awaiting payment; the attendant verifies it after payment.",
      ],
    };
    const [title, detail] = messages[method];
    elements.paymentNotice.replaceChildren();
    const strong = document.createElement("strong");
    strong.textContent = title;
    const span = document.createElement("span");
    span.textContent = detail;
    elements.paymentNotice.append(strong, span);
    elements.submitButton.textContent =
      method === "wallet" ? "Confirm Order & Pay" : "Place Order";
  }

  function createPickupId() {
    const randomBytes = new Uint32Array(1);
    if (window.crypto?.getRandomValues) {
      window.crypto.getRandomValues(randomBytes);
      return `KS-${1000 + (randomBytes[0] % 9000)}`;
    }
    return `KS-${1000 + Math.floor(Math.random() * 9000)}`;
  }

  function renderPickupPass(pass) {
    currentPass = pass;
    document.querySelector("#pickup-checklist-title").textContent =
      pass.status === "verified" ? "Paid item checklist" : "Items awaiting payment";
    elements.pickupId.textContent = pass.id;
    elements.pickupOrderReference.textContent = `Order ${pass.id}`;
    elements.pickupStudentDetails.textContent = `${pass.studentName} · ${pass.studentRoom}`;
    elements.pickupStatus.textContent =
      pass.status === "verified"
        ? "✓ Verified for Pickup"
        : "Payment due at the store before pickup verification.";
    elements.pickupStatus.className = `pickup-status pickup-status--${
      pass.status === "verified" ? "verified" : "pending"
    }`;
    elements.pickupItems.replaceChildren();

    pass.items.forEach((item) => {
      const entry = document.createElement("li");
      entry.textContent = `${item.quantity} × ${item.name}`;
      elements.pickupItems.append(entry);
    });

    elements.savePickupButton.disabled = false;
  }

  function getStudentDetails() {
    const formData = new FormData(form);
    return {
      studentName: String(formData.get("studentName")).trim(),
      studentPhone: String(formData.get("studentPhone")).trim(),
      studentRoom: String(formData.get("studentRoom")).trim(),
    };
  }

  function saveOrderState(nextBalance, pass) {
    const oldValues = new Map(
      [CART_KEY, WALLET_KEY, LEGACY_STATE_KEY, PICKUP_KEY].map((key) => [
        key,
        window.localStorage.getItem(key),
      ]),
    );
    const legacyState = readLegacyState() ?? { cart: [], walletBalance };
    const nextLegacyState = {
      ...legacyState,
      cart: [],
      walletBalance: nextBalance,
    };

    try {
      window.localStorage.setItem(CART_KEY, JSON.stringify([]));
      window.localStorage.setItem(WALLET_KEY, String(nextBalance));
      window.localStorage.setItem(LEGACY_STATE_KEY, JSON.stringify(nextLegacyState));
      window.localStorage.setItem(PICKUP_KEY, JSON.stringify(pass));
    } catch (error) {
      oldValues.forEach((value, key) => {
        try {
          if (value === null) {
            window.localStorage.removeItem(key);
          } else {
            window.localStorage.setItem(key, value);
          }
        } catch (restoreError) {
          console.error(`Could not restore ${key} after a failed order save.`, restoreError);
        }
      });
      throw error;
    }
  }

  function handleSubmit(event) {
    event.preventDefault();
    showFeedback("");

    if (!form.reportValidity()) {
      return;
    }

    const validItems = cart.filter(Boolean);
    if (validItems.length === 0 || validItems.length !== cart.length) {
      showFeedback("Your basket is empty or contains invalid items. Please review it in the store.", "error");
      return;
    }

    let total;
    try {
      total = getCartTotal();
    } catch (error) {
      showFeedback("The basket total could not be calculated. Please review your basket.", "error");
      console.error("Could not calculate the checkout total.", error);
      return;
    }

    const method = selectedPaymentMethod();
    if (method === "wallet" && walletBalance < total) {
      showFeedback(
        `Not enough wallet funds. Your balance is ${formatMoney(walletBalance)} and the total is ${formatMoney(total)}.`,
        "error",
      );
      return;
    }

    const details = getStudentDetails();
    const nextBalance = method === "wallet" ? walletBalance - total : walletBalance;
    const pass = {
      id: createPickupId(),
      status: method === "wallet" ? "verified" : "pending",
      paymentMethod: method,
      total,
      createdAt: new Date().toISOString(),
      ...details,
      items: validItems.map((item) => ({ ...item })),
    };

    try {
      saveOrderState(nextBalance, pass);
    } catch (error) {
      showFeedback("Your order could not be saved in this browser. Check storage availability and try again.", "error");
      console.error("Could not persist the checkout order.", error);
      return;
    }

    cart = [];
    walletBalance = nextBalance;
    updateHeader();
    renderSummary();
    renderPickupPass(pass);
    document.querySelector(".checkout-step--current")?.classList.replace(
      "checkout-step--current",
      "checkout-step--complete",
    );
    document.querySelectorAll(".checkout-step")[2]?.classList.add("checkout-step--current");
    document.querySelectorAll(".checkout-step")[2]?.setAttribute("aria-current", "step");
    document.querySelectorAll(".checkout-step")[1]?.removeAttribute("aria-current");

    if (pass.status === "verified") {
      showFeedback(`Payment complete. ${formatMoney(total)} was deducted from your Hostel Wallet.`, "success");
    } else {
      showFeedback("Order saved. Pay at the store and show your pass to verify pickup.", "success");
    }
    elements.submitButton.disabled = true;
  }

  function savePickupId() {
    if (!currentPass) {
      return;
    }

    const lines = [
      "Katonga Supermarket Pickup Pass",
      `Pickup ID: ${currentPass.id}`,
      `Student: ${currentPass.studentName}`,
      `Phone / WhatsApp: ${currentPass.studentPhone}`,
      `Hostel & room: ${currentPass.studentRoom}`,
      `Payment status: ${currentPass.status === "verified" ? "Verified for Pickup" : "Payment due at store"}`,
      `Total: ${formatMoney(currentPass.total)}`,
      "Items:",
      ...currentPass.items.map((item) => `- ${item.quantity} x ${item.name}`),
      "Pickup: Katonga Supermarket counter, Nkozi - Katonga Hostel, Mon-Sun 8:00 AM - 11:00 PM",
    ];
    const file = new Blob([lines.join("\n")], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(file);
    const link = document.createElement("a");
    link.href = url;
    link.download = `${currentPass.id}-pickup-pass.txt`;
    document.body.append(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
  }

  try {
    cart = readCart();
    walletBalance = readWallet();
    updateHeader();
    renderSummary();
  } catch (error) {
    showFeedback(
      "Saved basket or wallet data could not be read. Please return to the store and try again.",
      "error",
    );
    elements.submitButton.disabled = true;
    console.error("Could not read checkout data from local storage.", error);
  }

  try {
    const savedPass = window.localStorage.getItem(PICKUP_KEY);
    if (savedPass) {
      renderPickupPass(JSON.parse(savedPass));
    }
  } catch (error) {
    console.error("Could not restore the saved pickup pass.", error);
  }

  form.addEventListener("change", (event) => {
    if (event.target instanceof HTMLInputElement && event.target.name === "paymentMethod") {
      updatePaymentNotice();
    }
  });
  form.addEventListener("submit", handleSubmit);
  elements.savePickupButton.addEventListener("click", savePickupId);
  updatePaymentNotice();
})();
