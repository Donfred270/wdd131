const preferenceKey = "baia-cafe-preferences";
const regionIds = ["all", "minas", "espirito", "bahia"];
const methodIds = ["v60", "french-press", "espresso"];

function readPreferences() {
  const defaults = { region: "all", method: "v60" };

  try {
    const saved = JSON.parse(localStorage.getItem(preferenceKey));

    return {
      region: regionIds.includes(saved?.region) ? saved.region : defaults.region,
      method: methodIds.includes(saved?.method) ? saved.method : defaults.method
    };
  } catch {
    return defaults;
  }
}

function setupNavigation() {
  const toggle = document.querySelector(".menu-toggle");
  const nav = document.querySelector("#site-nav");
  const desktop = window.matchMedia("(min-width: 48rem)");

  function setMenu(open) {
    toggle.hidden = desktop.matches;
    toggle.setAttribute("aria-expanded", open);
    nav.hidden = !desktop.matches && !open;
  }

  toggle.addEventListener("click", () => setMenu(nav.hidden));
  desktop.addEventListener("change", () => {
    const active = document.activeElement;
    setMenu(false);

    if (!desktop.matches && nav.contains(active)) {
      toggle.focus();
    } else if (desktop.matches && active === toggle) {
      nav.querySelector("a").focus();
    }
  });
  nav.addEventListener("click", (event) => {
    if (!desktop.matches && event.target.closest("a")) {
      setMenu(false);
      toggle.focus();
    }
  });
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && toggle.getAttribute("aria-expanded") === "true") {
      setMenu(false);
      toggle.focus();
    }
  });

  setMenu(false);
}

function updateChoices(buttons, field, selected) {
  buttons.forEach((button) => {
    button.setAttribute("aria-pressed", button.dataset[field] === selected);
  });
}

function setupRegionFilter(initialRegion) {
  const filter = document.querySelector("[data-region-filter]");
  if (!filter) return;

  const choices = Array.from(filter.querySelectorAll("[data-region-choice]"));
  const profiles = Array.from(document.querySelectorAll("[data-region]"));
  const status = document.querySelector("[data-region-status]");

  function showRegions(region) {
    const visibleProfiles = profiles.filter((profile) => region === "all" || profile.dataset.region === region);
    profiles.forEach((profile) => { profile.hidden = !visibleProfiles.includes(profile); });
    updateChoices(choices, "regionChoice", region);
    status.textContent = visibleProfiles.length === 1
      ? `Showing ${visibleProfiles[0].querySelector("h3").textContent}.`
      : `Showing all ${visibleProfiles.length} regions.`;
  }
 
  choices.forEach((button) => {
    button.addEventListener("click", () => showRegions(button.dataset.regionChoice));
  });
  showRegions(initialRegion);
  filter.hidden = false;
}

function setupBrewing({ region: initialRegion, method: initialMethod }) {
  const recipes = Array.from(document.querySelectorAll("[data-method]"));
  if (!recipes.length) return;

  const choices = Array.from(document.querySelectorAll("[data-method-choice]"));
  const status = document.querySelector("[data-method-status]");
  const form = document.querySelector("[data-preferences]");
  const feedback = document.querySelector("[data-preferences-status]");
  const regionSelect = form.elements.namedItem("region");
  const methodSelect = form.elements.namedItem("method");

  function showRecipe(method, focus = false) {
    const selected = recipes.find((recipe) => recipe.dataset.method === method);
    recipes.forEach((recipe) => { recipe.hidden = recipe !== selected; });
    updateChoices(choices, "methodChoice", method);

    const heading = selected.querySelector("h3");
    if (focus) {
      status.textContent = "";
      heading.focus();
    } else {
      status.textContent = `Showing the ${heading.textContent}.`;
    }
  }

  choices.forEach((button) => {
    button.addEventListener("click", () => showRecipe(button.dataset.methodChoice, true));
    button.hidden = false;
  });
  regionSelect.value = initialRegion;
  methodSelect.value = initialMethod;

  form.addEventListener("change", () => { feedback.textContent = ""; });
  form.addEventListener("submit", (event) => {
    event.preventDefault();
    const selected = { region: regionSelect.value, method: methodSelect.value };

    try {
      localStorage.setItem(preferenceKey, JSON.stringify(selected));
      showRecipe(selected.method);
      feedback.textContent = `Saved ${regionSelect.selectedOptions[0].textContent} and ${methodSelect.selectedOptions[0].textContent} on this browser.`;
    } catch {
      feedback.textContent = `This browser could not save your preferences.`;
    }
  });

  showRecipe(initialMethod);
  form.hidden = false;
}

const preferences = readPreferences();
setupNavigation();
setupRegionFilter(preferences.region);
setupBrewing(preferences);
