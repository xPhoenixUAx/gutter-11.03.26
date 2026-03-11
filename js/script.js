const mockProviders = {
  cleaning: [
    { name: "Blue Ridge Gutters", rating: "4.9", eta: "12 min", specialty: "Seasonal cleaning", states: "GA, NC" },
    { name: "Clearline Home Flow", rating: "4.8", eta: "9 min", specialty: "Downspout clearing", states: "IL, IN" },
    { name: "Summit Drain Works", rating: "4.7", eta: "15 min", specialty: "Two-story access", states: "CO, UT" }
  ],
  repair: [
    { name: "North Point Gutter Repair", rating: "4.9", eta: "18 min", specialty: "Leak correction", states: "OH, MI" },
    { name: "Solid Run Roofing & Gutters", rating: "4.8", eta: "14 min", specialty: "Bracket resets", states: "PA, NJ" },
    { name: "RainRoute Specialists", rating: "4.7", eta: "16 min", specialty: "Pitch adjustment", states: "TX, OK" }
  ],
  installation: [
    { name: "Seamline Exterior Systems", rating: "4.9", eta: "20 min", specialty: "Seamless aluminum", states: "AZ, NV" },
    { name: "Harbor Edge Gutters", rating: "4.8", eta: "17 min", specialty: "Full replacements", states: "WA, OR" },
    { name: "Copper Crest Install Group", rating: "4.7", eta: "22 min", specialty: "Premium profiles", states: "MA, CT" }
  ],
  guards: [
    { name: "ShieldGrid Gutter Pros", rating: "4.8", eta: "11 min", specialty: "Micro-mesh guards", states: "FL, SC" },
    { name: "LeafLock Compare Network", rating: "4.7", eta: "13 min", specialty: "Guard retrofits", states: "TN, KY" },
    { name: "CleanRun Protection Co.", rating: "4.8", eta: "19 min", specialty: "Maintenance reduction", states: "MO, KS" }
  ]
};

const setupIcons = () => {
  if (window.lucide) {
    window.lucide.createIcons();
  }
};

const setupMobileMenu = () => {
  const menu = document.querySelector("[data-mobile-menu]");
  const openButton = document.querySelector("[data-menu-open]");
  const closeButtons = document.querySelectorAll("[data-menu-close]");
  const dropdowns = menu?.querySelectorAll("[data-mobile-dropdown]") || [];

  if (!menu || !openButton) {
    return;
  }

  const currentFile = window.location.pathname.split("/").pop() || "index.html";

  const closeDropdown = (dropdown) => {
    const toggle = dropdown.querySelector("[data-mobile-dropdown-toggle]");

    dropdown.classList.remove("is-open");

    if (toggle) {
      toggle.setAttribute("aria-expanded", "false");
    }
  };

  const openDropdown = (dropdown) => {
    const toggle = dropdown.querySelector("[data-mobile-dropdown-toggle]");

    dropdown.classList.add("is-open");

    if (toggle) {
      toggle.setAttribute("aria-expanded", "true");
    }
  };

  dropdowns.forEach((dropdown) => {
    const toggle = dropdown.querySelector("[data-mobile-dropdown-toggle]");
    const hasActiveLink = Array.from(dropdown.querySelectorAll("a")).some((link) => link.getAttribute("href") === currentFile);

    if (!toggle) {
      return;
    }

    if (hasActiveLink) {
      openDropdown(dropdown);
    }

    toggle.addEventListener("click", () => {
      const isOpen = dropdown.classList.contains("is-open");

      dropdowns.forEach((item) => {
        if (item !== dropdown) {
          closeDropdown(item);
        }
      });

      if (isOpen) {
        closeDropdown(dropdown);
        return;
      }

      openDropdown(dropdown);
    });
  });

  const openMenu = () => {
    menu.classList.add("is-open");
    menu.setAttribute("aria-hidden", "false");
    openButton.setAttribute("aria-expanded", "true");
    document.body.classList.add("is-menu-open");
  };

  const closeMenu = () => {
    menu.classList.remove("is-open");
    menu.setAttribute("aria-hidden", "true");
    openButton.setAttribute("aria-expanded", "false");
    document.body.classList.remove("is-menu-open");
  };

  openButton.addEventListener("click", openMenu);
  closeButtons.forEach((button) => {
    button.addEventListener("click", closeMenu);
  });

  menu.addEventListener("click", (event) => {
    if (event.target === menu) {
      closeMenu();
    }
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") {
      closeMenu();
    }
  });
};

const setupDesktopDropdown = () => {
  const dropdowns = document.querySelectorAll("[data-desktop-dropdown]");

  if (!dropdowns.length) {
    return;
  }

  dropdowns.forEach((dropdown) => {
    const toggle = dropdown.querySelector("[data-dropdown-toggle]");

    if (!toggle) {
      return;
    }

    const closeDropdown = () => {
      dropdown.classList.remove("is-open");
      toggle.setAttribute("aria-expanded", "false");
    };

    const openDropdown = () => {
      dropdown.classList.add("is-open");
      toggle.setAttribute("aria-expanded", "true");
    };

    toggle.addEventListener("click", (event) => {
      event.stopPropagation();

      if (dropdown.classList.contains("is-open")) {
        closeDropdown();
        return;
      }

      dropdowns.forEach((item) => {
        const itemToggle = item.querySelector("[data-dropdown-toggle]");

        item.classList.remove("is-open");

        if (itemToggle) {
          itemToggle.setAttribute("aria-expanded", "false");
        }
      });

      openDropdown();
    });

    dropdown.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", closeDropdown);
    });

    document.addEventListener("click", (event) => {
      if (!dropdown.contains(event.target)) {
        closeDropdown();
      }
    });

    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape") {
        closeDropdown();
      }
    });
  });
};

const createResultMarkup = (provider, zip) => `
  <article class="result-card">
    <div class="result-card__top">
      <div>
        <strong>${provider.name}</strong>
        <span>${provider.specialty}</span>
      </div>
      <span class="status-chip">${provider.rating} rating</span>
    </div>
    <div class="result-card__meta">
      <span>ZIP match: ${zip}</span>
      <span>Avg. response: ${provider.eta}</span>
      <span>Coverage: ${provider.states}</span>
    </div>
  </article>
`;

const setupMatchForms = () => {
  const forms = document.querySelectorAll("[data-match-form]");

  forms.forEach((form) => {
    form.addEventListener("submit", (event) => {
      event.preventDefault();

      const formData = new FormData(form);
      const zip = String(formData.get("zip") || "").trim();
      const service = String(formData.get("service") || "cleaning").trim();
      const resultsContainer = form.parentElement.querySelector("[data-match-results]") || document.querySelector("[data-match-results]");

      if (!resultsContainer) {
        return;
      }

      if (!/^\d{5}$/.test(zip)) {
        resultsContainer.innerHTML = `
          <article class="result-card">
            <strong>Please enter a valid 5-digit ZIP code.</strong>
            <div class="result-card__meta">
              <span>Example: 30309</span>
            </div>
          </article>
        `;
        return;
      }

      const providers = mockProviders[service] || mockProviders.cleaning;
      resultsContainer.innerHTML = providers
        .map((provider) => createResultMarkup(provider, zip))
        .join("");

      resultsContainer.scrollIntoView({ behavior: "smooth", block: "nearest" });
    });
  });
};

const setupServiceCards = () => {
  const cards = document.querySelectorAll("[data-service-card]");

  cards.forEach((card) => {
    card.addEventListener("mouseenter", () => {
      cards.forEach((item) => item.classList.remove("is-active"));
      card.classList.add("is-active");
    });

    card.addEventListener("focusin", () => {
      cards.forEach((item) => item.classList.remove("is-active"));
      card.classList.add("is-active");
    });
  });
};

const setupReveals = () => {
  const items = document.querySelectorAll("[data-reveal]");

  if (!items.length || !("IntersectionObserver" in window)) {
    items.forEach((item) => item.classList.add("is-visible"));
    return;
  }

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.12 }
  );

  items.forEach((item) => observer.observe(item));
};

const setupContactForm = () => {
  const form = document.querySelector("[data-contact-form]");
  const feedback = document.querySelector("[data-contact-feedback]");

  if (!form || !feedback) {
    return;
  }

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    feedback.textContent = "Message received. A support response can be expected by the next business day.";
    form.reset();
  });
};

const COOKIE_PREFERENCES_KEY = "guttermatch_cookie_preferences_v1";

const defaultCookiePreferences = {
  essential: true,
  functional: false,
  analytics: false,
  marketing: false
};

const normalizeCookiePreferences = (preferences = {}) => ({
  essential: true,
  functional: Boolean(preferences.functional),
  analytics: Boolean(preferences.analytics),
  marketing: Boolean(preferences.marketing)
});

const readCookiePreferences = () => {
  try {
    const storedValue = window.localStorage.getItem(COOKIE_PREFERENCES_KEY);

    if (!storedValue) {
      return null;
    }

    return normalizeCookiePreferences(JSON.parse(storedValue));
  } catch (error) {
    return null;
  }
};

const writeCookiePreferences = (preferences) => {
  try {
    window.localStorage.setItem(
      COOKIE_PREFERENCES_KEY,
      JSON.stringify({
        ...normalizeCookiePreferences(preferences),
        consentedAt: new Date().toISOString()
      })
    );
  } catch (error) {
    // Ignore storage issues and keep the UI usable.
  }
};

const applyCookiePreferences = (preferences) => {
  const normalized = normalizeCookiePreferences(preferences);

  window.gutterMatchCookiePreferences = normalized;
  document.documentElement.dataset.cookieEssential = "enabled";
  document.documentElement.dataset.cookieFunctional = normalized.functional ? "enabled" : "disabled";
  document.documentElement.dataset.cookieAnalytics = normalized.analytics ? "enabled" : "disabled";
  document.documentElement.dataset.cookieMarketing = normalized.marketing ? "enabled" : "disabled";

  window.dispatchEvent(
    new CustomEvent("guttermatch:cookies-changed", {
      detail: normalized
    })
  );
};

const setupCookieControls = () => {
  const savedPreferences = readCookiePreferences();

  const cookieMarkup = `
    <aside class="cookie-banner" aria-live="polite" data-cookie-banner>
      <div class="cookie-banner__content">
        <p class="eyebrow">Cookie Notice</p>
        <h3>Choose how cookies work on this site.</h3>
        <p>
          Essential cookies keep the Platform working. Optional cookies can be enabled for analytics,
          functional preferences, and marketing. Review the full <a href="cookie-policy.html">Cookie Policy</a>.
        </p>
      </div>
      <div class="cookie-banner__actions">
        <button class="button button-primary" type="button" data-cookie-accept>Accept All</button>
        <button class="button button-secondary" type="button" data-cookie-reject>Reject Non-Essential</button>
        <button class="button button-secondary" type="button" data-cookie-customize>Customize</button>
      </div>
    </aside>

    <button class="cookie-manage" type="button" data-cookie-manage aria-label="Open cookie settings">
      <i data-lucide="sliders-horizontal"></i>
      <span>Cookie Settings</span>
    </button>

    <div class="cookie-preferences" aria-hidden="true" data-cookie-preferences>
      <div class="cookie-preferences__dialog surface-card" role="dialog" aria-modal="true" aria-labelledby="cookie-preferences-title">
        <div class="cookie-preferences__head">
          <div class="cookie-preferences__intro">
            <p class="eyebrow">Cookie Preferences</p>
            <h2 id="cookie-preferences-title">Modify cookie categories.</h2>
            <p>
              Essential cookies stay enabled because they support security and core platform behavior.
              The remaining categories can be turned on or off at any time.
            </p>
          </div>
          <button class="cookie-preferences__close" type="button" data-cookie-close aria-label="Close cookie settings">Close</button>
        </div>

        <div class="cookie-preferences__list">
          <article class="cookie-preferences__option">
            <div class="cookie-preferences__copy">
              <h3>Essential cookies</h3>
              <p>Required for navigation, secure form handling, and saving your cookie settings.</p>
              <span class="cookie-preferences__status">Always active</span>
            </div>
            <label class="cookie-switch" aria-label="Essential cookies always active">
              <input type="checkbox" checked disabled>
              <span class="cookie-switch__track"></span>
            </label>
          </article>

          <article class="cookie-preferences__option">
            <div class="cookie-preferences__copy">
              <h3>Functional cookies</h3>
              <p>Remembers browsing preferences and can keep temporary form choices available between pages.</p>
            </div>
            <label class="cookie-switch" for="cookie-functional">
              <input id="cookie-functional" name="functional" type="checkbox" data-cookie-toggle>
              <span class="cookie-switch__track"></span>
            </label>
          </article>

          <article class="cookie-preferences__option">
            <div class="cookie-preferences__copy">
              <h3>Analytics cookies</h3>
              <p>Helps understand page usage patterns so navigation and matching flows can be improved.</p>
            </div>
            <label class="cookie-switch" for="cookie-analytics">
              <input id="cookie-analytics" name="analytics" type="checkbox" data-cookie-toggle>
              <span class="cookie-switch__track"></span>
            </label>
          </article>

          <article class="cookie-preferences__option">
            <div class="cookie-preferences__copy">
              <h3>Marketing cookies</h3>
              <p>Supports advertising relevance and campaign measurement related to home improvement services.</p>
            </div>
            <label class="cookie-switch" for="cookie-marketing">
              <input id="cookie-marketing" name="marketing" type="checkbox" data-cookie-toggle>
              <span class="cookie-switch__track"></span>
            </label>
          </article>
        </div>

        <div class="cookie-preferences__actions">
          <button class="button button-primary" type="button" data-cookie-save>Save Preferences</button>
          <button class="button button-secondary" type="button" data-cookie-accept-panel>Accept All</button>
          <button class="button button-secondary" type="button" data-cookie-reject-panel>Reject Non-Essential</button>
        </div>
      </div>
    </div>
  `;

  document.body.insertAdjacentHTML("beforeend", cookieMarkup);
  setupIcons();

  const banner = document.querySelector("[data-cookie-banner]");
  const manageButton = document.querySelector("[data-cookie-manage]");
  const preferencesPanel = document.querySelector("[data-cookie-preferences]");
  const closeButton = document.querySelector("[data-cookie-close]");
  const acceptButton = document.querySelector("[data-cookie-accept]");
  const rejectButton = document.querySelector("[data-cookie-reject]");
  const customizeButton = document.querySelector("[data-cookie-customize]");
  const saveButton = document.querySelector("[data-cookie-save]");
  const acceptPanelButton = document.querySelector("[data-cookie-accept-panel]");
  const rejectPanelButton = document.querySelector("[data-cookie-reject-panel]");
  const toggleInputs = preferencesPanel?.querySelectorAll("[data-cookie-toggle]") || [];
  const firstToggle = toggleInputs[0] || closeButton;
  let lastFocusedElement = null;

  if (
    !banner ||
    !manageButton ||
    !preferencesPanel ||
    !closeButton ||
    !acceptButton ||
    !rejectButton ||
    !customizeButton ||
    !saveButton ||
    !acceptPanelButton ||
    !rejectPanelButton ||
    !firstToggle
  ) {
    return;
  }

  const syncPreferencesUI = (preferences) => {
    const normalized = normalizeCookiePreferences(preferences);

    toggleInputs.forEach((input) => {
      input.checked = normalized[input.name];
    });
  };

  const setManageVisibility = (isVisible) => {
    manageButton.classList.toggle("is-visible", isVisible);
  };

  const openPreferences = (trigger = null) => {
    lastFocusedElement = trigger;
    syncPreferencesUI(readCookiePreferences() || defaultCookiePreferences);
    preferencesPanel.classList.add("is-open");
    preferencesPanel.setAttribute("aria-hidden", "false");
    document.body.classList.add("is-modal-open");
    window.setTimeout(() => firstToggle.focus(), 20);
  };

  const closePreferences = () => {
    preferencesPanel.classList.remove("is-open");
    preferencesPanel.setAttribute("aria-hidden", "true");
    document.body.classList.remove("is-modal-open");

    if (lastFocusedElement instanceof HTMLElement) {
      lastFocusedElement.focus();
    }
  };

  const commitPreferences = (preferences) => {
    const normalized = normalizeCookiePreferences(preferences);

    writeCookiePreferences(normalized);
    applyCookiePreferences(normalized);
    banner.classList.remove("is-visible");
    setManageVisibility(true);
    closePreferences();
  };

  const collectPreferences = () => {
    const nextPreferences = { ...defaultCookiePreferences };

    toggleInputs.forEach((input) => {
      nextPreferences[input.name] = input.checked;
    });

    return nextPreferences;
  };

  if (savedPreferences) {
    applyCookiePreferences(savedPreferences);
    syncPreferencesUI(savedPreferences);
    setManageVisibility(true);
  } else {
    applyCookiePreferences(defaultCookiePreferences);
    banner.classList.add("is-visible");
  }

  acceptButton.addEventListener("click", () => {
    commitPreferences({
      essential: true,
      functional: true,
      analytics: true,
      marketing: true
    });
  });

  rejectButton.addEventListener("click", () => {
    commitPreferences(defaultCookiePreferences);
  });

  customizeButton.addEventListener("click", () => {
    openPreferences(customizeButton);
  });

  manageButton.addEventListener("click", () => {
    openPreferences(manageButton);
  });

  closeButton.addEventListener("click", closePreferences);

  saveButton.addEventListener("click", () => {
    commitPreferences(collectPreferences());
  });

  acceptPanelButton.addEventListener("click", () => {
    commitPreferences({
      essential: true,
      functional: true,
      analytics: true,
      marketing: true
    });
  });

  rejectPanelButton.addEventListener("click", () => {
    commitPreferences(defaultCookiePreferences);
  });

  preferencesPanel.addEventListener("click", (event) => {
    if (event.target === preferencesPanel) {
      closePreferences();
    }
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && preferencesPanel.classList.contains("is-open")) {
      closePreferences();
    }
  });
};

const setupContactModal = () => {
  const triggers = document.querySelectorAll(".header-actions .button-secondary.desktop-only");

  if (!triggers.length) {
    return;
  }

  const modalMarkup = `
    <div class="contact-modal" aria-hidden="true" data-contact-modal>
      <div class="contact-modal__dialog surface-card" role="dialog" aria-modal="true" aria-labelledby="contact-modal-title">
        <div class="contact-modal__head">
          <div class="contact-modal__intro">
            <p class="eyebrow">Request Matching</p>
            <h2 id="contact-modal-title">Tell us what you need.</h2>
            <p>Share a few details and a matching request can be routed to local gutter providers in your area.</p>
          </div>
          <button class="contact-modal__close" type="button" data-contact-modal-close aria-label="Close request form">Close</button>
        </div>
        <form class="contact-form contact-modal__form" data-modal-form>
          <div class="contact-modal__grid">
            <div class="field-group">
              <label for="modal-name">Full name</label>
              <input id="modal-name" name="name" type="text" placeholder="Your name" required>
            </div>
            <div class="field-group">
              <label for="modal-phone">Phone number</label>
              <input id="modal-phone" name="phone" type="tel" placeholder="(555) 555-0147" required>
            </div>
            <div class="field-group">
              <label for="modal-zip">ZIP code</label>
              <input id="modal-zip" name="zip" type="text" inputmode="numeric" maxlength="5" placeholder="e.g. 30309" required>
            </div>
            <div class="field-group">
              <label for="modal-service">Service needed</label>
              <select id="modal-service" name="service" required>
                <option value="cleaning">Gutter Cleaning</option>
                <option value="repair">Gutter Repair</option>
                <option value="installation">Gutter Installation</option>
                <option value="guards">Gutter Guards</option>
              </select>
            </div>
            <div class="field-group">
              <label for="modal-message">Project details</label>
              <textarea id="modal-message" name="message" rows="5" placeholder="Briefly describe the property, timeline, or gutter issue." required></textarea>
            </div>
          </div>
          <button class="button button-primary" type="submit">Send Request</button>
          <p class="form-feedback" data-modal-feedback aria-live="polite"></p>
        </form>
      </div>
    </div>
  `;

  document.body.insertAdjacentHTML("beforeend", modalMarkup);

  const modal = document.querySelector("[data-contact-modal]");
  const closeButton = modal?.querySelector("[data-contact-modal-close]");
  const form = modal?.querySelector("[data-modal-form]");
  const feedback = modal?.querySelector("[data-modal-feedback]");
  const firstField = modal?.querySelector("#modal-name");
  let lastFocusedElement = null;
  let closeTimer = null;

  if (!modal || !closeButton || !form || !feedback || !firstField) {
    return;
  }

  const openModal = (trigger) => {
    if (closeTimer) {
      window.clearTimeout(closeTimer);
      closeTimer = null;
    }

    lastFocusedElement = trigger;
    modal.classList.add("is-open");
    modal.setAttribute("aria-hidden", "false");
    document.body.classList.add("is-modal-open");
    window.setTimeout(() => firstField.focus(), 20);
  };

  const closeModal = () => {
    if (closeTimer) {
      window.clearTimeout(closeTimer);
      closeTimer = null;
    }

    modal.classList.remove("is-open");
    modal.setAttribute("aria-hidden", "true");
    document.body.classList.remove("is-modal-open");
    feedback.textContent = "";

    if (lastFocusedElement instanceof HTMLElement) {
      lastFocusedElement.focus();
    }
  };

  triggers.forEach((trigger) => {
    if (!(trigger instanceof HTMLAnchorElement)) {
      return;
    }

    trigger.setAttribute("href", "#");
    trigger.setAttribute("aria-haspopup", "dialog");

    trigger.addEventListener("click", (event) => {
      event.preventDefault();
      openModal(trigger);
    });
  });

  closeButton.addEventListener("click", closeModal);

  modal.addEventListener("click", (event) => {
    if (event.target === modal) {
      closeModal();
    }
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && modal.classList.contains("is-open")) {
      closeModal();
    }
  });

  form.addEventListener("submit", (event) => {
    event.preventDefault();

    const formData = new FormData(form);
    const zip = String(formData.get("zip") || "").trim();

    if (!/^\d{5}$/.test(zip)) {
      feedback.textContent = "Please enter a valid 5-digit ZIP code.";
      return;
    }

    feedback.textContent = "Request received. A matching follow-up can be expected shortly.";
    form.reset();

    closeTimer = window.setTimeout(() => {
      closeModal();
    }, 900);
  });
};

document.addEventListener("DOMContentLoaded", () => {
  setupIcons();
  setupDesktopDropdown();
  setupMobileMenu();
  setupMatchForms();
  setupServiceCards();
  setupReveals();
  setupContactForm();
  setupCookieControls();
  setupContactModal();
});
