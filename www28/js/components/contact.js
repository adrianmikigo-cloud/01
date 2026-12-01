/**
 * Kontakt — formularz z walidacją (blur + submit), opcjonalny endpoint
 * (Formspree/Getform/własny backend) lub jawny tryb demo, adres e-mail tylko
 * gdy publicznie potwierdzony (config.contact.email), alternatywa: YouTube.
 */

import { el, qs, clear, icon } from "../utils/dom.js";

export function initContact(config, { onToast } = {}) {
  const form = qs("#contactForm");
  if (!form) return;

  const contact = config.contact ?? {};
  const endpoint = (contact.formEndpoint ?? "").trim();

  /* Tematy */
  const select = qs("#cfTopic");
  if (select) {
    Array.from(select.options).slice(1).forEach((o) => o.remove());
    (contact.topics ?? []).forEach((topic) => select.append(el("option", { value: topic, text: topic })));
  }
  const topics = qs("#contactTopics");
  if (topics) {
    clear(topics);
    (contact.topics ?? []).forEach((topic) => topics.append(el("li", {}, [el("span", { class: "badge", text: topic })])));
  }

  /* E-mail — tylko gdy podany */
  const emailWrap = qs("#contactEmailWrap");
  if (emailWrap && contact.email) {
    emailWrap.hidden = false;
    emailWrap.replaceChildren(document.createTextNode("E-mail: "), el("a", { class: "text-link", href: `mailto:${contact.email}`, text: contact.email }));
  }

  /* Alternatywa: YouTube */
  const alt = qs("#contactAltLink");
  if (alt) {
    alt.setAttribute("href", contact.alternativeHref ?? config.youtube.channelUrl);
    alt.firstChild.textContent = `${contact.alternativeText ?? "Napisz na kanale"}\n                `;
  }

  /* Komunikat o braku konfiguracji */
  const notice = qs("#contactNotice");
  if (notice) {
    if (!endpoint) {
      notice.textContent =
        "Formularz działa w trybie demo — nie ma jeszcze podłączonego backendu, więc wiadomość nie zostanie wysłana. Po walidacji możesz skopiować jej treść i wysłać przez YouTube.";
    } else {
      notice.hidden = true;
    }
  }

  const fields = {
    name: qs("#cfName"),
    email: qs("#cfEmail"),
    topic: select,
    message: qs("#cfMessage"),
    consent: qs("#cfConsent"),
  };
  const errors = {
    name: qs("#cfNameError"),
    email: qs("#cfEmailError"),
    topic: qs("#cfTopicError"),
    message: qs("#cfMessageError"),
    consent: qs("#cfConsentError"),
  };
  const status = notice;
  const submitBtn = qs("#cfSubmit");
  const footerHint = qs("#cfFooterHint");

  const validators = {
    name: (v) => (v.trim().length >= 2 ? "" : "Podaj imię lub nick (min. 2 znaki)."),
    email: (v) => (/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim()) ? "" : "Podaj poprawny adres e-mail."),
    topic: (v) => (v ? "" : "Wybierz temat wiadomości."),
    message: (v) => (v.trim().length >= 10 ? "" : "Wiadomość powinna mieć co najmniej 10 znaków."),
    consent: (checked) => (checked ? "" : "Zgoda jest wymagana, abyśmy mogli odpisać."),
  };

  function validateField(key, { focus = false } = {}) {
    const input = fields[key];
    if (!input) return true;
    const value = key === "consent" ? input.checked : input.value;
    const message = validators[key](value);
    const errorEl = errors[key];
    if (errorEl) errorEl.textContent = message;
    if (key !== "consent") input.setAttribute("aria-invalid", message ? "true" : "false");
    if (message && focus) input.focus();
    return !message;
  }

  Object.keys(fields).forEach((key) => {
    const input = fields[key];
    input?.addEventListener("blur", () => validateField(key));
    input?.addEventListener("input", () => {
      if (key !== "consent" && input.getAttribute("aria-invalid") === "true") validateField(key);
      if (key === "consent" && input.checked) validateField(key);
    });
    input?.addEventListener("change", () => {
      if (key === "topic" || key === "consent") validateField(key);
    });
  });

  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    if (qs("#cfCompany")?.value) return; // honeypot

    const results = Object.keys(fields).map((key) => validateField(key));
    const firstInvalid = Object.keys(fields)[results.findIndex((ok) => !ok)];
    if (firstInvalid) {
      fields[firstInvalid]?.focus();
      setStatus("error", "Uzupełnij zaznaczone pola i spróbuj ponownie.");
      return;
    }

    const payload = {
      name: fields.name.value.trim(),
      email: fields.email.value.trim(),
      topic: fields.topic.value,
      message: fields.message.value.trim(),
      source: "PRECIZION2026 — strona kontaktowa",
    };

    if (!endpoint) {
      demoSubmit(payload);
      return;
    }

    submitBtn.disabled = true;
    submitBtn.textContent = "Wysyłanie…";
    try {
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), 12_000);
      const res = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify(payload),
        signal: controller.signal,
      });
      clearTimeout(timer);
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      setStatus("success", contact.successMessage ?? "Dziękujemy! Wiadomość została wysłana.");
      form.reset();
      onToast?.("Wiadomość została wysłana.");
    } catch (error) {
      console.warn("[PRECIZION] Formularz:", error);
      setStatus("error", "Nie udało się wysłać wiadomości. Spróbuj ponownie za chwilę lub napisz przez YouTube.");
    } finally {
      submitBtn.disabled = false;
      submitBtn.textContent = "Wyślij wiadomość";
    }
  });

  function setStatus(type, message) {
    if (!status) return;
    status.hidden = false;
    status.dataset.type = type;
    status.replaceChildren(document.createTextNode(message));
    if (type === "demo") {
      status.append(demoCopyButton());
    }
  }

  function demoSubmit(payload) {
    const text = [
      `Temat: ${payload.topic}`,
      `Od: ${payload.name} <${payload.email}>`,
      "",
      payload.message,
    ].join("\n");
    setStatus("demo", "Tryb demo: formularz przeszedł walidację, ale nie został wysłany (brak backendu). Skopiuj treść i wyślij ją przez YouTube lub uzupełnij endpoint w konfiguracji.");
    const btn = status.querySelector("[data-copy]");
    btn?.addEventListener("click", async () => {
      try {
        await navigator.clipboard.writeText(text);
        onToast?.("Skopiowano treść wiadomości.");
      } catch {
        onToast?.("Nie udało się skopiować — zaznacz tekst ręcznie.");
      }
    });
    if (footerHint) footerHint.textContent = `Konfiguracja: contact.formEndpoint w js/data/siteConfig.js (${payload.source}).`;
  }

  function demoCopyButton() {
    return el("span", {}, [
      el("button", { class: "btn btn--ghost btn--sm", type: "button", "data-copy": "", text: "Skopiuj treść wiadomości" }, [icon("copy")]),
    ]);
  }
}
