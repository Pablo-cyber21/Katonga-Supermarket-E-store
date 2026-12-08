// Validate contact inquiries and open a prefilled WhatsApp message.
(() => {
  "use strict";

  const WHATSAPP_URL = "https://api.whatsapp.com/send?phone=256702082003";

  const form = document.querySelector("#contact-form");
  if (!form) {
    return;
  }

  const fields = {
    name: form.querySelector("#contact-name"),
    phone: form.querySelector("#contact-phone"),
    topic: form.querySelector("#contact-topic"),
    message: form.querySelector("#contact-message"),
  };
  const status = document.querySelector("#contact-status");

  function showStatus(message, type) {
    status.textContent = message;
    status.className = `contact-status contact-status--${type}`;
    status.hidden = false;
  }

  function readInquiry() {
    return {
      name: fields.name.value.trim(),
      phone: fields.phone.value.trim(),
      topic: fields.topic.value,
      message: fields.message.value.trim(),
    };
  }

  function handleSubmit(event) {
    event.preventDefault();
    if (!form.reportValidity()) {
      return;
    }

    const inquiry = readInquiry();
    if (window.navigator.onLine === false) {
      showStatus("WhatsApp needs an internet connection. Reconnect or use the Call the Store button.", "error");
      return;
    }

    const message = [
      "Hello Katonga Supermarket,",
      `Name: ${inquiry.name}`,
      `Phone / WhatsApp: ${inquiry.phone}`,
      `Topic: ${inquiry.topic}`,
      `Message: ${inquiry.message}`,
    ].join("\n");
    const url = `${WHATSAPP_URL}&text=${encodeURIComponent(message)}`;
    showStatus(
      "WhatsApp is opening with your message ready. Review it and tap Send there. If it does not open, use the WhatsApp or Call links.",
      "notice",
    );
    window.open(url, "_blank", "noopener,noreferrer");
  }

  form.addEventListener("submit", handleSubmit);
})();
