// Shared header state: synchronize wallet and cart badges with localStorage.
(() => {
  "use strict";

  const STORAGE_KEY = "katonga-supermarket-state-v1";
  const CART_STORAGE_KEY = "katonga_cart_items";
  const WALLET_STORAGE_KEY = "katonga_wallet_ugx";
  const DEFAULT_BALANCE = 25000;
  const MAX_SAFE_AMOUNT = Number.MAX_SAFE_INTEGER;

  function isValidCartItem(item) {
    return (
      item !== null &&
      typeof item === "object" &&
      typeof item.id === "string" &&
      typeof item.name === "string" &&
      Number.isSafeInteger(item.price) &&
      item.price >= 0 &&
      Number.isSafeInteger(item.quantity) &&
      item.quantity > 0
    );
  }

  function isValidState(value) {
    return (
      value !== null &&
      typeof value === "object" &&
      Number.isSafeInteger(value.walletBalance) &&
      value.walletBalance >= 0 &&
      Array.isArray(value.cart) &&
      value.cart.every(isValidCartItem)
    );
  }

  function loadState() {
    const defaultState = { walletBalance: DEFAULT_BALANCE, cart: [] };

    try {
      const savedState = window.localStorage.getItem(STORAGE_KEY);
      const state = savedState === null ? defaultState : JSON.parse(savedState);
      if (!isValidState(state)) {
        console.error("Saved Katonga Supermarket data is invalid; using starter values.");
        return defaultState;
      }

      const savedWallet = window.localStorage.getItem(WALLET_STORAGE_KEY);
      const savedCart = window.localStorage.getItem(CART_STORAGE_KEY);
      const nextState = { ...state, cart: state.cart.map((item) => ({ ...item })) };

      if (savedWallet !== null) {
        const walletBalance = Number(savedWallet);
        if (Number.isSafeInteger(walletBalance) && walletBalance >= 0) {
          nextState.walletBalance = walletBalance;
        } else {
          console.error("Saved Katonga Supermarket wallet balance is invalid.");
        }
      }

      if (savedCart !== null) {
        const cart = JSON.parse(savedCart);
        if (Array.isArray(cart) && cart.every(isValidCartItem)) {
          nextState.cart = cart;
        } else {
          console.error("Saved Katonga Supermarket basket is invalid.");
        }
      }

      return nextState;
    } catch (error) {
      console.error("Could not load Katonga Supermarket data from local storage.", error);
      return defaultState;
    }
  }

  let state = loadState();

  function saveState() {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
      window.localStorage.setItem(WALLET_STORAGE_KEY, String(state.walletBalance));
      window.localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(state.cart));
    } catch (error) {
      console.error("Could not save Katonga Supermarket data to local storage.", error);
    }
  }

  function formatMoney(amount) {
    return `UGX ${amount.toLocaleString("en-UG")}`;
  }

  function getCartCount() {
    return state.cart.reduce((count, item) => count + item.quantity, 0);
  }

  function updateHeader() {
    document.querySelectorAll("[data-wallet-balance]").forEach((element) => {
      element.textContent = `Wallet: ${formatMoney(state.walletBalance)}`;
    });

    document.querySelectorAll("[data-cart-count]").forEach((element) => {
      element.textContent = `Cart: ${getCartCount()}`;
    });
  }

  function addToCart(product) {
    if (
      !product ||
      typeof product.id !== "string" ||
      typeof product.name !== "string" ||
      !Number.isSafeInteger(product.price) ||
      product.price < 0
    ) {
      throw new TypeError("A cart item needs a string id and name, and a non-negative whole-number price.");
    }

    const existingItem = state.cart.find((item) => item.id === product.id);
    if (existingItem) {
      if (existingItem.quantity >= MAX_SAFE_AMOUNT) {
        throw new RangeError("The cart item quantity is too large.");
      }
      existingItem.quantity += 1;
    } else {
      state.cart.push({
        id: product.id,
        name: product.name,
        price: product.price,
        quantity: 1,
      });
    }

    saveState();
    updateHeader();
    document.dispatchEvent(new CustomEvent("katonga:cart-updated", { detail: getState() }));
  }

  function removeFromCart(productId) {
    if (typeof productId !== "string" || productId.length === 0) {
      throw new TypeError("A product id is required to remove a cart item.");
    }

    const itemIndex = state.cart.findIndex((item) => item.id === productId);
    if (itemIndex === -1) {
      return;
    }

    if (state.cart[itemIndex].quantity > 1) {
      state.cart[itemIndex].quantity -= 1;
    } else {
      state.cart.splice(itemIndex, 1);
    }

    saveState();
    updateHeader();
    document.dispatchEvent(new CustomEvent("katonga:cart-updated", { detail: getState() }));
  }

  function topUpWallet(amount) {
    if (!Number.isSafeInteger(amount) || amount <= 0) {
      throw new TypeError("Wallet top-ups must be a positive whole number of UGX.");
    }
    if (state.walletBalance > MAX_SAFE_AMOUNT - amount) {
      throw new RangeError("The wallet balance would exceed the supported amount.");
    }

    state.walletBalance += amount;
    saveState();
    updateHeader();
    document.dispatchEvent(new CustomEvent("katonga:wallet-updated", { detail: getState() }));
  }

  function getState() {
    return {
      walletBalance: state.walletBalance,
      cart: state.cart.map((item) => ({ ...item })),
    };
  }

  function requestWalletTopUp() {
    const input = window.prompt("Enter the amount to add to your wallet in UGX:");
    if (input === null) {
      return;
    }

    const amount = Number(input.replace(/[,\s]/g, ""));
    if (!Number.isSafeInteger(amount) || amount <= 0) {
      window.alert("Enter a valid whole-number amount greater than UGX 0.");
      return;
    }

    try {
      topUpWallet(amount);
      window.alert(`${formatMoney(amount)} added to your wallet.`);
    } catch (error) {
      console.error("Wallet top-up failed.", error);
      window.alert("The wallet could not be topped up. Please try a smaller amount.");
    }
  }

  document.addEventListener("click", (event) => {
    if (!(event.target instanceof Element)) {
      return;
    }

    const topUpButton = event.target.closest("[data-wallet-topup]");
    if (topUpButton) {
      requestWalletTopUp();
      return;
    }

    const addButton = event.target.closest("[data-cart-add]");
    if (addButton) {
      try {
        addToCart({
          id: addButton.dataset.productId,
          name: addButton.dataset.productName,
          price: Number(addButton.dataset.productPrice),
        });
      } catch (error) {
        console.error("Could not add the selected item to the cart.", error);
        window.alert("This item could not be added to your cart. Please try again.");
      }
      return;
    }

    const removeButton = event.target.closest("[data-cart-remove]");
    if (removeButton) {
      try {
        removeFromCart(removeButton.dataset.cartRemove);
      } catch (error) {
        console.error("Could not remove the selected item from the cart.", error);
        window.alert("This item could not be removed from your cart. Please try again.");
      }
    }
  });

  window.KatongaStore = Object.freeze({
    addToCart,
    getState,
    removeFromCart,
    topUpWallet,
  });

  updateHeader();
})();
