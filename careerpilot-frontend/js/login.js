async function login() {
  console.log("Login function called");

  try {
    const email = document.getElementById("email").value.trim();
    const password = document.getElementById("password").value.trim();

    if (!email || !password) {
      ui.toast("Please enter both email and password.", "error");
      return;
    }

    const response = await fetch("http://localhost:8080/api/auth/login", {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        email,
        password
      })
    });

    if (!response.ok) {
      const errorText = await response.text();
      ui.toast(errorText || "Wrong email or password. Login failed.", "error");
      return;
    }

    const user = await response.json();

    if (!user || !user.id) {
      ui.toast("Wrong email or password. Login failed.", "error");
      return;
    }

    localStorage.setItem("userId", user.id);
    localStorage.setItem("userName", user.fullName);
    localStorage.setItem("userEmail", user.email);

    // Small popup + automatic redirect to dashboard after 1.2 seconds
    ui.toast("Login successful! Redirecting to dashboard...", "success");

    setTimeout(() => {
      window.location.href = "dashboard.html";
    }, 1200);
  } catch (error) {
    console.error("LOGIN ERROR:", error);
    ui.toast("Login failed. Unable to connect to the server.", "error");
  }
}