const searchInput = document.querySelector("#search");
const container = document.querySelector(".container");
const mainContainer = document.querySelector(".main");
const form = document.querySelector("form");

form.addEventListener("submit", (e) => {
  e.preventDefault();
});

const API_URL = "https://api.restcountries.com/countries/v5";
const API_KEY = "rc_live_d7219523840243f7925cc5ccc078928b";

let allCountries = [];

const getCountryName = (country) => {
  if (!country) return "";
  const nameObj = country.names || country.name;
  if (typeof nameObj === "string") return nameObj;
  if (nameObj && typeof nameObj === "object") {
    return nameObj.common || nameObj.official || "";
  }
  return "";
};

const getFlagUrl = (country) => {
  if (!country) return "";
  const flagObj = country.flag || country.flags;

  if (typeof flagObj === "string") return flagObj;

  if (flagObj && typeof flagObj === "object") {
    for (let key in flagObj) {
      if (typeof flagObj[key] === "string" && flagObj[key].startsWith("http")) {
        return flagObj[key];
      }
    }
    for (let key in flagObj) {
      if (typeof flagObj[key] === "string" && flagObj[key].length > 0) {
        return flagObj[key];
      }
    }
  }
  return "";
};

const getCapital = (country) => {
  if (!country) return "";
  const caps = country.capitals || country.capital;

  if (Array.isArray(caps)) {
    const first = caps[0];
    if (typeof first === "object" && first !== null) {
      return first.name || first.common || first.title || "";
    }
    return first || "";
  }
  if (typeof caps === "object" && caps !== null) {
    return caps.name || caps.common || "";
  }
  return caps || "";
};

const getPopulation = (country) => {
  if (!country || !country.population) return "";
  let pop = country.population;
  if (typeof pop === "object") pop = pop.total || pop.value || 0;
  return Number(pop).toLocaleString("es-ES") + " habitantes";
};

const getRegion = (country) => {
  if (!country) return "";
  const reg = country.region || country.continent;
  if (typeof reg === "object" && reg !== null) {
    return reg.name || reg.common || "";
  }
  return reg || "";
};

const getSubregion = (country) => {
  if (!country) return "";
  const sub = country.subregion;
  if (typeof sub === "object" && sub !== null) {
    return sub.name || sub.common || "";
  }
  return sub || "";
};

const getTimezone = (country) => {
  if (!country) return "";
  const tz = country.timezones || country.timezone;
  if (Array.isArray(tz)) return tz[0] || "";
  if (typeof tz === "object" && tz !== null) return tz.name || "";
  return tz || "";
};

const loadAllCountries = async () => {
  try {
    let allData = [];
    let limit = 100;
    let offset = 0;
    let maxPages = 3;

    for (let i = 0; i < maxPages; i++) {
      const response = await fetch(
        `${API_URL}?limit=${limit}&offset=${offset}`,
        {
          headers: { Authorization: `Bearer ${API_KEY}` },
        },
      );

      if (!response.ok) break;

      const data = await response.json();
      const batch =
        data.data?.objects || data.data || (Array.isArray(data) ? data : []);

      if (batch.length === 0) break;

      allData = allData.concat(batch);
      if (batch.length < limit) break;

      offset += limit;
    }

    allCountries = allData;
    console.log("Países cargados en memoria local:", allCountries.length);
  } catch (error) {
    console.log("Ocurrió un error al cargar la lista:", error);
  }
};

loadAllCountries();

const searchCountries = (searchTerm) => {
  if (!searchTerm) {
    container.innerHTML = "";
    return;
  }

  const countries = allCountries.filter((country) => {
    const name = getCountryName(country).toLowerCase();
    return name.startsWith(searchTerm);
  });

  if (countries.length > 20) {
    container.innerHTML = `<p class="message">Demasiados países, especifica mejor tu búsqueda</p>`;
  } else if (countries.length === 0) {
    container.innerHTML = `<p class="message">El país no existe</p>`;
  } else if (countries.length === 1) {
    const country = countries[0];
    const name = getCountryName(country);
    const flagUrl = getFlagUrl(country);
    const capital = getCapital(country);
    const population = getPopulation(country);
    const region = getRegion(country);
    const subregion = getSubregion(country);
    const timezone = getTimezone(country);

    container.innerHTML = `
      <div class="country-detail-card">
        <div class="flag-container">
          <img src="${flagUrl}" alt="Bandera de ${name}">
        </div>
        <div class="info-container">
          <h2>${name}</h2>
          ${capital ? `<p>Capital: ${capital}</p>` : ""}
          ${population ? `<p>Población: ${population}</p>` : ""}
          ${region ? `<p>Región: ${region}</p>` : ""}
          ${subregion ? `<p>Subregión: ${subregion}</p>` : ""}
          ${timezone ? `<p>Zona horaria: ${timezone}</p>` : ""}
        </div>
      </div>
    `;
  } else {
    const htmlCards = countries
      .map((country) => {
        const name = getCountryName(country);
        const flagUrl = getFlagUrl(country);

        return `
        <div class="country-card">
          <img src="${flagUrl}" alt="Bandera de ${name}">
          <h2>${name}</h2>
        </div>
      `;
      })
      .join("");

    container.innerHTML = htmlCards;
  }
};

let searchTimeout;

searchInput.addEventListener("input", (e) => {
  const searchTerm = e.target.value.toLowerCase().trim();

  if (searchTerm === "") {
    mainContainer.classList.remove("search-active");
    container.innerHTML = "";
    return;
  }

  mainContainer.classList.add("search-active");

  clearTimeout(searchTimeout);

  searchTimeout = setTimeout(() => {
    searchCountries(searchTerm);
  }, 300);
});
