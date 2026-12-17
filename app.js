const STORAGE_KEY = "digi-dex-contacts";

const defaultContacts = [
  { name: "Alice", phone: "1234567890", email: "alice@example.com", industry: "Technology" },
  { name: "Bob", phone: "9876543210", email: "bob@example.com", industry: "Finance" },
  { name: "Charlie", phone: "5556667777", email: "charlie@example.com", industry: "Healthcare" },
  { name: "Dave", phone: "3334445555", email: "dave@example.com", industry: "Technology" }
];

let contacts = loadContacts();
let html5QrCode = null;
let scanning = false;

function loadContacts() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      const parsed = JSON.parse(saved);
      if (Array.isArray(parsed)) {
        return parsed;
      }
    }
  } catch (error) {
    console.warn("Could not read saved contacts", error);
  }

  localStorage.setItem(STORAGE_KEY, JSON.stringify(defaultContacts));
  return [...defaultContacts];
}

function saveContacts() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(contacts));
}

function showScreen(screenId) {
  document.querySelectorAll(".screen").forEach((screen) => {
    screen.classList.toggle("active", screen.id === screenId);
  });

  if (screenId === "new-screen") {
    document.getElementById("new-options").hidden = false;
    document.getElementById("contact-form").hidden = true;
  }

  if (screenId === "contacts-screen") {
    renderContacts();
  }

  if (screenId !== "new-screen") {
    stopCamera();
  }
}

function showToast(message) {
  const toast = document.getElementById("toast");
  toast.textContent = message;
  toast.classList.add("visible");
  window.setTimeout(() => toast.classList.remove("visible"), 2200);
}

function industryColor(industry) {
  switch ((industry || "").toLowerCase()) {
    case "technology":
      return "#add8e6";
    case "finance":
      return "#90ee90";
    case "healthcare":
      return "#ffb6c1";
    default:
      return "#a9a9a9";
  }
}

function renderContacts() {
  const list = document.getElementById("contact-list");
  list.replaceChildren();

  const sorted = [...contacts].sort((a, b) => {
    const colorDifference = industryColor(a.industry).localeCompare(industryColor(b.industry));
    return colorDifference || a.name.localeCompare(b.name, undefined, { sensitivity: "base" });
  });

  sorted.forEach((contact) => {
    const card = document.createElement("article");
    card.className = "contact-card";
    card.style.setProperty("--card-color", industryColor(contact.industry));
    card.innerHTML = `
      <p><strong>Name:</strong> ${escapeHtml(contact.name)}</p>
      <p><strong>Phone:</strong> ${escapeHtml(contact.phone)}</p>
      <p><strong>Email:</strong> ${escapeHtml(contact.email)}</p>
      <p><strong>Industry:</strong> ${escapeHtml(contact.industry)}</p>
    `;
    list.appendChild(card);
  });
}

function escapeHtml(value) {
  const element = document.createElement("span");
  element.textContent = value;
  return element.innerHTML;
}

function addContact(contact) {
  if (!contact.name || !contact.phone || !contact.email || !contact.industry) {
    showToast("All contact fields are required.");
    return false;
  }

  contacts.push(contact);
  saveContacts();
  sendContactToTelegram(contact);
  showScreen("home-screen");
  return true;
}

async function sendContactToTelegram(contact) {
  try {
    const response = await fetch("/api/send-contact", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(contact)
    });

    if (response.ok) {
      showToast(`Contact saved and sent: ${contact.name}`);
    } else {
      showToast(`Contact saved locally: ${contact.name}`);
    }
  } catch (error) {
    showToast(`Contact saved locally: ${contact.name}`);
  }
}

function parseQrText(text) {
  const parts = text.split(",").map((part) => part.trim());
  if (parts.length !== 4) {
    throw new Error("QR Code format incorrect. Expected: name,phone,email,industry");
  }

  return {
    name: parts[0],
    phone: parts[1],
    email: parts[2],
    industry: parts[3]
  };
}

async function startCamera() {
  if (typeof Html5Qrcode === "undefined") {
    showToast("QR scanner could not load. Check your internet connection.");
    return;
  }

  document.getElementById("reader").hidden = false;
  document.getElementById("stop-camera").hidden = false;
  document.getElementById("new-options").hidden = true;
  document.getElementById("contact-form").hidden = true;

  html5QrCode = html5QrCode || new Html5Qrcode("reader");

  try {
    await html5QrCode.start(
      { facingMode: "environment" },
      { fps: 10, qrbox: { width: 260, height: 260 } },
      onQrSuccess
    );
    scanning = true;
  } catch (error) {
    document.getElementById("reader").hidden = true;
    document.getElementById("stop-camera").hidden = true;
    document.getElementById("new-options").hidden = false;
    showToast("Camera permission denied or camera unavailable.");
  }
}

async function stopCamera() {
  if (html5QrCode && scanning) {
    try {
      await html5QrCode.stop();
    } catch (error) {
      console.warn("Could not stop QR camera", error);
    }
  }
  scanning = false;

  document.getElementById("reader").hidden = true;
  document.getElementById("stop-camera").hidden = true;
  document.getElementById("new-options").hidden = false;
}

async function onQrSuccess(decodedText) {
  await stopCamera();

  try {
    const contact = parseQrText(decodedText);
    addContact(contact);
  } catch (error) {
    showToast(error.message);
  }
}

async function scanQrImage(file) {
  if (typeof Html5Qrcode === "undefined") {
    showToast("QR scanner could not load.");
    return;
  }

  const scanner = new Html5Qrcode("reader");
  try {
    const result = await scanner.scanFile(file, true);
    const contact = parseQrText(result);
    addContact(contact);
  } catch (error) {
    showToast("Could not read a valid QR code.");
  }
}

document.querySelectorAll("[data-screen]").forEach((button) => {
  button.addEventListener("click", () => showScreen(button.dataset.screen));
});

document.getElementById("show-manual").addEventListener("click", () => {
  document.getElementById("new-options").hidden = true;
  document.getElementById("contact-form").hidden = false;
});

document.getElementById("contact-form").addEventListener("submit", (event) => {
  event.preventDefault();

  addContact({
    name: document.getElementById("name").value.trim(),
    phone: document.getElementById("phone").value.trim(),
    email: document.getElementById("email").value.trim(),
    industry: document.getElementById("industry").value.trim()
  });

  event.currentTarget.reset();
});

document.getElementById("start-camera").addEventListener("click", startCamera);
document.getElementById("stop-camera").addEventListener("click", stopCamera);
document.getElementById("qr-file").addEventListener("change", (event) => {
  if (event.target.files.length) {
    scanQrImage(event.target.files[0]);
  }
  event.target.value = "";
});
