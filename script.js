console.log("Current URL:", window.location.href);
console.log("URL Search:", window.location.search);

document.querySelectorAll("input[type=range]").forEach((slider) => {
  const label = slider.previousElementSibling.querySelector(".value");
  if (label) label.textContent = slider.value;

  slider.addEventListener("input", () => {
    if (label) label.textContent = slider.value;
  });
});

const colorPicker = document.querySelector('input[type="color"]');
colorPicker.value = "#FFC107";
colorPicker.addEventListener("input", () => {
  colorPicker.style.background = colorPicker.value;
});

const form = document.getElementById("beerForm");
let isSaved = false;

form.addEventListener("submit", (e) => {
  e.preventDefault();
  const formData = new FormData(form);
  const data = {};
  formData.forEach((value, key) => (data[key] = value));
  const stored = JSON.parse(localStorage.getItem("beerForms") || "[]");
  stored.push(data);
  localStorage.setItem("beerForms", JSON.stringify(stored));
  isSaved = true;

  // Show success message with email option
  if (confirm("Beoordeling opgeslagen! je wil deze toch ook emailen?")) {
    emailBeerReview(data);
  }

  console.log("Saving this data:", data);

  updateDisplayCounts();
});

document.getElementById("newEntry").addEventListener("click", () => {
  const hasData = [...form.elements].some(
    (el) =>
      (el.tagName === "INPUT" &&
        el.type !== "submit" &&
        el.value.trim() !== "") ||
      (el.tagName === "SELECT" && el.value !== "")
  );

  if (!isSaved && hasData) {
    if (
      !confirm(
        "Niet opgeslagen. Weet je zeker dat je het formulier wilt wissen?"
      )
    )
      return;
  }

  form.reset();
  form.querySelectorAll(".value").forEach((el) => (el.textContent = 0));
  document.getElementById("alcohol").value = "5.0";
  document.getElementById("eindscore").value = "5.0";
  colorPicker.value = "#FFC107";
  colorPicker.style.background = "#FFC107";
  isSaved = false;

  // Update display counts when creating new entry
  updateDisplayCounts();
});

const overlay = document.getElementById("overlay");

function closeOverlay() {
  overlay.classList.add("hidden");
  overlay.innerHTML = "";
}

// Simplified scoreboard without colors and icons
document.getElementById("scoreBoard").addEventListener("click", () => {
  const stored = JSON.parse(localStorage.getItem("beerForms") || "[]");
  if (!stored.length) return alert("Het scoreboard is nog leeg");

  const sorted = stored
    .map((entry, i) => ({
      index: i,
      name: entry.naam || entry.name || `Bier ${i + 1}`,
      score: parseFloat(entry.eindscore || entry.score || 0),
    }))
    .sort((a, b) => b.score - a.score);

  overlay.innerHTML = `
    <div class="overlay-content">
      <button class="close-btn">×</button>
      <h3>Beste Beoordelingen</h3>
      <ul>
        ${sorted
          .map(
            (b, i) =>
              `<li>${i + 1}. ${b.name} — <strong>${b.score}</strong></li>`
          )
          .join("")}
      </ul>
    </div>
  `;
  overlay.classList.remove("hidden");
  overlay.querySelector(".close-btn").addEventListener("click", closeOverlay);
  window.scrollTo({ top: 0, behavior: "smooth" });
});

// Simplified saved list without colors and icons
document.getElementById("savedList").addEventListener("click", () => {
  const stored = JSON.parse(localStorage.getItem("beerForms") || "[]");
  if (!stored.length) return alert("Er zijn geen beoordelingen.");

  overlay.innerHTML = `
    <div class="overlay-content">
      <button class="close-btn">×</button>
      <h3>Opgeslagen Beoordelingen</h3>
      <ul>
        ${stored
          .map((entry, i) => {
            const name = entry.naam || entry.name || `Bier ${i + 1}`;
            return `<li>
              <span class="beer-name" data-index="${i}">${name}</span>
              <button class="delete-btn" data-index="${i}">×</button>
            </li>`;
          })
          .join("")}
      </ul>
    </div>
  `;
  overlay.classList.remove("hidden");

  // Add click handlers for loading entries
  overlay.querySelectorAll(".beer-name").forEach((span) => {
    span.addEventListener("click", () =>
      loadEntry(parseInt(span.dataset.index))
    );
  });

  // Add click handlers for delete buttons
  overlay.querySelectorAll(".delete-btn").forEach((btn) => {
    btn.addEventListener("click", (e) => {
      e.stopPropagation();
      deleteEntry(parseInt(btn.dataset.index));
    });
  });

  overlay.querySelector(".close-btn").addEventListener("click", closeOverlay);
  window.scrollTo({ top: 0, behavior: "smooth" });
});

function loadEntry(index) {
  const stored = JSON.parse(localStorage.getItem("beerForms") || "[]");
  const data = stored[index];
  if (!data) return alert("Niet gevonden.");

  for (const key in data) {
    const field = form.elements[key];
    if (field) field.value = data[key];
  }

  form.querySelectorAll(".slider-group").forEach((group) => {
    const range = group.querySelector('input[type="range"]');
    const valueDisplay = group.querySelector(".value");
    if (range && valueDisplay) valueDisplay.textContent = range.value;
  });

  colorPicker.style.background = data.kleur || "#FFC107";
  isSaved = true;
  closeOverlay();
}

function deleteEntry(index) {
  const stored = JSON.parse(localStorage.getItem("beerForms") || "[]");
  const beerName =
    stored[index]?.naam || stored[index]?.name || `Bier ${index + 1}`;

  if (confirm(`Weet je zeker dat je "${beerName}" wilt verwijderen?`)) {
    stored.splice(index, 1);
    localStorage.setItem("beerForms", JSON.stringify(stored));

    // Update display counts after deletion
    updateDisplayCounts();

    // If no beers left, close the modal
    if (stored.length === 0) {
      closeOverlay();
    } else {
      // Otherwise refresh the list
      document.getElementById("savedList").click();
    }
  }
}

const photoInput = document.querySelector("#foto");
const photoPreview = document.querySelector("#photoPreview");
photoInput.addEventListener("change", () => {
  const file = photoInput.files[0];
  if (file) {
    const reader = new FileReader();
    reader.onload = (e) => {
      photoPreview.src = e.target.result;
      photoPreview.style.display = "block";
    };
    reader.readAsDataURL(file);
  } else {
    photoPreview.style.display = "none";
    photoPreview.src = "#";
  }
});
function updateDisplayCounts() {
  const stored = JSON.parse(localStorage.getItem("beerForms") || "[]");
  const count = stored.length;

  if (count > 0) {
    document.getElementById("scoreBoard").setAttribute("data-count", "true");
    document.getElementById("savedList").setAttribute("data-count", "true");
  } else {
    document.getElementById("scoreBoard").removeAttribute("data-count");
    document.getElementById("savedList").removeAttribute("data-count");
  }
}
function emailBeerReview(data) {
  const subject = `Bierproeverij: ${data.naam || "Beoordeling"}`;
  const body = createEmailBody(data);
  const mailtoLink = `mailto:?subject=${encodeURIComponent(
    subject
  )}&body=${encodeURIComponent(body)}`;
  window.location.href = mailtoLink;
}

function createEmailBody(data) {
  // Encode the data for URL
  const encodedData = encodeURIComponent(JSON.stringify(data));
  const appUrl = `${window.location.origin}${window.location.pathname}?data=${encodedData}`;

  return `
Bierproeverij Review: ${data.naam || "Onbekend bier"}

🍺 BEKIJK DEZE BEOORDELING IN DE APP:
${appUrl}

=== ALGEMENE INFORMATIE ===
Naam: ${data.naam || "Niet ingevuld"}
Brouwerij: ${data.brouwerij || "Niet ingevuld"}
Datum: ${data.datum || "Niet ingevuld"}
Alcohol: ${data.alcohol || "Niet ingevuld"}%
Glasvorm: ${data.glasvorm || "Niet ingevuld"}

=== SCORES ===
Eindscore: ${data.eindscore || "Geen score"}

AROMA:
- Fruitig: ${data.aroma_fruitig || 0}/10
- Kruidig: ${data.aroma_kruidig || 0}/10
- Moutig: ${data.aroma_moutig || 0}/10
- Hoppig: ${data.aroma_hoppig || 0}/10

SMAAK:
- Zoet: ${data.smaak_zoet || 0}/10
- Bitter: ${data.smaak_bitter || 0}/10
- Zuur: ${data.smaak_zuur || 0}/10
- Zout: ${data.smaak_zout || 0}/10

MONDGEVOEL:
- Body: ${data.mondgevoel_body || 0}/10
- Koolzuur: ${data.mondgevoel_koolzuur || 0}/10
- Alcohol: ${data.mondgevoel_alcohol || 0}/10

NASMAAK:
- Volheid: ${data.nasmaak_volheid || 0}/10
- Intensiteit: ${data.nasmaak_intensiteit || 0}/10
- Tijd: ${data.nasmaak_tijd || 0}/10

=== AANVULLENDE INFORMATIE ===
${data.aanvullend || "Geen aanvullende informatie"}

---
Verzonden vanuit Jorrit's Bierproeverij App
  `.trim();
}

// Add this function to read URL data when page loads
function loadDataFromUrl() {
  console.log("Checking URL for data...");
  const urlParams = new URLSearchParams(window.location.search);
  const encodedData = urlParams.get("data");

  console.log("Encoded data from URL:", encodedData);

  if (encodedData) {
    try {
      const data = JSON.parse(decodeURIComponent(encodedData));
      console.log("Decoded data:", data);
      loadBeerData(data);
      // Clean URL after loading
      window.history.replaceState({}, document.title, window.location.pathname);
    } catch (error) {
      console.error("Error loading data from URL:", error);
    }
  } else {
    console.log("No data found in URL");
  }
}

// Add this new function after loadDataFromUrl()
function loadDataFromUrlParams() {
  const urlParams = new URLSearchParams(window.location.search);

  // If there's a data parameter, let the existing function handle it
  if (urlParams.get("data")) {
    return;
  }

  // Handle direct URL parameters
  const data = {};
  urlParams.forEach((value, key) => {
    if (value) {
      // Only add non-empty values
      data[key] = value;
    }
  });

  // If we have URL parameters, load them
  if (Object.keys(data).length > 0) {
    console.log("Loading from URL params:", data);
    loadBeerData(data);
    // Clean URL after loading
    window.history.replaceState({}, document.title, window.location.pathname);
  }
}

// Function to load beer data into form
// Function to load beer data into form
// Function to load beer data into form
function loadBeerData(data) {
  console.log("Loading this data:", data);

  const form = document.getElementById("beerForm");

  // Fill ALL form fields including sliders and score
  for (const key in data) {
    const field = form.querySelector(`[name="${key}"]`);
    if (field) {
      console.log(`Setting ${key} to ${data[key]}`);
      field.value = data[key];
      console.log(`Field ${key} now has value: ${field.value}`);
    } else {
      console.log(`Field ${key} NOT FOUND`);
    }
  }

  // FORCE update all slider displays after setting values
  console.log("Updating slider displays...");
  document.querySelectorAll("input[type=range]").forEach((slider) => {
    console.log(`Slider ${slider.name} has value: ${slider.value}`);
    const label = slider.previousElementSibling?.querySelector(".value");
    if (label) {
      label.textContent = slider.value;
      console.log(`Updated display for ${slider.name} to: ${slider.value}`);
    }
  });

  // Handle color picker
  const colorPicker = document.querySelector('input[type="color"]');
  if (data.kleur && colorPicker) {
    colorPicker.value = data.kleur;
    colorPicker.style.background = data.kleur;
    console.log(`Color picker set to: ${data.kleur}`);
  }

  // Handle textarea
  const textarea = document.querySelector('textarea[name="aanvullend"]');
  if (textarea && data.aanvullend) {
    textarea.value = data.aanvullend;
    console.log(`Textarea set to: ${data.aanvullend}`);
  }

  isSaved = true;
}
loadDataFromUrl();
loadDataFromUrlParams();
