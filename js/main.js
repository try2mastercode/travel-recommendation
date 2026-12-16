const DATA_URL = "travel_recommendation_api.json";

// Turns what the visitor typed into a heading and a list of places.
function findPlaces(data, query) {
  const term = query.trim().toLowerCase();

  if (term === "beach" || term === "beaches") {
    return { title: "Beaches", places: data.beaches };
  }
  if (term === "temple" || term === "temples") {
    return { title: "Temples", places: data.temples };
  }

  const allCities = data.countries.flatMap((country) => country.cities);
  if (term === "country" || term === "countries") {
    return { title: "Places by country", places: allCities };
  }

  // Accepts "canada", "toronto" or "Toronto, Canada".
  const first = term.split(",")[0].trim();
  const country = data.countries.find((item) => item.name.toLowerCase() === first);
  if (country) {
    return { title: country.name, places: country.cities };
  }
  const matches = [...allCities, ...data.beaches, ...data.temples].filter(
    (place) => place.name.split(",")[0].toLowerCase() === first
  );
  return { title: matches.length ? matches[0].name : "", places: matches };
}

function localTime(timeZone) {
  return new Intl.DateTimeFormat("en-US", {
    timeZone,
    hour: "numeric",
    minute: "2-digit",
    second: "2-digit",
  }).format(new Date());
}

function createElement(tag, className, text) {
  const element = document.createElement(tag);
  if (className) element.className = className;
  if (text) element.textContent = text;
  return element;
}

function createCard(place) {
  const card = createElement("article", "place");

  const image = createElement("img");
  image.src = place.image;
  image.alt = place.name;

  const body = createElement("div", "place-body");
  const clock = createElement("div", "clock", "Local time");
  const time = createElement("time", "", localTime(place.timeZone));
  time.dataset.zone = place.timeZone;
  clock.append(time);

  const credit = createElement("p", "credit");
  const link = createElement("a", "", `Photo: ${place.credit}`);
  link.href = place.source;
  credit.append(link);

  body.append(
    createElement("h3", "", place.name),
    createElement("p", "", place.description),
    clock,
    credit
  );
  card.append(image, body);
  return card;
}

function setUpSearch() {
  const form = document.getElementById("search-form");
  const input = document.getElementById("search-input");
  const section = document.getElementById("results");
  const title = document.getElementById("results-title");
  const grid = document.getElementById("results-grid");
  let data;

  async function search(query) {
    if (!query.trim()) return clear();
    section.hidden = false;
    grid.replaceChildren();

    try {
      if (!data) {
        const response = await fetch(DATA_URL);
        if (!response.ok) throw new Error(`HTTP ${response.status}`);
        data = await response.json();
      }
    } catch (error) {
      console.error(error);
      title.textContent = "Recommendations could not load. Check your connection and search again.";
      return;
    }

    const result = findPlaces(data, query);
    title.textContent = result.places.length
      ? result.title
      : `No places match “${query.trim()}”. Try beach, temple, Japan or Toronto.`;
    grid.append(...result.places.map(createCard));
    section.scrollIntoView();
  }

  function clear() {
    input.value = "";
    title.textContent = "";
    grid.replaceChildren();
    section.hidden = true;
    window.scrollTo({ top: 0 });
  }

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    search(input.value);
  });
  document.getElementById("clear-button").addEventListener("click", clear);

  setInterval(() => {
    for (const time of grid.querySelectorAll("time")) {
      time.textContent = localTime(time.dataset.zone);
    }
  }, 1000);

  // Lets a link such as index.html?q=beach open with results showing.
  const shared = new URLSearchParams(location.search).get("q");
  if (shared) {
    input.value = shared;
    search(shared);
  }
}

function setUpContactForm() {
  const form = document.getElementById("contact-form");
  const status = document.getElementById("form-status");
  form.addEventListener("submit", (event) => {
    event.preventDefault();
    const name = new FormData(form).get("name").trim();
    status.textContent = `Thanks, ${name}. This is a course demo, so your message was not sent anywhere.`;
    form.reset();
  });
}

if (document.getElementById("search-form")) setUpSearch();
if (document.getElementById("contact-form")) setUpContactForm();
