const STORAGE_KEYS = {
  favorites: "tcar_favorite_pets",
  draft: "tcar_contact_draft",
};

const PETS = [
  { id: "milo", name: "Milo", species: "cat", temperament: "calm", note: "Quiet tabby looking for a low-key home." },
  { id: "pip", name: "Pip", species: "dog", temperament: "playful", note: "Energetic terrier mix who loves walks." },
  { id: "clover", name: "Clover", species: "small", temperament: "calm", note: "Gentle rabbit good with older kids." },
];

function loadFavorites() {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.favorites);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

function saveFavorites(ids) {
  localStorage.setItem(STORAGE_KEYS.favorites, JSON.stringify(ids));
}

function renderFavoritesSummary(favorites) {
  const box = document.getElementById("favorites-summary");
  if (!box) return;

  if (favorites.length === 0) {
    box.textContent = "Saved pets: none yet";
    return;
  }

  const names = PETS
    .filter((pet) => favorites.includes(pet.id))
    .map((pet) => pet.name);

  box.textContent = `Saved pets: ${names.join(", ")}`;
}

function syncFavoriteButtons(favorites) {
  document.querySelectorAll("[data-pet-id]").forEach((btn) => {
    const id = btn.getAttribute("data-pet-id");
    const saved = favorites.includes(id);
    btn.setAttribute("aria-pressed", String(saved));
    btn.textContent = saved ? "Saved" : "Save pet";
  });
}

function toggleFavorite(petId) {
  const current = loadFavorites();
  const next = current.includes(petId)
    ? current.filter((id) => id !== petId)
    : [...current, petId];

  saveFavorites(next);
  syncFavoriteButtons(next);
  renderFavoritesSummary(next);
}

function filterPetsBySpecies(species) {
  document.querySelectorAll("[data-species]").forEach((card) => {
    const match = species === "all" || card.getAttribute("data-species") === species;
    card.hidden = !match;
  });
}

function setFieldError(input, message) {
  const errorEl = document.getElementById(`${input.id}-error`);
  if (errorEl) errorEl.textContent = message;
  input.setAttribute("aria-invalid", message ? "true" : "false");
}

function validateInquiryForm(form) {
  const nameInput = form.querySelector("#full-name");
  const emailInput = form.querySelector("#email");
  const phoneInput = form.querySelector("#phone");
  const interestInput = form.querySelector("#interest");
  const notesInput = form.querySelector("#notes");
  let valid = true;

  if (nameInput) {
    const val = nameInput.value.trim();
    if (val.length < 2) {
      setFieldError(nameInput, "Enter at least 2 characters for your full name.");
      valid = false;
    } else {
      setFieldError(nameInput, "");
    }
  }

  if (emailInput) {
    const val = emailInput.value.trim();
    const looksValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val);
    if (!looksValid) {
      setFieldError(emailInput, "Enter a valid email address.");
      valid = false;
    } else {
      setFieldError(emailInput, "");
    }
  }

  if (phoneInput) {
    const val = phoneInput.value.trim();
    if (val && !/^[0-9]{3}-[0-9]{3}-[0-9]{4}$/.test(val)) {
      setFieldError(phoneInput, "Use the format 555-555-5555.");
      valid = false;
    } else {
      setFieldError(phoneInput, "");
    }
  }

  if (interestInput) {
    if (!interestInput.value) {
      setFieldError(interestInput, "Choose how you want to help.");
      valid = false;
    } else {
      setFieldError(interestInput, "");
    }
  }

  if (notesInput) {
    const val = notesInput.value.trim();
    if (val.length < 10) {
      setFieldError(notesInput, "Enter at least 10 characters in your message.");
      valid = false;
    } else {
      setFieldError(notesInput, "");
    }
  }

  return valid;
}

function loadDraft(form) {
  const raw = localStorage.getItem(STORAGE_KEYS.draft);
  if (!raw) return;

  try {
    const draft = JSON.parse(raw);
    if (form.elements["full-name"] && draft.fullName) form.elements["full-name"].value = draft.fullName;
    if (form.elements["email"] && draft.email) form.elements["email"].value = draft.email;
    if (form.elements["phone"] && draft.phone) form.elements["phone"].value = draft.phone;
    if (form.elements["interest"] && draft.interest) form.elements["interest"].value = draft.interest;
    if (form.elements["notes"] && draft.notes) form.elements["notes"].value = draft.notes;
  } catch {
    // ignore malformed draft
  }
}

function saveDraft(form) {
  const draft = {
    fullName: form.elements["full-name"]?.value ?? "",
    email: form.elements["email"]?.value ?? "",
    phone: form.elements["phone"]?.value ?? "",
    interest: form.elements["interest"]?.value ?? "",
    notes: form.elements["notes"]?.value ?? "",
  };
  localStorage.setItem(STORAGE_KEYS.draft, JSON.stringify(draft));
}

function initApp() {
  const favorites = loadFavorites();
  syncFavoriteButtons(favorites);
  renderFavoritesSummary(favorites);

  document.querySelectorAll("[data-pet-id]").forEach((btn) => {
    btn.addEventListener("click", () => toggleFavorite(btn.getAttribute("data-pet-id")));
  });

  const filterSelect = document.getElementById("species-filter");
  if (filterSelect) {
    filterSelect.addEventListener("change", (e) => filterPetsBySpecies(e.target.value));
  }

  const form = document.getElementById("adoption-form");
  if (!form) return;

  loadDraft(form);

  form.addEventListener("input", () => saveDraft(form));
  form.addEventListener("change", () => saveDraft(form));

  form.addEventListener("submit", (e) => {
    if (!validateInquiryForm(form)) {
      e.preventDefault();
    }
  });
}

document.addEventListener("DOMContentLoaded", initApp);