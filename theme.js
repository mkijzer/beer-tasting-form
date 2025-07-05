// Create this as theme.js file in your project folder

// Simple theme toggle
let isLightMode = false;

// Toggle function
function toggleTheme() {
  isLightMode = !isLightMode;

  if (isLightMode) {
    document.body.classList.add("light-theme");
  } else {
    document.body.classList.remove("light-theme");
  }
}

// Initialize theme toggle button
document.addEventListener("DOMContentLoaded", function () {
  const themeButton = document.getElementById("themeToggle");
  themeButton.addEventListener("click", toggleTheme);
});
