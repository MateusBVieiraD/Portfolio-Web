const languageButton = document.querySelector("#language");
const menuButton = document.querySelector("#menu-toggle");
const navigation = document.querySelector("#navigation");
const form = document.querySelector("#contact-form");
const statusLine = document.querySelector("#form-status");
const navLinks = [...navigation.querySelectorAll("a")];
const sections = navLinks.map(link => document.querySelector(link.hash));
let english = false;
let formState = "";

const translations = [];
for (const [selector, attribute] of [["data-en", null], ["data-en-aria", "aria-label"], ["data-en-alt", "alt"]]) {
  for (const element of document.querySelectorAll(`[${selector}]`)) {
    translations.push({
      element, attribute,
      pt: attribute ? element.getAttribute(attribute) : element.textContent,
      en: element.getAttribute(selector)
    });
  }
}

const formMessages = {
  sending: ["Enviando sua mensagem…", "Sending your message…"],
  success: ["Obrigado pelo contato! Sua mensagem foi recebida para envio.", "Thank you! Your message was accepted for delivery."],
  error: ["Não foi possível confirmar o envio. Tente novamente em instantes.", "We couldn’t confirm your submission. Please try again in a moment."],
  required: ["Preencha este campo.", "Please fill in this field."],
  email: ["Informe um endereço de e-mail válido.", "Please enter a valid email address."]
};

function updateStatus() {
  statusLine.textContent = formState ? formMessages[formState][Number(english)] : "";
}

function setMenu(open) {
  menuButton.setAttribute("aria-expanded", String(open));
  menuButton.setAttribute("aria-label", english ? (open ? "Close menu" : "Open menu") : (open ? "Fechar menu" : "Abrir menu"));
  navigation.classList.toggle("open", open);
}

languageButton.addEventListener("click", () => {
  english = !english;
  document.documentElement.lang = english ? "en-US" : "pt-BR";
  document.title = english ? "Mateus Vieira — Portfolio" : "Mateus Vieira — Portfólio";
  document.querySelector('meta[name="description"]').content = english
    ? "Mateus Vieira’s portfolio. Software engineering, data and artificial intelligence projects in Brasília."
    : "Portfólio de Mateus Vieira. Projetos de engenharia de software, dados e inteligência artificial em Brasília.";
  for (const { element, attribute, pt, en } of translations) {
    const value = english ? en : pt;
    if (attribute) element.setAttribute(attribute, value);
    else element.textContent = value;
  }
  document.querySelector("#flag").src = english ? "assets/us.svg" : "assets/br.svg";
  document.querySelector("#language-code").textContent = english ? "EN" : "PT";
  languageButton.title = english ? "Switch to Portuguese" : "Mudar para inglês";
  languageButton.setAttribute("aria-label", languageButton.title);
  setMenu(false);
  updateStatus();
});

menuButton.addEventListener("click", () => setMenu(!navigation.classList.contains("open")));
document.addEventListener("click", event => {
  if (!menuButton.contains(event.target) && (!navigation.contains(event.target) || event.target.closest("a"))) setMenu(false);
});
document.addEventListener("keydown", event => {
  if (event.key === "Escape" && navigation.classList.contains("open")) {
    setMenu(false);
    menuButton.focus();
  }
});
window.matchMedia("(min-width: 761px)").addEventListener("change", () => setMenu(false));

function updateNavigation() {
  const atBottom = Math.ceil(window.innerHeight + window.scrollY) >= document.documentElement.scrollHeight - 1;
  const current = atBottom ? sections.at(-1) : sections.findLast(section => section.getBoundingClientRect().top <= 110) || sections[0];
  for (const link of navLinks) {
    if (link.hash === "#" + current.id) link.setAttribute("aria-current", "location");
    else link.removeAttribute("aria-current");
  }
}
window.addEventListener("scroll", updateNavigation, { passive: true });
window.addEventListener("resize", updateNavigation);
updateNavigation();

form.noValidate = true;
form.addEventListener("submit", async event => {
  event.preventDefault();
  if (formState === "sending") return;
  for (const field of form.querySelectorAll("input, textarea")) {
    const error = !field.value.trim() ? "required" : field.validity.typeMismatch ? "email" : "";
    if (error) {
      formState = error;
      updateStatus();
      field.setAttribute("aria-invalid", "true");
      field.setAttribute("aria-describedby", "form-status");
      field.focus();
      return;
    }
  }
  const payload = Object.fromEntries(new FormData(form));
  formState = "sending";
  updateStatus();
  for (const control of form.elements) control.disabled = true;
  try {
    const response = await fetch(form.dataset.endpoint, {
      method: "POST",
      headers: { "Content-Type": "application/json", Accept: "application/json" },
      body: JSON.stringify(payload),
      signal: AbortSignal.timeout(20000)
    });
    const result = await response.json();
    if (!response.ok || (result.success !== true && result.success !== "true")) {
      throw new Error("Submission was not accepted");
    }
    form.reset();
    formState = "success";
  } catch {
    formState = "error";
  } finally {
    for (const control of form.elements) control.disabled = false;
    updateStatus();
  }
});
form.addEventListener("input", event => {
  event.target.removeAttribute("aria-invalid");
  event.target.removeAttribute("aria-describedby");
  formState = "";
  updateStatus();
});

// Draw at the element's physical resolution without an animation loop.
function drawResponsiveCanvas(canvas, paint) {
  const context = canvas.getContext("2d");
  if (!context) return;
  const redraw = () => {
    const { width, height } = canvas.getBoundingClientRect();
    if (!width || !height) return;
    const ratio = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(width * ratio);
    canvas.height = Math.round(height * ratio);
    context.setTransform(ratio, 0, 0, ratio, 0, 0);
    paint(context, width, height);
  };
  redraw();
  new ResizeObserver(redraw).observe(canvas);
}

drawResponsiveCanvas(document.querySelector("#contours"), (ctx, w, h) => {
  ctx.translate(w * .51, h * .5);
  ctx.rotate(-.23);
  const gradient = ctx.createLinearGradient(-w * .46, 0, w * .47, 0);
  gradient.addColorStop(0, "#24456827");
  gradient.addColorStop(.22, "#24466f99");
  gradient.addColorStop(.55, "#193a6399");
  gradient.addColorStop(.8, "#1a3a6299");
  gradient.addColorStop(1, "#33578240");
  ctx.strokeStyle = gradient;
  ctx.lineWidth = .85;
  for (let i = 0; i < 67; i++) {
    const t = i / 66;
    ctx.beginPath();
    for (let j = 0; j <= 240; j++) {
      const a = j * 2 * Math.PI / 240;
      const wave = 1 + .12 * Math.sin(3 * a + 3 * t) + .08 * Math.cos(5 * a - 2 * t);
      const x = w * (.12 + .34 * t) * wave * Math.cos(a);
      const y = h * (.13 + .26 * t) * wave * Math.sin(a) + h * .095 * Math.sin(2 * a + 4 * t);
      if (j === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.closePath();
    ctx.stroke();
  }
});

drawResponsiveCanvas(document.querySelector("#market-chart"), (ctx, w, h) => {
  const points = 44;
  for (let i = 0; i < points; i++) {
    const t = i / (points - 1);
    const x = w * t;
    const level = .78 - .49 * t + .08 * Math.sin(t * 13) + .06 * Math.cos(t * 23);
    const change = .075 * Math.sin(i * 3.9 + 1);
    const y = h * level;
    ctx.fillStyle = change < 0 ? "#73d5b0" : "#a3b7d8";
    ctx.fillRect(x, y - h * .034, 1, h * (Math.abs(change) + .068));
    ctx.fillRect(x - w / 185, y, w / 90, Math.max(2, Math.abs(change) * h));
    ctx.fillStyle = "#91cfb54d";
    ctx.fillRect(x, h, w / 76, -h * (.07 + Math.abs(Math.sin(i * 7.23)) * .12));
  }
});
