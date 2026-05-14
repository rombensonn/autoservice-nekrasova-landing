(function () {
  "use strict";

  const successMessage = "Заявка отправлена. Администратор свяжется с вами для уточнения времени и стоимости.";
  const demoDelayMs = 650;

  function getPhoneDigits(value) {
    return value.replace(/\D/g, "");
  }

  function formatRussianPhone(value) {
    let digits = getPhoneDigits(value);

    if (digits.startsWith("8")) {
      digits = "7" + digits.slice(1);
    }

    if (!digits.startsWith("7")) {
      digits = "7" + digits;
    }

    digits = digits.slice(0, 11);
    const body = digits.slice(1);
    const parts = [
      body.slice(0, 3),
      body.slice(3, 6),
      body.slice(6, 8),
      body.slice(8, 10)
    ];

    let formatted = "+7";
    if (parts[0]) formatted += " (" + parts[0];
    if (parts[0].length === 3) formatted += ")";
    if (parts[1]) formatted += " " + parts[1];
    if (parts[2]) formatted += "-" + parts[2];
    if (parts[3]) formatted += "-" + parts[3];

    return formatted;
  }

  function isValidPhone(value) {
    const digits = getPhoneDigits(value);
    return digits.length === 11 && (digits.startsWith("7") || digits.startsWith("8"));
  }

  function clearErrors(form) {
    form.querySelectorAll(".field-error").forEach((error) => {
      error.textContent = "";
    });
    form.querySelectorAll(".has-error").forEach((field) => {
      field.classList.remove("has-error");
    });
  }

  function setFieldError(form, fieldName, message) {
    const field = form.elements[fieldName];
    const error = form.querySelector('[data-error-for="' + fieldName + '"]');
    const wrapper = field ? field.closest(".field") || field.closest(".check") : null;

    if (error) {
      error.textContent = message;
    }

    if (wrapper) {
      wrapper.classList.add("has-error");
    }
  }

  function validateForm(form) {
    clearErrors(form);

    const errors = [];
    const name = form.elements.name;
    const phone = form.elements.phone;
    const service = form.elements.service;
    const consentPersonal = form.elements.consent_personal;
    const privacyPolicy = form.elements.privacy_policy;
    const honeypot = form.elements.website;

    if (honeypot && honeypot.value.trim() !== "") {
      errors.push({ field: "website", message: "Заявка не принята." });
    }

    if (!name || name.value.trim().length < 2) {
      errors.push({ field: "name", message: "Укажите имя, минимум 2 символа." });
    }

    if (!phone || !isValidPhone(phone.value)) {
      errors.push({ field: "phone", message: "Укажите телефон в формате +7 (999) 999-99-99." });
    }

    if (!service || service.value.trim() === "") {
      errors.push({ field: "service", message: "Выберите услугу." });
    }

    if (!consentPersonal || !consentPersonal.checked) {
      errors.push({ field: "consent_personal", message: "Нужно согласие на обработку персональных данных." });
    }

    if (!privacyPolicy || !privacyPolicy.checked) {
      errors.push({ field: "privacy_policy", message: "Нужно подтвердить ознакомление с политикой." });
    }

    errors.forEach((error) => setFieldError(form, error.field, error.message));
    return errors;
  }

  function setStatus(form, message, type) {
    const status = form.querySelector(".form-status");
    if (!status) return;

    status.textContent = message;
    status.classList.remove("is-success", "is-error");

    if (type) {
      status.classList.add("is-" + type);
    }
  }

  function handleFormSubmit(event) {
    event.preventDefault();

    const form = event.currentTarget;
    const submitButton = form.querySelector('button[type="submit"]');
    const errors = validateForm(form);

    if (errors.length > 0) {
      setStatus(form, "Проверьте отмеченные поля и попробуйте ещё раз.", "error");
      const firstInvalidField = errors
        .map((error) => form.elements[error.field])
        .find(Boolean);
      if (firstInvalidField && firstInvalidField.focus) {
        firstInvalidField.focus({ preventScroll: false });
      }
      return;
    }

    if (submitButton) {
      submitButton.disabled = true;
      submitButton.dataset.originalText = submitButton.textContent;
      submitButton.textContent = "Отправляем...";
    }
    setStatus(form, "Демо-отправка заявки...", "");

    window.setTimeout(() => {
      setStatus(form, successMessage, "success");
      form.reset();

      if (submitButton) {
        submitButton.disabled = false;
        submitButton.textContent = submitButton.dataset.originalText || "Отправить";
      }
    }, demoDelayMs);
  }

  function setupPhoneMasks() {
    document.querySelectorAll('input[type="tel"]').forEach((input) => {
      input.addEventListener("input", () => {
        input.value = formatRussianPhone(input.value);
      });

      input.addEventListener("blur", () => {
        if (input.value.trim() === "+7") {
          input.value = "";
        }
      });
    });
  }

  function setupForms() {
    document.querySelectorAll("[data-demo-form]").forEach((form) => {
      form.addEventListener("submit", handleFormSubmit);
      form.addEventListener("input", () => {
        clearErrors(form);
        setStatus(form, "", "");
      });
    });
  }

  function setupReveal() {
    const elements = document.querySelectorAll(".reveal");

    if (!("IntersectionObserver" in window)) {
      elements.forEach((element) => element.classList.add("is-visible"));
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
      { threshold: 0.12, rootMargin: "0px 0px -40px 0px" }
    );

    elements.forEach((element) => observer.observe(element));
  }

  function setupFaq() {
    document.querySelectorAll(".faq-list details").forEach((details) => {
      details.addEventListener("toggle", () => {
        if (!details.open) return;

        document.querySelectorAll(".faq-list details").forEach((otherDetails) => {
          if (otherDetails !== details) {
            otherDetails.removeAttribute("open");
          }
        });
      });
    });
  }

  document.addEventListener("DOMContentLoaded", () => {
    setupPhoneMasks();
    setupForms();
    setupReveal();
    setupFaq();
  });
})();
