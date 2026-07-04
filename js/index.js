const API_KEY = "bvzIQWA6FmQjcAloa3ydwLqrjMRbA9of9tjthzzA";
const BASE_URL = `https://api.nasa.gov/planetary/apod?api_key=${API_KEY}`;

let nameOfToDayImage = document.getElementById("apod-date");
let todayImageHolder = document.querySelector("#apod-image");
let loaderAnimation = document.querySelector("#apod-loading");
let fullResolutionBtn = document.querySelector("#open-in-full-resolution");
let dateInputBtn = document.querySelector("#apod-date-input");
let launchesData = [];
let planetsData = [];
const today = new Date();
dateInputBtn.nextElementSibling.innerHTML = today.toLocaleDateString("en-US", {
  month: "long",
  day: "numeric",
  year: "numeric",
});

const year = today.getFullYear();
const month = String(today.getMonth() + 1).padStart(2, "0");
const day = String(today.getDate()).padStart(2, "0");
let todayDateNumberFormat = `${year}-${month}-${day}`;

dateInputBtn.max = todayDateNumberFormat;
dateInputBtn.value = todayDateNumberFormat;
//if he chose date update the span
dateInputBtn.addEventListener("input", (event) => {
  dateInputBtn.nextElementSibling.innerHTML = new Date(
    event.target.value,
  ).toLocaleDateString("en-US", {
    month: "long",
    day: "numeric",
    year: "numeric",
  });
});
getAllSiteAPI(todayDateNumberFormat);
async function getAllSiteAPI(dateOfTake = undefined) {
  let response = await Promise.allSettled([
    fetch(BASE_URL + (dateOfTake ? `&date=${dateOfTake}` : "")),
    fetch("https://lldev.thespacedevs.com/2.3.0/launches/upcoming/?limit=10"),
    fetch("https://solar-system-opendata-proxy.vercel.app/api/planets"),
  ]);

  for (let i = 0; i < response.length; i++) {
    response[i] = await response[i].value.json();
  }
  setLandingPage(response[0]);
  launchesData = response[1].results;
  planetsData = response[2].bodies;

  display(launchesData);
  //set the first view on earth planet
  planetDataToDisplay = planetsData.filter((planet) => {
    if (planet.englishName.toLowerCase() === "earth") {
      return planet;
    }
  })[0];
  setPlanetData(planetDataToDisplay);
}

let apodTitle = document.querySelector("#apod-title");
let apodDateDetail = document.querySelector("#apod-date-detail");
let apodExplanation = document.querySelector("#apod-explanation");
let apodCopyright = document.querySelector("#apod-copyright");
apodCopyright.classList.add("hidden");
let apodDateInfo = document.querySelector("#apod-date-info");
let apodMediaType = document.querySelector("#apod-media-type");
let todayApodBtn = document.querySelector("#today-apod-btn");
//just to request the landing page api when user ask for another nasa day's image
async function getImageBydate(dateOfTake = undefined) {
  todayImageHolder.classList.add("hidden");
  nameOfToDayImage.innerHTML = "Astronomy Picture of the Day - Loading...";
  try {
    let response = await fetch(
      BASE_URL + (dateOfTake ? `&date=${dateOfTake}` : ""),
    );
    response = await response.json();
    setLandingPage(response);
  } catch (error) {
    console.log(error);
  }

  //set date data
}

function setLandingPage(landingObject) {
  let dateHolder = new Date(`${landingObject.date}`);
  const options = { month: "long", day: "numeric", year: "numeric" };
  const formattedDate = dateHolder.toLocaleDateString("en-US", options);
  nameOfToDayImage.innerHTML =
    "Astronomy Picture of the Day - " + formattedDate;

  loaderAnimation.classList.add("hidden");
  todayImageHolder.src = landingObject.url;
  todayImageHolder.classList.remove("hidden");
  fullResolutionBtn.setAttribute("href", landingObject.hdurl);

  apodTitle.innerHTML = landingObject.title;

  apodDateDetail.innerHTML =
    `<i class="far fa-calendar mr-2"></i>` + `${formattedDate}`;
  dateInputBtn.nextElementSibling.innerHTML = formattedDate;

  apodExplanation.innerHTML = landingObject.explanation;
  landingObject.copyright
    ? (apodCopyright.innerHTML = "&copy; " + landingObject.copyright)
    : (apodCopyright.innerHTML = "");

  apodCopyright.classList.remove("hidden");
  apodDateInfo.innerHTML = formattedDate;
  apodMediaType.innerHTML = landingObject.media_type;
}
//if load new image clicked
let loadBtn = document.querySelector("#load-date-btn");
loadBtn.addEventListener("click", function () {
  let newDate = dateInputBtn.value;
  getImageBydate(newDate);
});
todayApodBtn.addEventListener("click", function () {
  getImageBydate(todayDateNumberFormat);
});

//second tap
let taps = document.querySelector("nav");
let sections = document.querySelector("#section-holder-id");

taps.addEventListener("click", function (e) {
  const link = e.target.closest("a");
  if (!link) return;
  if (link.classList.contains("bg-blue-500/10") == false) {
    for (let i = 0; i < taps.children.length; i++) {
      if (taps.children[i].classList.contains("bg-blue-500/10")) {
        taps.children[i].classList.remove("bg-blue-500/10", "text-blue-400");
        taps.children[i].classList.add("hover:bg-slate-800", "text-slate-300");
        break;
      }
    }
    link.classList.add("bg-blue-500/10", "text-blue-400");
    link.classList.remove("hover:bg-slate-800", "text-slate-300");
  }

  for (let i = 0; i < sections.children.length; i++) {
    if (sections.children[i].classList.contains("hidden") == false) {
      sections.children[i].classList.add("hidden");
      break;
    }
  }

  if (link.getAttribute("data-section") == "today-in-space") {
    document.querySelector("#today-in-space").classList.remove("hidden");
  } else if (link.getAttribute("data-section") == "launches") {
    document.querySelector("#launches").classList.remove("hidden");
  } else {
    document.querySelector("#planets").classList.remove("hidden");
  }
});

//get launches

let launchesDisplayHolder = document.querySelector("#launches-grid");
let mainLaunchTitle = document.querySelector("#top-launch-title");
let mainCompanyLaunchName = document.querySelector("#company-launch-name");
let mainCompanyLaunchType = document.querySelector("#company-launch-type");
let mainLaunchDate = document.querySelector("#main-launch-date");
let mainLaunchTime = document.querySelector("#main-launch-time");
let mainLaunchLocation = document.querySelector("#main-launch-location");
let mainLaunchCountry = document.querySelector("#main-launch-country");
let mainLaunchDescription = document.querySelector("#main-launch-description");
let mainImageLaunchHolder = document.querySelector("#main-image-launch-holder");
let launchesGrid = document.querySelector("#launches-grid");

function display(displayData) {
  setMainlaunch(launchesData[0]);

  for (let i = 1; i < displayData.length; i++) {
    let cardHolder = document.createElement("div");
    let holdX = ``;
    const date = new Date(displayData[i].window_start);

    const launchDate = date.toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
      timeZone: "UTC",
    });

    const launchTime =
      date.toLocaleTimeString("en-US", {
        hour: "2-digit",
        minute: "2-digit",
        hour12: true,
        timeZone: "UTC",
      }) + " UTC";

    holdX = `<div
              class="bg-slate-800/50 border border-slate-700 rounded-2xl overflow-hidden hover:border-blue-500/30 transition-all group cursor-pointer"
            >
              <div
                class="relative h-48 bg-slate-900/50 flex items-center justify-center"
              >
              ${
                displayData[i].image !== null
                  ? `<img src="${displayData[i].image.thumbnail_url}" 
                      class="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500" 
                      alt=""
                      onerror="this.onerror=null; this.src='./images/launch-placeholder.png';"
                    >`
                  : `<i class="fas fa-space-shuttle text-5xl text-slate-700"></i>`
              }
                
                <div class="absolute top-3 right-3">
                  <span
                    class="px-3 py-1 bg-green-500/90 text-white backdrop-blur-sm rounded-full text-xs font-semibold"
                  >
                  
                  ${displayData[i].status.abbrev}
                    
                  </span>
                </div>
              </div>
              <div class="p-5">
                <div class="mb-3">
                  <h4
                    class="font-bold text-lg mb-2 line-clamp-2 group-hover:text-blue-400 transition-colors"
                  >
                  ${displayData[i].name}
                  </h4>
                  <p class="text-sm text-slate-400 flex items-center gap-2">
                    <i class="fas fa-building text-xs"></i>
                    ${displayData[i].launch_service_provider.name}
                  </p>
                </div>
                <div class="space-y-2 mb-4">
                  <div class="flex items-center gap-2 text-sm">
                    <i class="fas fa-calendar text-slate-500 w-4"></i>
                    <span class="text-slate-300">${launchDate}</span>
                  </div>
                  <div class="flex items-center gap-2 text-sm">
                    <i class="fas fa-clock text-slate-500 w-4"></i>
                    <span class="text-slate-300">${launchTime}</span>
                  </div>
                  <div class="flex items-center gap-2 text-sm">
                    <i class="fas fa-rocket text-slate-500 w-4"></i>
                    <span class="text-slate-300">${displayData[i].rocket.configuration.name}</span>
                  </div>
                  <div class="flex items-center gap-2 text-sm">
                    <i class="fas fa-map-marker-alt text-slate-500 w-4"></i>
                    <span class="text-slate-300 line-clamp-1">${displayData[i].pad.location.name}</span>
                  </div>
                </div>
                <div
                  class="flex items-center gap-2 pt-4 border-t border-slate-700"
                >
                  <button
                    class="flex-1 px-4 py-2 bg-slate-700 rounded-lg hover:bg-slate-600 transition-colors text-sm font-semibold"
                  >
                    Details
                  </button>
                  <button
                    class="px-3 py-2 bg-slate-700 rounded-lg hover:bg-slate-600 transition-colors"
                  >
                    <i class="far fa-heart"></i>
                  </button>
                </div>
              </div>
            </div>`;
    cardHolder.innerHTML = holdX;
    launchesGrid.append(cardHolder);
  }
}
function setMainlaunch(bigLaunch) {
  mainLaunchTitle.innerHTML = bigLaunch.name;
  mainCompanyLaunchName.innerHTML = bigLaunch.launch_service_provider.name;
  mainCompanyLaunchType.innerHTML = bigLaunch.rocket.configuration.name;

  let datew = new Date(bigLaunch.window_start);
  let formattedDatew = datew.toLocaleDateString("en-US", {
    weekday: "long",
    year: "numeric",
    month: "long",
    day: "numeric",
    timeZone: "UTC",
  });

  let formattedTimew =
    datew.toLocaleTimeString("en-US", {
      hour: "numeric",
      minute: "2-digit",
      hour12: true,
      timeZone: "UTC",
    }) + " UTC";
  mainLaunchDate.innerHTML = formattedDatew;
  mainLaunchTime.innerHTML = formattedTimew;
  mainLaunchLocation.innerHTML = bigLaunch.pad.location.name;
  mainLaunchCountry.innerHTML = bigLaunch.pad.country.alpha_3_code;
  mainLaunchDescription.innerHTML = bigLaunch.mission.description;

  var mainImageLaunch = document.createElement("img");
  mainImageLaunch.setAttribute("src", bigLaunch.image.image_url);
  mainImageLaunch.classList.add("w-full", "h-full", "object-cover");
  mainImageLaunchHolder.replaceWith(mainImageLaunch);
}

//Plant Section

//
let plantTaps = document.querySelector("#planets-grid");

plantTaps.addEventListener("click", function (e) {
  if (!e.target.closest("div .planet-card")) return;
  let planetname = e.target
    .closest("div .planet-card")
    .getAttribute("data-planet-id");
  let planetDataToDisplay = planetsData.filter((planet) => {
    if (planet.englishName.toLowerCase() === planetname) {
      return planet;
    }
  })[0];

  setPlanetData(planetDataToDisplay);
});

let planetDetailImage = document.querySelector("#planet-detail-image");

let planetDetailName = document.querySelector("#planet-detail-name");
let planetDetailDescription = document.querySelector(
  "#planet-detail-description",
);
let planetDistance = document.querySelector("#planet-distance");
let planetRadius = document.querySelector("#planet-radius");
let planetMass = document.querySelector("#planet-mass");
let planetDensity = document.querySelector("#planet-density");
let planetOrbitalPeriod = document.querySelector("#planet-orbital-period");
let planetRotation = document.querySelector("#planet-rotation");
let planetMoons = document.querySelector("#planet-moons");
let planetGravity = document.querySelector("#planet-gravity");

let planetDiscoverer = document.querySelector("#planet-discoverer");
let planetDiscoveryDate = document.querySelector("#planet-discovery-date");
let planetVolume = document.querySelector("#planet-volume");

let planetFactsList = document.querySelectorAll("#planet-facts span");
let planetPerihelion = document.querySelector("#planet-perihelion");
let planetAphelion = document.querySelector("#planet-aphelion");
let planetEccentricity = document.querySelector("#planet-eccentricity");
let planetInclination = document.querySelector("#planet-inclination");
let planetAxialTilt = document.querySelector("#planet-axial-tilt");
let planetTemp = document.querySelector("#planet-temp");
let planetEscape = document.querySelector("#planet-escape");

function setPlanetData(planet) {
  planetDetailImage.src = planet.image;
  planetDetailName.innerHTML = planet.englishName;
  planetDetailDescription.innerHTML = planet.description;

  planetDistance.innerHTML =
    (planet.semimajorAxis / 1000000).toFixed(1) + "M km";
  planetRadius.innerHTML = Math.round(planet.meanRadius) + " km";
  planetMass.innerHTML = `${planet.mass.massValue.toFixed(5)} × 10^${planet.mass.massExponent} kg`;
  planetDensity.innerHTML = `${planet.density.toFixed(2)} g/cm³`;
  planetOrbitalPeriod.innerHTML = `${planet.sideralOrbit.toFixed(2)} days`;
  planetRotation.innerHTML = `${Number(planet.sideralRotation.toFixed(2))} hours`;
  planetMoons.innerHTML = planet.moons ? planet.moons.length : "0";
  planetGravity.innerHTML = `${planet.gravity.toFixed(2)} m/s²`;

  planetDiscoverer.innerHTML =
    planet.discoveredBy !== "" ? planet.discoveredBy : "Known since antiquity";
  planetDiscoveryDate.innerHTML =
    planet.discoveryDate !== "" ? planet.discoveryDate : "Ancient";
  planetVolume.innerHTML = `${planet.vol.volValue.toFixed(5)} × 10^${planet.vol.volExponent} km³`;
  planetFactsList[0].innerHTML = `Mass: ${planet.mass.massValue.toFixed(5)} × 10^${planet.mass.massExponent} kg`;

  planetFactsList[1].innerHTML = `Surface gravity: ${planet.gravity.toFixed(4)} m/s²`;

  planetFactsList[2].innerHTML = `Density: ${planet.density.toFixed(4)} g/cm³`;

  planetFactsList[3].innerHTML = `Axial tilt: ${planet.axialTilt.toFixed(4)}°`;

  planetPerihelion.innerHTML = `${(planet.perihelion / 1000000).toFixed(1)}M km`;
  planetAphelion.innerHTML = `${(planet.aphelion / 1000000).toFixed(1)}M km`;
  planetEccentricity.innerHTML = planet.eccentricity.toFixed(3);
  planetInclination.innerHTML = `${planet.inclination.toFixed(2)}°`;
  planetAxialTilt.innerHTML = `${planet.axialTilt.toFixed(2)}°`;
  planetTemp.innerHTML = `${planet.avgTemp}°C`;
  planetEscape.innerHTML = `${(planet.escape / 1000).toFixed(2)} km/s`;
}
