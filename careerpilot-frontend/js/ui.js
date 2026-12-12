(function () {
    let dialogSequence = 0;

    function escapeHtml(value) {
        return String(value ?? "")
            .replaceAll("&", "&amp;")
            .replaceAll("<", "&lt;")
            .replaceAll(">", "&gt;")
            .replaceAll('"', "&quot;");
    }

    function toast(message, type = "success") {
        let cleanMessage = message;
        if (typeof message === "string" && message.trim().startsWith("{")) {
            try {
                const parsed = JSON.parse(message);
                if (parsed.message) cleanMessage = parsed.message;
            } catch (e) {}
        }

        let container = document.querySelector(".toast-container");
        if (!container) {
            container = document.createElement("div");
            container.className = "toast-container";
            container.setAttribute("aria-live", "polite");
            container.setAttribute("aria-atomic", "true");
            document.body.appendChild(container);
        }

        const item = document.createElement("div");
        item.className = `toast toast-${type}`;
        item.innerHTML = `<span class="toast-icon">${type === "error" ? "!" : "✓"}</span><span>${escapeHtml(cleanMessage)}</span>`;
        container.appendChild(item);

        requestAnimationFrame(() => item.classList.add("toast-visible"));
        setTimeout(() => {
            item.classList.remove("toast-visible");
            setTimeout(() => item.remove(), 220);
        }, 3200);
    }

    function setButtonLoading(button, loading, text) {
        if (!button) return;
        if (loading) {
            button.dataset.originalText = button.innerHTML;
            button.innerHTML = `<span class="button-spinner"></span><span>${escapeHtml(text || "Please wait")}</span>`;
            button.disabled = true;
        } else {
            button.innerHTML = button.dataset.originalText || button.innerHTML;
            button.disabled = false;
        }
    }

    function setFieldError(field, message) {
        if (!field) return;
        field.classList.toggle("field-error", Boolean(message));
        const group = field.closest(".input-group") || field.parentElement;
        if (!group) return;

        let error = group.querySelector(".field-error-message");
        if (!error && !message) return;
        if (!error) {
            error = document.createElement("small");
            error.className = "field-error-message";
            group.appendChild(error);
        }
        error.textContent = message || "";
        error.hidden = !message;
        if (message) field.setAttribute("aria-invalid", "true");
        else field.removeAttribute("aria-invalid");
    }

    function showDialog({
        title,
        message,
        confirmText,
        cancelText = "Cancel",
        tone = "info",
        inputValue,
        label = "Status",
        options = null
    }) {
        return new Promise((resolve) => {
            const hasInput = inputValue !== undefined;
            const hasOptions = Array.isArray(options) && options.length > 0;
            const allOptions =
                hasOptions && inputValue && !options.includes(inputValue)
                    ? [inputValue, ...options]
                    : options;

            const dialogId = `ui-dialog-${++dialogSequence}`;
            const previousFocus = document.activeElement;
            const backdrop = document.createElement("div");
            backdrop.className = "ui-dialog-backdrop";
            backdrop.innerHTML = `
                <section class="ui-dialog ui-dialog-${tone}"
                    role="${hasInput ? "dialog" : "alertdialog"}"
                    aria-modal="true"
                    aria-labelledby="${dialogId}-title"
                    aria-describedby="${dialogId}-message">
                    <div class="ui-dialog-heading">
                        <span class="ui-dialog-icon" aria-hidden="true">${tone === "danger" ? "!" : "/"}</span>
                        <div>
                            <h2 id="${dialogId}-title">${escapeHtml(title)}</h2>
                            <p id="${dialogId}-message">${escapeHtml(message)}</p>
                        </div>
                    </div>
                    ${hasInput ? `
                        <label class="ui-dialog-label" for="${dialogId}-input">${escapeHtml(label)}</label>
                        ${hasOptions
                            ? `<select class="ui-dialog-input" id="${dialogId}-input">
                                ${allOptions
                                    .map(
                                        (opt) =>
                                            `<option value="${escapeHtml(opt)}" ${opt === inputValue ? "selected" : ""}>${escapeHtml(opt)}</option>`
                                    )
                                    .join("")}
                            </select>`
                            : `<input class="ui-dialog-input" id="${dialogId}-input" type="text" maxlength="120" value="${escapeHtml(inputValue)}" />`
                        }
                        <p class="ui-dialog-error" role="alert" hidden>Please select or enter a status.</p>
                    ` : ""}
                    <div class="ui-dialog-actions">
                        <button class="ui-dialog-button ui-dialog-cancel" type="button">${escapeHtml(cancelText)}</button>
                        <button class="ui-dialog-button ui-dialog-confirm ${tone === "danger" ? "danger" : ""}" type="button">${escapeHtml(confirmText)}</button>
                    </div>
                </section>
            `;

            const panel = backdrop.querySelector(".ui-dialog");
            const cancelButton = backdrop.querySelector(".ui-dialog-cancel");
            const confirmButton = backdrop.querySelector(".ui-dialog-confirm");
            const input = backdrop.querySelector(".ui-dialog-input");
            const error = backdrop.querySelector(".ui-dialog-error");

            if (input) input.value = inputValue;

            const finish = (value) => {
                document.removeEventListener("keydown", handleKeydown);
                document.body.classList.remove("ui-dialog-open");
                backdrop.remove();
                if (previousFocus instanceof HTMLElement && previousFocus.isConnected) {
                    previousFocus.focus();
                }
                resolve(value);
            };

            const handleConfirm = () => {
                if (input) {
                    const value = input.value.trim();
                    if (!value) {
                        error.hidden = false;
                        input.setAttribute("aria-invalid", "true");
                        input.focus();
                        return;
                    }
                    finish(value);
                    return;
                }
                finish(true);
            };

            const handleKeydown = (event) => {
                if (event.key === "Escape") {
                    event.preventDefault();
                    finish(hasInput ? null : false);
                    return;
                }

                if (event.key === "Enter") {
                    if (document.activeElement === cancelButton) {
                        event.preventDefault();
                        finish(hasInput ? null : false);
                        return;
                    }
                    event.preventDefault();
                    handleConfirm();
                    return;
                }

                if (event.key === "ArrowRight" || event.key === "ArrowLeft") {
                    if (document.activeElement === cancelButton || document.activeElement === confirmButton) {
                        event.preventDefault();
                        const nextBtn = document.activeElement === cancelButton ? confirmButton : cancelButton;
                        nextBtn.focus();
                        return;
                    }
                }

                if (event.key === "Tab") {
                    const focusable = panel.querySelectorAll("button, input, select");
                    if (focusable.length === 0) return;

                    const first = focusable[0];
                    const last = focusable[focusable.length - 1];
                    if (event.shiftKey && document.activeElement === first) {
                        event.preventDefault();
                        last.focus();
                    } else if (!event.shiftKey && document.activeElement === last) {
                        event.preventDefault();
                        first.focus();
                    }
                }
            };

            cancelButton.addEventListener("click", () => finish(hasInput ? null : false));
            confirmButton.addEventListener("click", handleConfirm);
            backdrop.addEventListener("click", (event) => {
                if (event.target === backdrop) finish(hasInput ? null : false);
            });
            if (input) {
                input.addEventListener("input", () => {
                    error.hidden = true;
                    input.removeAttribute("aria-invalid");
                });
            }

            document.body.appendChild(backdrop);
            document.body.classList.add("ui-dialog-open");
            document.addEventListener("keydown", handleKeydown);
            requestAnimationFrame(() => {
                backdrop.classList.add("ui-dialog-visible");
                (input || cancelButton).focus();
            });
        });
    }

    function confirmAction(options) {
        return showDialog({ ...options, tone: "danger" });
    }

    function promptAction(options) {
        return showDialog(options);
    }

    function emptyState(message, colspan) {
        return `<tr><td colspan="${colspan || 1}">
                    <div class="table-empty-state">
                    <span class="empty-icon">—</span>
        <p>${escapeHtml(message)}</p>
    </div></td></tr>`;
    }

    function initPasswordToggles() {
        document.querySelectorAll('input[type="password"]').forEach((input) => {
            if (input.dataset.toggleReady) return;
            input.dataset.toggleReady = "true";

            const wrapper = document.createElement("span");
            wrapper.className = "password-wrap";
            input.parentNode.insertBefore(wrapper, input);
            wrapper.appendChild(input);

            const button = document.createElement("button");
            button.type = "button";
            button.className = "password-toggle";
            button.setAttribute("aria-label", "Show password");
            button.textContent = "Show";
            button.addEventListener("click", () => {
                const show = input.type === "password";
                input.type = show ? "text" : "password";
                button.textContent = show ? "Hide" : "Show";
                button.setAttribute("aria-label", show ? "Hide password" : "Show password");
            });
            wrapper.appendChild(button);
        });
    }

    function initActiveNavigation() {
        const page = location.pathname.split("/").pop() || "dashboard.html";
        document.querySelectorAll(".sidebar a[href]").forEach((link) => {
            if (link.getAttribute("href") === page) {
                link.classList.add("active");
                link.setAttribute("aria-current", "page");
            }
        });
    }

    function initInteractiveBackground() {
        const supportsPointer = window.matchMedia("(hover: hover) and (pointer: fine)");
        const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
        if (!supportsPointer.matches || prefersReducedMotion.matches) return;

        let framePending = false;
        let pointerX = 50;
        let pointerY = 45;

        document.addEventListener("pointermove", (event) => {
            pointerX = (event.clientX / window.innerWidth) * 100;
            pointerY = (event.clientY / window.innerHeight) * 100;
            if (framePending) return;

            framePending = true;
            requestAnimationFrame(() => {
                const shiftX = ((pointerX - 50) / 50) * 12;
                const shiftY = ((pointerY - 50) / 50) * 10;
                const root = document.documentElement;
                root.style.setProperty("--pointer-x", `${pointerX}%`);
                root.style.setProperty("--pointer-y", `${pointerY}%`);
                root.style.setProperty("--aurora-x", `${shiftX}px`);
                root.style.setProperty("--aurora-y", `${shiftY}px`);
                framePending = false;
            });
        }, { passive: true });
    }

    function initGlobalKeyboardSupport() {
        document.addEventListener("keydown", (event) => {
            if (event.key !== "Enter") return;
            if (document.body.classList.contains("ui-dialog-open")) return;

            const active = document.activeElement;
            if (!active || active.tagName !== "INPUT") return;
            if (active.form) return;

            const container = active.closest(".glass-card, .recent-box, .card");
            if (!container) return;

            const primaryBtn = container.querySelector("button.btn, button[type='submit'], button:not(.password-toggle)");
            if (primaryBtn && !primaryBtn.disabled) {
                event.preventDefault();
                primaryBtn.click();
            }
        });
    }

    window.ui = {
        toast,
        setButtonLoading,
        setFieldError,
        emptyState,
        escapeHtml,
        confirmAction,
        promptAction
    };

    document.addEventListener("DOMContentLoaded", () => {
        initPasswordToggles();
        initActiveNavigation();
        initInteractiveBackground();
        initGlobalKeyboardSupport();
    });
})();