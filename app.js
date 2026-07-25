const searchForm = document.querySelector("#search-form");
const serviceSearch = document.querySelector("#service-search");
const popularSearches = document.querySelectorAll("[data-search]");

if (serviceSearch) {
  popularSearches.forEach((button) => {
    button.addEventListener("click", () => {
      serviceSearch.value = button.dataset.search;
      serviceSearch.scrollIntoView({ behavior: "smooth", block: "center" });
      serviceSearch.focus();
    });
  });
}

if (searchForm) {
  searchForm.addEventListener("submit", (event) => {
    event.preventDefault();
    const service = serviceSearch.value.trim();
    const location = document.querySelector("#location-search").value.trim();

    if (!service) {
      serviceSearch.focus();
      return;
    }

    window.location.href = `results.html?service=${encodeURIComponent(service)}&location=${encodeURIComponent(location)}`;
  });
}

document.querySelectorAll("[data-contact]").forEach((button) => {
  button.addEventListener("click", () => {
    alert(`Próximamente podrás contactar a ${button.dataset.contact} por WhatsApp.`);
  });
});

const locationButton = document.querySelector("[data-location]");

if (locationButton) {
  locationButton.addEventListener("click", () => {
    alert("Próximamente podrás elegir tu barrio o usar tu ubicación actual.");
  });
}

const seeMoreButton = document.querySelector("[data-see-more]");

if (seeMoreButton) {
  seeMoreButton.addEventListener("click", () => {
    alert("Próximamente mostraremos todos los negocios de tu zona.");
  });
}

const resultsSearchForm = document.querySelector("#results-search-form");

if (resultsSearchForm) {
  const params = new URLSearchParams(window.location.search);
  const resultsService = document.querySelector("#results-service-search");
  const resultsLocation = document.querySelector("#results-location-search");
  const resultsSummary = document.querySelector("#results-summary");
  const service = params.get("service") || "servicios";
  const location = params.get("location");

  resultsService.value = service;
  resultsLocation.value = location || "";

  const resultCards = [...document.querySelectorAll("[data-result-card]")];
  const resultCount = document.querySelector("#results-count");
  const emptyResults = document.querySelector("#empty-results");
  const filterButtons = document.querySelectorAll("[data-filter]");
  const provinceFilter = document.querySelector("#province-filter");
  const localityFilter = document.querySelector("#locality-filter");
  const categoryFilter = document.querySelector("#category-filter");
  const distanceFilter = document.querySelector("#distance-filter");
  const availabilityFilter = document.querySelector("#availability-filter");
  const clearFiltersButton = document.querySelector("#clear-filters");
  let activeFilter = "all";

  const normalizeText = (value) => value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim();

  if (location) {
    const matchingLocation = [...localityFilter.options].find((option) => normalizeText(option.value) === normalizeText(location));
    if (matchingLocation) localityFilter.value = matchingLocation.value;
  }

  const updateResults = () => {
    const searchTerm = normalizeText(resultsService.value);
    const ignoredSearchWords = ["y", "e", "de", "del", "la", "el", "los", "las", "para", "con", "en"];
    const searchTokens = searchTerm
      .split(/[^a-z0-9]+/)
      .filter((token) => token.length > 2 && !ignoredSearchWords.includes(token))
      .flatMap((token) => {
        const singularToken = token.replace(/(es|s)$/, "");
        return singularToken !== token ? [token, singularToken] : [token];
      });
    const selectedProvince = normalizeText(provinceFilter.value);
    const selectedLocality = normalizeText(localityFilter.value);
    const selectedCategory = normalizeText(categoryFilter.value);
    const selectedDistance = Number(distanceFilter.value);
    const selectedAvailability = availabilityFilter.value;
    let visibleCount = 0;

    resultCards.forEach((card) => {
      const keywords = card.dataset.keywords;
      const matchesSearch = !searchTerm
        || keywords.includes(searchTerm)
        || searchTerm.includes("servicio")
        || searchTokens.some((token) => keywords.includes(token));
      const matchesQuickFilter = activeFilter === "all"
        || (activeFilter === "open" && card.dataset.open === "true")
        || (activeFilter === "rating" && Number(card.dataset.rating) >= 4.8);
      const matchesProvince = !selectedProvince || normalizeText(card.dataset.province) === selectedProvince;
      const matchesLocality = !selectedLocality || normalizeText(card.dataset.locality) === selectedLocality;
      const matchesCategory = !selectedCategory || normalizeText(card.dataset.category) === selectedCategory;
      const matchesDistance = !selectedDistance || Number(card.dataset.distance) <= selectedDistance;
      const matchesAvailability = !selectedAvailability || card.dataset.open === "true";
      const shouldShow = matchesSearch && matchesQuickFilter && matchesProvince && matchesLocality
        && matchesCategory && matchesDistance && matchesAvailability;

      card.hidden = !shouldShow;
      if (shouldShow) visibleCount += 1;
    });

    resultCount.textContent = `${visibleCount} ${visibleCount === 1 ? "resultado" : "resultados"}`;
    emptyResults.hidden = visibleCount !== 0;
    const selectedZone = localityFilter.value || resultsLocation.value.trim();
    resultsSummary.textContent = selectedZone
      ? `${visibleCount} opciones para “${resultsService.value}” en ${selectedZone}.`
      : `${visibleCount} opciones para “${resultsService.value}” cerca tuyo.`;
  };

  filterButtons.forEach((button) => {
    button.addEventListener("click", () => {
      activeFilter = button.dataset.filter;
      filterButtons.forEach((filter) => filter.classList.toggle("is-active", filter === button));
      updateResults();
    });
  });

  [provinceFilter, localityFilter, categoryFilter, distanceFilter, availabilityFilter].forEach((filter) => {
    filter.addEventListener("change", updateResults);
  });

  clearFiltersButton.addEventListener("click", () => {
    provinceFilter.value = "";
    localityFilter.value = "";
    categoryFilter.value = "";
    distanceFilter.value = "";
    availabilityFilter.value = "";
    resultsLocation.value = "";
    activeFilter = "all";
    filterButtons.forEach((filter) => filter.classList.toggle("is-active", filter.dataset.filter === "all"));
    updateResults();
  });

  updateResults();

  resultsSearchForm.addEventListener("submit", (event) => {
    event.preventDefault();
    const nextService = resultsService.value.trim();
    const nextLocation = resultsLocation.value.trim();

    if (!nextService) {
      resultsService.focus();
      return;
    }

    window.location.href = `results.html?service=${encodeURIComponent(nextService)}&location=${encodeURIComponent(nextLocation)}`;
  });
}

document.querySelectorAll("[data-profile]").forEach((button) => {
  const openProfile = () => {
    window.location.href = `business.html?business=${encodeURIComponent(button.dataset.profile)}`;
  };

  button.addEventListener("click", openProfile);
  button.addEventListener("keydown", (event) => {
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      openProfile();
    }
  });
});

const profileName = document.querySelector("#profile-name");

if (profileName) {
  const businesses = {
    "el-rapido": {
      name: "El Rápido Servicios",
      category: "Plomería",
      status: "Abierto ahora",
      description: "Reparaciones de plomería, gas y urgencias para tu hogar.",
      location: "Villa del Parque",
      distance: "A 6 cuadras",
      rating: "4.9",
      reviews: "38 opiniones",
      cover: "profile-cover-plumber",
      icon: "◎",
      label: "Servicio de confianza",
      about: "Con años de experiencia en el barrio, El Rápido Servicios resuelve arreglos de plomería y gas con atención clara, responsable y cercana.",
      services: ["Urgencias", "Pérdidas de agua", "Destapaciones", "Instalación de grifería", "Reparaciones de gas"],
      hours: [["Lunes a viernes", "9 a 18 h"], ["Sábados", "9 a 13 h"], ["Domingos", "Solo urgencias"]],
      coverage: "Villa del Parque, Agronomía, Villa Devoto y barrios cercanos.",
      reviewList: [["Mariana R.", "★ 5.0", "Vino en el horario acordado y explicó todo con mucha claridad."], ["Lucas M.", "★ 4.8", "Muy prolijo y rápido. Lo volvería a llamar sin dudas."]],
    },
    "juan-electricista": {
      name: "Juan, Electricista",
      category: "Electricidad",
      status: "Abierto ahora",
      description: "Instalaciones, arreglos y atención en el día para vecinos.",
      location: "Agronomía",
      distance: "A 10 cuadras",
      rating: "5.0",
      reviews: "27 opiniones",
      cover: "profile-cover-electrician",
      icon: "ϟ",
      label: "Atención en el día",
      about: "Juan trabaja de forma independiente y acompaña a vecinos de la zona con soluciones eléctricas seguras y explicadas en palabras simples.",
      services: ["Instalaciones", "Tableros eléctricos", "Cortocircuitos", "Iluminación", "Urgencias"],
      hours: [["Lunes a viernes", "8 a 19 h"], ["Sábados", "9 a 14 h"], ["Domingos", "Cerrado"]],
      coverage: "Agronomía, Villa del Parque, Paternal y Villa Devoto.",
      reviewList: [["Sofía G.", "★ 5.0", "Llegó rápido y dejó todo funcionando perfecto."], ["Ricardo A.", "★ 5.0", "Muy recomendable, prolijo y de confianza."]],
    },
    "la-esquina-pizza": {
      name: "La Esquina Pizza",
      category: "Pizzería",
      status: "Abierto ahora",
      description: "Pizzas al molde, empanadas y platos para compartir.",
      location: "Villa del Parque",
      distance: "A 8 cuadras",
      rating: "4.8",
      reviews: "112 opiniones",
      cover: "profile-cover-pizza",
      icon: "◒",
      label: "Hecho en el barrio",
      about: "Una pizzería de barrio para compartir, con masa al molde, ingredientes frescos y atención para llevar o pedir desde casa.",
      services: ["Pizzas al molde", "Empanadas", "Fainá", "Delivery", "Pedidos para reuniones"],
      hours: [["Martes a jueves", "19 a 23:30 h"], ["Viernes y sábados", "19 a 00 h"], ["Domingos", "19 a 23 h"]],
      coverage: "Villa del Parque, Villa Devoto y zonas de delivery cercanas.",
      reviewList: [["Paula C.", "★ 5.0", "La fugazzeta es increíble y siempre llega calentita."], ["Nicolás F.", "★ 4.6", "Muy buena pizza de barrio, ideal para pedir en familia."]],
    },
    "estudio-alma": {
      name: "Estudio Alma",
      category: "Peluquería",
      status: "Abre mañana",
      description: "Cortes, color y peinados con atención personalizada.",
      location: "Villa Devoto",
      distance: "A 12 cuadras",
      rating: "4.7",
      reviews: "46 opiniones",
      cover: "profile-cover-beauty",
      icon: "✦",
      label: "Tu momento de bienestar",
      about: "Un espacio de atención personalizada para renovar tu look, con tiempo para escucharte y propuestas pensadas para vos.",
      services: ["Corte", "Color", "Peinados", "Tratamientos", "Asesoramiento"],
      hours: [["Martes a viernes", "10 a 19 h"], ["Sábados", "9 a 17 h"], ["Domingos y lunes", "Cerrado"]],
      coverage: "Villa Devoto y barrios cercanos, con atención en el estudio.",
      reviewList: [["Julieta P.", "★ 5.0", "Me entendieron perfecto lo que quería y me sentí muy cómoda."], ["Carla V.", "★ 4.5", "Hermoso espacio y atención súper cálida."]],
    },
  };

  const selectedBusiness = businesses[new URLSearchParams(window.location.search).get("business")] || businesses["el-rapido"];
  const profileCover = document.querySelector("#profile-cover");

  document.title = `${selectedBusiness.name} | Bien de Barrio`;
  profileName.textContent = selectedBusiness.name;
  document.querySelector("#profile-category").textContent = selectedBusiness.category;
  const profileStatus = document.querySelector("#profile-status");
  profileStatus.textContent = selectedBusiness.status;
  profileStatus.className = selectedBusiness.status === "Abierto ahora" ? "open-status" : "closed-status";
  document.querySelector("#profile-description").textContent = selectedBusiness.description;
  document.querySelector("#profile-location").textContent = `⌖ ${selectedBusiness.location}`;
  document.querySelector("#profile-distance").textContent = `• ${selectedBusiness.distance}`;
  document.querySelector("#profile-rating").innerHTML = `★ ${selectedBusiness.rating} <small>(${selectedBusiness.reviews})</small>`;
  document.querySelector("#profile-cover-icon").textContent = selectedBusiness.icon;
  document.querySelector("#profile-cover-label").textContent = selectedBusiness.label;
  profileCover.className = `profile-cover ${selectedBusiness.cover}`;

  document.querySelector("#about-business-name").textContent = selectedBusiness.name;
  document.querySelector("#profile-about").textContent = selectedBusiness.about;
  document.querySelector("#profile-coverage").textContent = selectedBusiness.coverage;
  document.querySelector("#reviews-score").textContent = `★ ${selectedBusiness.rating}`;
  document.querySelector("#today-status").textContent = selectedBusiness.status === "Abierto ahora" ? "Abierto hoy" : "Cerrado por hoy";

  const serviceTags = document.querySelector("#profile-services");
  selectedBusiness.services.forEach((service) => {
    const tag = document.createElement("span");
    tag.textContent = service;
    serviceTags.append(tag);
  });

  const hoursList = document.querySelector("#profile-hours");
  selectedBusiness.hours.forEach(([day, hours]) => {
    const item = document.createElement("li");
    const dayLabel = document.createElement("strong");
    const hoursLabel = document.createElement("span");
    dayLabel.textContent = day;
    hoursLabel.textContent = hours;
    item.append(dayLabel, hoursLabel);
    hoursList.append(item);
  });

  const reviewList = document.querySelector("#profile-reviews");
  selectedBusiness.reviewList.forEach(([author, score, text]) => {
    const review = document.createElement("article");
    const topLine = document.createElement("div");
    const authorName = document.createElement("strong");
    const scoreLabel = document.createElement("span");
    const reviewText = document.createElement("p");
    review.className = "review-card";
    topLine.className = "review-card-top";
    authorName.textContent = author;
    scoreLabel.textContent = score;
    reviewText.textContent = text;
    topLine.append(authorName, scoreLabel);
    review.append(topLine, reviewText);
    reviewList.append(review);
  });

  document.querySelector("[data-profile-contact]").addEventListener("click", () => {
    alert(`Próximamente podrás escribirle a ${selectedBusiness.name} por WhatsApp.`);
  });

  document.querySelector("[data-profile-phone]").addEventListener("click", () => {
    alert(`Próximamente podrás ver el teléfono de ${selectedBusiness.name}.`);
  });

  document.querySelector("[data-write-review]").addEventListener("click", () => {
    alert(`Próximamente podrás dejar una opinión sobre ${selectedBusiness.name}.`);
  });
}

const loginForm = document.querySelector("#login-form");

if (loginForm) {
  const registerForm = document.querySelector("#register-form");
  const authTabs = document.querySelectorAll("[data-auth-tab]");
  const authPanels = document.querySelectorAll("[data-auth-panel]");
  const authFeedback = document.querySelector("#auth-feedback");
  const requestedNext = new URLSearchParams(window.location.search).get("next");
  const safeNext = requestedNext === "publish" ? "publish.html" : "index.html#inicio";

  const showAuthPanel = (panelName) => {
    authPanels.forEach((panel) => {
      const isSelected = panel.dataset.authPanel === panelName;
      panel.hidden = !isSelected;
    });

    authTabs.forEach((tab) => {
      const isSelected = tab.dataset.authTab === panelName;
      tab.classList.toggle("is-active", isSelected);
      tab.setAttribute("aria-selected", String(isSelected));
    });

    authFeedback.textContent = "";
  };

  authTabs.forEach((tab) => tab.addEventListener("click", () => showAuthPanel(tab.dataset.authTab)));
  document.querySelectorAll("[data-switch-auth]").forEach((button) => {
    button.addEventListener("click", () => showAuthPanel(button.dataset.switchAuth));
  });

  loginForm.addEventListener("submit", (event) => {
    event.preventDefault();
    const formData = new FormData(loginForm);
    const savedUser = JSON.parse(localStorage.getItem("bb_user") || "null");
    const email = formData.get("email");
    const password = formData.get("password");

    if (!savedUser || savedUser.email !== email || savedUser.password !== password) {
      authFeedback.textContent = "No encontramos una cuenta con esos datos. Podés crear una nueva.";
      return;
    }

    localStorage.setItem("bb_session", JSON.stringify(savedUser));
    authFeedback.textContent = `¡Hola, ${savedUser.name}! Ya ingresaste a tu cuenta.`;
    setTimeout(() => { window.location.href = safeNext; }, 700);
  });

  registerForm.addEventListener("submit", (event) => {
    event.preventDefault();
    const formData = new FormData(registerForm);
    const newUser = {
      name: formData.get("name").trim(),
      email: formData.get("email").trim(),
      password: formData.get("password"),
      province: formData.get("province"),
      locality: formData.get("locality").trim(),
    };

    localStorage.setItem("bb_user", JSON.stringify(newUser));
    localStorage.setItem("bb_session", JSON.stringify(newUser));
    authFeedback.textContent = `¡Listo, ${newUser.name}! Tu cuenta fue creada.`;
    setTimeout(() => { window.location.href = safeNext; }, 700);
  });
}

const publishForm = document.querySelector("#publish-form");

if (publishForm) {
  const publishSteps = document.querySelectorAll("[data-publish-step]");
  const progressItems = document.querySelectorAll("[data-progress]");
  const accountBanner = document.querySelector("#account-banner");
  const publishSuccess = document.querySelector("#publish-success");
  const photoInput = publishForm.querySelector('input[name="photos"]');
  const photoCount = document.querySelector("#photo-count");
  const currentUser = JSON.parse(localStorage.getItem("bb_session") || "null");
  const savedDraft = JSON.parse(localStorage.getItem("bb_business_draft") || "null");
  let currentStep = 1;

  if (currentUser) {
    accountBanner.classList.add("is-signed-in");
    accountBanner.querySelector("p").textContent = `Estás publicando como ${currentUser.name}.`;
    const accountLink = accountBanner.querySelector("a");
    accountLink.textContent = "Cambiar cuenta";
    accountLink.href = "auth.html";
    accountLink.addEventListener("click", () => localStorage.removeItem("bb_session"));
  }

  if (savedDraft) {
    Object.entries(savedDraft).forEach(([key, value]) => {
      const field = publishForm.elements.namedItem(key);
      if (field && typeof value === "string") field.value = value;
    });
  }

  const showPublishStep = (stepNumber) => {
    currentStep = stepNumber;
    publishSteps.forEach((step) => {
      const isCurrent = Number(step.dataset.publishStep) === stepNumber;
      step.hidden = !isCurrent;
      step.classList.toggle("is-active", isCurrent);
    });
    progressItems.forEach((item) => item.classList.toggle("is-current", Number(item.dataset.progress) === stepNumber));
    document.querySelector("#publish-title").scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const validatePublishStep = (stepNumber) => {
    const fields = document.querySelector(`[data-publish-step="${stepNumber}"]`).querySelectorAll("input, select, textarea");
    for (const field of fields) {
      if (!field.checkValidity()) {
        field.reportValidity();
        return false;
      }
    }
    return true;
  };

  const saveDraft = () => {
    const draft = {};
    new FormData(publishForm).forEach((value, key) => {
      if (key !== "photos" && typeof value === "string") draft[key] = value;
    });
    localStorage.setItem("bb_business_draft", JSON.stringify(draft));
  };

  publishForm.querySelectorAll("[data-next-step]").forEach((button) => {
    button.addEventListener("click", () => {
      if (!validatePublishStep(currentStep)) return;
      saveDraft();
      showPublishStep(currentStep + 1);
    });
  });

  publishForm.querySelectorAll("[data-back-step]").forEach((button) => {
    button.addEventListener("click", () => showPublishStep(currentStep - 1));
  });

  photoInput.addEventListener("change", () => {
    const count = photoInput.files.length;
    photoCount.textContent = count
      ? `${count} ${count === 1 ? "foto seleccionada" : "fotos seleccionadas"}. Podrás sumar más después.`
      : "Podés agregar fotos después desde tu perfil.";
  });

  publishForm.addEventListener("submit", (event) => {
    event.preventDefault();
    if (!validatePublishStep(3)) return;
    saveDraft();

    if (!currentUser) {
      window.location.href = "auth.html?next=publish";
      return;
    }

    const businessForReview = {
      ...JSON.parse(localStorage.getItem("bb_business_draft") || "{}"),
      status: "pending",
    };
    localStorage.setItem("bb_business_pending", JSON.stringify(businessForReview));
    localStorage.removeItem("bb_business_draft");
    publishForm.hidden = true;
    document.querySelector(".publish-progress").hidden = true;
    accountBanner.hidden = true;
    publishSuccess.hidden = false;
  });
}

const businessCatalog = {
  "el-rapido": { name: "El Rápido Servicios", category: "Plomería", location: "Villa del Parque", icon: "◎", color: "#4d8d83" },
  "juan-electricista": { name: "Juan, Electricista", category: "Electricidad", location: "Agronomía", icon: "ϟ", color: "#58749e" },
  "la-esquina-pizza": { name: "La Esquina Pizza", category: "Pizzería", location: "Villa del Parque", icon: "◒", color: "#d66e50" },
  "estudio-alma": { name: "Estudio Alma", category: "Peluquería", location: "Villa Devoto", icon: "✦", color: "#ad6e93" },
};

const activeSession = JSON.parse(localStorage.getItem("bb_session") || "null");

if (activeSession) {
  document.querySelectorAll(".header-login").forEach((link) => {
    link.href = "account.html";
    link.textContent = "Mi cuenta";
  });
}

const savedFavorites = () => JSON.parse(localStorage.getItem("bb_favorites") || "[]");

const updateFavoriteButtons = () => {
  const favorites = savedFavorites();
  document.querySelectorAll("[data-favorite]").forEach((button) => {
    const isSaved = favorites.includes(button.dataset.favorite);
    button.classList.toggle("is-saved", isSaved);
    button.textContent = isSaved ? "♥" : "♡";
    button.setAttribute("aria-pressed", String(isSaved));
  });
};

document.querySelectorAll("[data-favorite]").forEach((button) => {
  button.addEventListener("click", (event) => {
    event.stopPropagation();
    if (!activeSession) {
      alert("Creá una cuenta o ingresá para guardar tus negocios favoritos.");
      return;
    }

    const favorites = savedFavorites();
    const businessId = button.dataset.favorite;
    const nextFavorites = favorites.includes(businessId)
      ? favorites.filter((favorite) => favorite !== businessId)
      : [...favorites, businessId];
    localStorage.setItem("bb_favorites", JSON.stringify(nextFavorites));
    updateFavoriteButtons();
  });
  button.addEventListener("keydown", (event) => event.stopPropagation());
});

updateFavoriteButtons();

const accountDashboard = document.querySelector("#account-dashboard");

if (accountDashboard) {
  const accountGuest = document.querySelector("#account-guest");

  if (!activeSession) {
    accountGuest.hidden = false;
  } else {
    accountDashboard.hidden = false;
    const accountName = activeSession.name || "Vecino";
    const accountTitle = document.querySelector("#account-title");
    const accountLocationText = document.querySelector("#account-location-text");
    const accountAvatar = document.querySelector("#account-avatar");
    const locationForm = document.querySelector("#account-location-form");
    const locationFeedback = document.querySelector("#location-feedback");
    const favoritesList = document.querySelector("#favorites-list");
    const favoritesEmpty = document.querySelector("#favorites-empty");
    const merchantInvite = document.querySelector("#merchant-invite");
    const pendingBusiness = JSON.parse(localStorage.getItem("bb_business_pending") || "null");

    accountTitle.textContent = `Hola, ${accountName.split(" ")[0]}`;
    accountAvatar.textContent = accountName.charAt(0).toUpperCase();
    accountLocationText.textContent = `${activeSession.locality || "Tu zona"}, ${activeSession.province || "Argentina"}`;
    locationForm.elements.province.value = activeSession.province || "Buenos Aires";
    locationForm.elements.locality.value = activeSession.locality || "";

    const renderFavorites = () => {
      const favorites = savedFavorites().filter((id) => businessCatalog[id]);
      favoritesList.replaceChildren();
      favoritesEmpty.hidden = favorites.length !== 0;

      favorites.forEach((id) => {
        const business = businessCatalog[id];
        const row = document.createElement("article");
        const icon = document.createElement("span");
        const text = document.createElement("div");
        const name = document.createElement("strong");
        const details = document.createElement("span");
        const link = document.createElement("a");
        row.className = "favorite-row";
        icon.className = "favorite-row-icon";
        icon.style.background = business.color;
        icon.textContent = business.icon;
        name.textContent = business.name;
        details.textContent = `${business.category} · ${business.location}`;
        link.href = `business.html?business=${id}`;
        link.textContent = "Ver perfil";
        text.append(name, details);
        row.append(icon, text, link);
        favoritesList.append(row);
      });
    };

    renderFavorites();

    locationForm.addEventListener("submit", (event) => {
      event.preventDefault();
      activeSession.province = locationForm.elements.province.value;
      activeSession.locality = locationForm.elements.locality.value.trim();
      localStorage.setItem("bb_session", JSON.stringify(activeSession));
      localStorage.setItem("bb_user", JSON.stringify(activeSession));
      accountLocationText.textContent = `${activeSession.locality}, ${activeSession.province}`;
      locationFeedback.textContent = "Tu zona preferida fue actualizada.";
    });

    if (pendingBusiness) {
      merchantInvite.querySelector("h2").textContent = "Ya tenés un negocio cargado";
      merchantInvite.querySelector("p").textContent = "Revisá el estado de tu publicación y mantené sus datos actualizados.";
      merchantInvite.querySelector("a").href = "merchant.html";
      merchantInvite.querySelector("a").textContent = "Ir a mi negocio";
    }
  }
}

const merchantDashboard = document.querySelector("#merchant-dashboard");

if (merchantDashboard) {
  const merchantGuest = document.querySelector("#merchant-guest");
  const pendingBusiness = JSON.parse(localStorage.getItem("bb_business_pending") || "null");

  if (!activeSession || !pendingBusiness) {
    merchantGuest.hidden = false;
    if (activeSession && !pendingBusiness) {
      merchantGuest.querySelector("h1").textContent = "Todavía no publicaste un negocio.";
      merchantGuest.querySelector("p:not(.eyebrow)").textContent = "Cuando completes el formulario de publicación, vas a poder administrarlo desde acá.";
      merchantGuest.querySelector("a").href = "publish.html";
      merchantGuest.querySelector("a").textContent = "Publicar mi negocio";
    }
  } else {
    merchantDashboard.hidden = false;
    const businessTitle = document.querySelector("#merchant-dashboard-title");
    const businessLocation = document.querySelector("#merchant-dashboard-location");
    const businessForm = document.querySelector("#merchant-business-form");
    const merchantFeedback = document.querySelector("#merchant-feedback");
    const merchantPhotos = document.querySelector("#merchant-photos");
    const merchantPhotoFeedback = document.querySelector("#merchant-photo-feedback");

    businessTitle.textContent = pendingBusiness.businessName || "Tu negocio";
    businessLocation.textContent = pendingBusiness.coverage || `${pendingBusiness.locality || "Tu zona"}, ${pendingBusiness.province || "Argentina"}`;
    const businessReviewStatus = document.querySelector("#business-review-status");
    const isApproved = pendingBusiness.status === "approved";
    businessReviewStatus.textContent = isApproved ? "✓ Perfil verificado" : "En revisión";
    businessReviewStatus.classList.toggle("is-approved", isApproved);
    businessForm.elements.businessName.value = pendingBusiness.businessName || "";
    businessForm.elements.category.value = pendingBusiness.category || "";
    businessForm.elements.description.value = pendingBusiness.description || "";
    businessForm.elements.coverage.value = pendingBusiness.coverage || "";
    businessForm.elements.hours.value = pendingBusiness.hours || "";

    businessForm.addEventListener("submit", (event) => {
      event.preventDefault();
      const formData = new FormData(businessForm);
      ["businessName", "category", "description", "coverage", "hours"].forEach((key) => {
        pendingBusiness[key] = formData.get(key).trim();
      });
      localStorage.setItem("bb_business_pending", JSON.stringify(pendingBusiness));
      businessTitle.textContent = pendingBusiness.businessName;
      businessLocation.textContent = pendingBusiness.coverage;
      merchantFeedback.textContent = "Cambios guardados en tu borrador de publicación.";
    });

    merchantPhotos.addEventListener("change", () => {
      const count = merchantPhotos.files.length;
      merchantPhotoFeedback.textContent = count
        ? `${count} ${count === 1 ? "foto seleccionada" : "fotos seleccionadas"}. Se cargarán al publicar tu perfil.`
        : "Todavía no cargaste fotos.";
    });
  }
}

const directorySearch = document.querySelector("#directory-search");

if (directorySearch) {
  const directoryItems = document.querySelectorAll("[data-directory-search]");
  const directoryGroups = document.querySelectorAll("[data-directory-group]");
  const directoryEmpty = document.querySelector("#directory-empty");
  const normalizeDirectoryText = (value) => value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim();

  const filterDirectory = () => {
    const query = normalizeDirectoryText(directorySearch.value);
    let visibleItems = 0;

    directoryItems.forEach((item) => {
      const shouldShow = !query || normalizeDirectoryText(item.dataset.directorySearch).includes(query);
      item.hidden = !shouldShow;
      if (shouldShow) visibleItems += 1;
    });

    directoryGroups.forEach((group) => {
      group.hidden = !group.querySelector("[data-directory-search]:not([hidden])");
    });

    directoryEmpty.hidden = visibleItems !== 0;
  };

  directorySearch.addEventListener("input", filterDirectory);

  directoryItems.forEach((item) => {
    item.addEventListener("click", () => {
      window.location.href = `results.html?service=${encodeURIComponent(item.dataset.directorySearch)}`;
    });
  });
}
