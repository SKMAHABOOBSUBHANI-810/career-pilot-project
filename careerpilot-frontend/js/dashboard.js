if(!localStorage.getItem("userId")){

    window.location.href =
    "login.html";
}
async function loadHistory() {

    try {

        const response =
        await fetch(
        "https://careerpilot-backend-ovtm.onrender.com/api/ats/history"
        );

        const history =
        await response.json();

        console.log("ATS History:", history);

        let rows = "";

        if (!history.length) {

            rows =
            ui.emptyState(
            "No ATS analysis history available.",
            6
            );

            document.getElementById(
            "historyTable"
            ).innerHTML = rows;

            return;
        }

        history.forEach(item => {

            rows += `

            <tr>

                <td>${item.id}</td>

                <td>${item.resumeId}</td>

                <td>

                    <span class="score-badge">
                        ${item.atsScore}
                    </span>

                </td>

                <td>${item.matchedKeywords}</td>

                <td>${item.missingKeywords}</td>

                <td>${item.recruiterFeedback}</td>

            </tr>

            `;
        });

       const historyTable = document.getElementById("historyTable");
if (historyTable) {
  historyTable.innerHTML = rows;
}
       

    }
    catch(error) {

        console.log(error);

        ui.toast(
        "Unable to load ATS history.",
        "error"
        );
    }
}

async function clearAtsHistory() {

    const confirmDelete =
    await ui.confirmAction({

        title:
        "Clear ATS History?",

        message:
        "All ATS history records will be permanently removed. This action cannot be undone.",

        confirmText:
        "Clear History",

        cancelText:
        "Keep History"
    });

    if (!confirmDelete) {
        return;
    }

    try {

        const response =
        await fetch(
        "https://careerpilot-backend-ovtm.onrender.com/api/ats/history",
        {
            method: "DELETE"
        });

        const result =
        await response.text();

        if (!response.ok) {

            ui.toast(
                result ||
                "Unable to clear ATS history.",
                "error"
            );

            return;
        }

        ui.toast(
            "ATS History Cleared Successfully"
        );

        loadHistory();

    }
    catch(error) {

        ui.toast(
            "Unable to connect to the server.",
            "error"
        );
    }
}

loadHistory();
async function loadDashboard() {
  const userId = localStorage.getItem("userId");

  if (!userId) {
    window.location.href = "login.html";
    return;
  }

  try {
    const response = await fetch(
      `https://careerpilot-backend-ovtm.onrender.com/api/dashboard/user/${userId}`
    );

    if (!response.ok) {
      throw new Error("Failed to load dashboard");
    }

    const data = await response.json();

    document.getElementById("applications").innerHTML =
      data.totalApplications ?? 0;

    document.getElementById("interviews").innerHTML =
      data.totalInterviews ?? 0;

    document.getElementById("selected").innerHTML =
      data.selectedApplications ?? 0;

    const score = data.averageAtsScore ?? 0;
    document.getElementById("atsScore").innerHTML = score + "%";

    const atsCircle = document.getElementById("atsCircle");
    if (atsCircle) {
      atsCircle.innerHTML = score + "%";
      atsCircle.style.background = `
        conic-gradient(
          #06b6d4 0% ${score}%,
          #334155 ${score}% 100%
        )
      `;
    }

    const email = localStorage.getItem("userEmail");
    const welcomeUser = document.getElementById("welcomeUser");

    if (welcomeUser) {
      welcomeUser.innerHTML = `
        <h3>Welcome Back 👋</h3>
        <p>${email || "CareerPilot User"}</p>
        <small>Career Growth Starts Here</small>
      `;
    }

    await loadRecentApplications(userId);
  } catch (error) {
    console.log(error);
    ui.toast("Unable to load dashboard.", "error");
  }
}

async function loadRecentApplications(userId) {
  const tbody = document.getElementById("recentApplicationsTable");
  if (!tbody) return;

  try {
    const res = await fetch(
      `https://careerpilot-backend-ovtm.onrender.com/api/applications/user/${userId}`
    );

    if (!res.ok) return;

    const apps = await res.json();

    if (!apps || apps.length === 0) {
      tbody.innerHTML = `<tr><td colspan="3">No recent applications yet.</td></tr>`;
      return;
    }

    const recentApps = apps.slice(-5).reverse();
    tbody.innerHTML = recentApps
      .map(
        (app) => `
        <tr>
          <td>${app.companyName}</td>
          <td>${app.jobRole}</td>
          <td><span class="status-badge">${app.status}</span></td>
        </tr>
      `
      )
      .join("");
  } catch (err) {
    console.log(err);
  }
}

loadDashboard();