let otpVerified = false;

function startOtpTimer() {

    let seconds = 60;

    const button = document.getElementById("sendOtpBtn");

    if (!button) {
        console.error("sendOtpBtn not found");
        return;
    }

    button.disabled = true;

    const timer = setInterval(() => {

        button.textContent = `Resend in ${seconds}s`;

        seconds--;

        if (seconds < 0) {
            clearInterval(timer);
            button.disabled = false;
            button.style.opacity = "1";
            button.style.cursor = "pointer";
            button.textContent = "Resend Verification Code";
        }

    }, 1000);
}

async function generateOtp() {

    const email = document.getElementById("email").value.trim();
    const button = document.getElementById("sendOtpBtn");

    if (!email) {
        ui.toast("Please enter your email address.", "error");
        return;
    }

    const originalText = button ? button.textContent : "Send Verification Code";

    if (button) {
        button.disabled = true;
        button.textContent = "Sending Verification Code...";
        button.style.opacity = "0.7";
        button.style.cursor = "not-allowed";
    }

    try {

        const response = await fetch(
            "https://careerpilot-backend-ovtm.onrender.com/api/password-reset/generate-otp",
            {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({ email })
            }
        );

        if (!response.ok) {
            let errorMessage = "Failed to send verification code. Please try again.";
            try {
                const errData = await response.json();
                if (errData && errData.message) {
                    errorMessage = errData.message;
                }
            } catch (e) {}

            if (response.status === 404 || errorMessage.toLowerCase().includes("no user")) {
                ui.toast("No user found. Please register.", "error");
            } else {
                ui.toast(errorMessage, "error");
            }

            if (button) {
                button.disabled = false;
                button.textContent = originalText;
                button.style.opacity = "1";
                button.style.cursor = "pointer";
            }
            return;
        }

        await response.json();

        document.getElementById("otpSection").style.display = "block";
        document.getElementById("email").disabled = true;
        document.getElementById("emailVerified").style.display = "block";

        if (button) {
            button.style.display = "none";
            button.style.opacity = "1";
            button.style.cursor = "pointer";
        }

        ui.toast(
            "Verification code sent successfully. Please check your email inbox.",
            "success"
        );

        startOtpTimer();

    } catch (error) {
        console.error(error);
        ui.toast("Unable to send verification code. Please try again later.", "error");

        if (button) {
            button.disabled = false;
            button.textContent = originalText;
            button.style.opacity = "1";
            button.style.cursor = "pointer";
        }
    }
}

async function verifyOtp() {

    const email = document.getElementById("email").value.trim();
    const otp = document.getElementById("otp").value.trim();

    if (!otp) {
        ui.toast("Please enter the verification code.", "error");
        return;
    }

    try {

        const response = await fetch(
            "https://careerpilot-backend-ovtm.onrender.com/api/password-reset/verify-otp",
            {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({ email, otp })
            }
        );

        const data = await response.json();

        if (data.valid) {

            otpVerified = true;

            document.getElementById("emailSection").style.display = "none";
            document.getElementById("otpSection").style.display = "none";

            const subtitle = document.getElementById("stepSubtitle");
            if (subtitle) {
                subtitle.textContent = "Create and confirm your new password below.";
            }

            document.getElementById("passwordSection").style.display = "block";
            document.getElementById("newPassword").focus();

            ui.toast("Verification successful. Create your new password.", "success");

        } else {
            ui.toast("Invalid or expired verification code.", "error");
        }

    } catch (error) {
        console.error(error);
        ui.toast("OTP verification failed. Please try again.", "error");
    }
}

async function resetPassword() {

    if (!otpVerified) {
        ui.toast("Please verify your code before updating your password.", "error");
        return;
    }

    const email = document.getElementById("email").value.trim();
    const newPassword = document.getElementById("newPassword").value.trim();
    const confirmPassword = document.getElementById("confirmPassword").value.trim();

    if (!newPassword) {
        ui.toast("Please enter a new password.", "error");
        return;
    }

    if (newPassword.length < 6) {
        ui.toast("Password must contain at least 6 characters.", "error");
        return;
    }

    if (newPassword !== confirmPassword) {
        ui.toast("Passwords do not match.", "error");
        return;
    }

    try {

        const response = await fetch(
            "https://careerpilot-backend-ovtm.onrender.com/api/password-reset/reset-password",
            {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({ email, newPassword })
            }
        );

        const data = await response.json();

        if (data.message === "Password Reset Successful") {

            ui.toast("Password updated successfully. Redirecting to login...", "success");

            setTimeout(() => {
                window.location.href = "login.html";
            }, 2000);

        } else {
            ui.toast(data.message, "error");
        }

    } catch (error) {
        console.error(error);
        ui.toast("Failed to update password. Please try again.", "error");
    }
}