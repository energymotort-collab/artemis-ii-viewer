const STORAGE_KEY = "artemis-viewer-language";

function getStoredLanguage() {
  try {
    const value = window.localStorage.getItem(STORAGE_KEY);
    return value === "en" || value === "uk" ? value : null;
  } catch {
    return null;
  }
}

function setStoredLanguage(language) {
  try {
    window.localStorage.setItem(STORAGE_KEY, language);
  } catch {}
}

function applyLanguage(language) {
  document.documentElement.lang = language;

  document.querySelectorAll("[data-lang]").forEach((node) => {
    node.classList.toggle("is-visible", node.dataset.lang === language);
  });

  document.querySelectorAll(".lang-switch button").forEach((button) => {
    button.classList.toggle("active", button.dataset.language === language);
  });

  const body = document.body;
  const title = language === "en" ? body.dataset.titleEn : body.dataset.titleUk;
  if (title) {
    document.title = title;
  }

  setStoredLanguage(language);
}

document.addEventListener("DOMContentLoaded", () => {
  const initialLanguage = getStoredLanguage() || "uk";
  applyLanguage(initialLanguage);

  document.querySelectorAll(".lang-switch button").forEach((button) => {
    button.addEventListener("click", () => {
      applyLanguage(button.dataset.language);
    });
  });
});
