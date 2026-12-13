async function login() {

    const loginBtn =
        document.getElementById(
            "loginBtn"
        );

    loginBtn.disabled = true;
    loginBtn.textContent = "Signing In...";

    try {

        const email =
            document.getElementById(
                "email"
            ).value.trim();

        const password =
            document.getElementById(
                "password"
            ).value.trim();

        if (!email || !password) {

            ui.toast(
                "Please enter both email and password.",
                "error"
            );

            loginBtn.disabled = false;
            loginBtn.textContent = "Login";

            return;
        }

        const response =
            await fetch(
                "https://careerpilot-backend-ovtm.onrender.com/api/auth/login",
                {
                    method: "POST",
                    headers: {
                        "Content-Type":
                            "application/json"
                    },
                    body: JSON.stringify({
                        email,
                        password
                    })
                }
            );

        if (!response.ok) {

            const errorText =
                await response.text();

            ui.toast(
                errorText ||
                "Wrong email or password.",
                "error"
            );

            loginBtn.disabled = false;
            loginBtn.textContent = "Login";

            return;
        }

        const user =
            await response.json();

        if (!user || !user.id) {

            ui.toast(
                "Wrong email or password.",
                "error"
            );

            loginBtn.disabled = false;
            loginBtn.textContent = "Login";

            return;
        }

        localStorage.setItem(
            "userId",
            user.id
        );

        localStorage.setItem(
            "userName",
            user.fullName
        );

        localStorage.setItem(
            "userEmail",
            user.email
        );

        ui.toast(
            "Login successful! Redirecting to dashboard...",
            "success"
        );

        setTimeout(() => {

            window.location.href =
                "dashboard.html";

        }, 1200);

    }

    catch (error) {

        console.error(
            "LOGIN ERROR:",
            error
        );

        ui.toast(
            "Unable to connect to server.",
            "error"
        );

        loginBtn.disabled = false;
        loginBtn.textContent = "Login";
    }
}