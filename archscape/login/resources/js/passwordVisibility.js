// Show/hide password buttons (field.ftl). Replaces Keycloak's base script, which
// swaps PatternFly icon class names; Archscape's button holds two inline SVG icons.
// The label says what the button does next ("Show password" / "Hide password").
for (const button of document.querySelectorAll("[data-password-toggle]")) {
  button.addEventListener("click", () => {
    const input = document.getElementById(button.getAttribute("aria-controls"));
    if (!input) return;
    const show = input.type === "password";
    input.type = show ? "text" : "password";
    button.setAttribute("aria-label", show ? button.dataset.labelHide : button.dataset.labelShow);
    button.querySelector('[data-icon="show"]')?.classList.toggle("hidden", show);
    button.querySelector('[data-icon="hide"]')?.classList.toggle("hidden", !show);
  });
}
