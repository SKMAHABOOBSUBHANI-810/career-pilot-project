
async function registerUser(){
    const name = document.getElementById("name");
    const email = document.getElementById("email");
    const password = document.getElementById("password");
    const button = document.querySelector(".btn");
    [name, email, password].forEach(field => ui.setFieldError(field, ""));

    let valid = true;
    if (!name.value.trim()) {
        ui.setFieldError(name, "Please enter your full name.");
        valid = false;
    }
    if (!email.value.trim()) {
        ui.setFieldError(email, "Please enter your email address.");
        valid = false;
    } else if (!email.validity.valid) {
        ui.setFieldError(email, "Please enter a valid email address.");
        valid = false;
    }
    if (!password.value) {
        ui.setFieldError(password, "Please enter a password.");
        valid = false;
    }
    if (!valid) return;

    ui.setButtonLoading(button, true, "Creating account");
    try {
        const response = await fetch("https://careerpilot-backend-ovtm.onrender.com/api/auth/register", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
                fullName: name.value.trim(),
                email: email.value.trim(),
                password: password.value
            })
        });
        const result = await response.text();

        if (result.toLowerCase().includes("success")) {
            ui.toast("Account created successfully.");
            setTimeout(() => window.location.href = "login.html", 700);
        } else {
            ui.toast(result || "Registration failed.", "error");
        }
    } catch (error) {
        ui.toast("Unable to connect to the server.", "error");
    } finally {
        ui.setButtonLoading(button, false);
    }
}