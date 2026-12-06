async function logout() {
  const confirmLogout = await ui.confirmAction({
    title: "Log Out of CareerPilot AI?",
    message: "Are you sure you want to log out? You will need to sign in again to access your dashboard.",
    confirmText: "Log Out",
    cancelText: "Stay Logged In"
  });

  if (!confirmLogout) {
    return;
  }

  localStorage.clear();
  ui.toast("Logged out successfully.");

  setTimeout(() => {
    window.location.href = "login.html";
  }, 700);
}