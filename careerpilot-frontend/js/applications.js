if(!localStorage.getItem("userId")){

    window.location.href =
    "login.html";
}
async function loadApplications() {

    try {

        const userId =
        localStorage.getItem(
        "userId"
        );

        const response =
        await fetch(
        `https://careerpilot-backend-ovtm.onrender.com/api/applications/user/${localStorage.getItem("userId")}`
        );

        if (!response.ok) {

            throw new Error(
            "Failed to fetch applications"
            );
        }

        const applications =
        await response.json();

        let rows = "";

        if (
            !applications ||
            applications.length === 0
        ) {

            rows =
            ui.emptyState(
            "No applications found.",
            5
            );
        }
        else {

            applications.forEach(
            app => {

                rows += `
                <tr>

                    <td>${app.companyName}</td>

                    <td>${app.jobRole}</td>

                    <td>
                        <span class="status-badge">
                            ${app.status}
                        </span>
                    </td>

                    <td>
                        <button
                        onclick="editApplication(${app.id}, '${app.status}')">
                            Edit
                        </button>
                    </td>

                    <td>
                        <button
                        onclick="deleteApplication(${app.id})">
                            Delete
                        </button>
                    </td>

                </tr>
                `;
            });
        }

        document.getElementById(
        "applicationTable"
        ).innerHTML =
        rows;

    }
    catch(error){

        console.error(error);

        ui.toast(
        "Unable to load applications.",
        "error"
        );
    }
}
    async function addApplication() {
  const userId = localStorage.getItem("userId");
  const companyName = document.getElementById("companyName").value;
  const jobRole = document.getElementById("jobRole").value;
  const location = document.getElementById("location").value;
  const packageOffered = document.getElementById("packageOffered").value;

  if (!companyName || !jobRole) {
    ui.toast("Please enter Company Name and Job Role.", "error");
    return;
  }

  const payload = {
    userId: userId,
    companyName: companyName,
    jobRole: jobRole,
    location: location,
    packageOffered: packageOffered,
    status: "APPLIED"
  };

  try {
    const response = await fetch("https://careerpilot-backend-ovtm.onrender.com/api/applications", {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify(payload)
    });

    if (!response.ok) {
      throw new Error("Failed to add application");
    }

    ui.toast("Application added!", "success");

    // Clear input boxes
    document.getElementById("companyName").value = "";
    document.getElementById("jobRole").value = "";
    document.getElementById("location").value = "";
    document.getElementById("packageOffered").value = "";

    loadApplications();
  } catch (error) {
    console.error(error);
    ui.toast("Unable to add application.", "error");
  }
}
async function editApplication(id, currentStatus = "APPLIED") {
  const newStatus = await ui.promptAction({
    title: "Update Application Status",
    message: "Select the new status for this application.",
    label: "Application Status",
    confirmText: "Save Changes",
    cancelText: "Cancel",
    inputValue: currentStatus,
    options: ["APPLIED", "INTERVIEW", "OFFER","SELECTED", "REJECTED"]
  });

  if (!newStatus || newStatus.trim() === "" || newStatus.trim() === currentStatus) {
    return;
  }

  try {
    const response = await fetch(`https://careerpilot-backend-ovtm.onrender.com/api/applications/${id}/status`, {
      method: "PUT",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({ status: newStatus.trim() })
    });

    const result = await response.text();

    if (!response.ok) {
      ui.toast(result || "Unable to update application.", "error");
      return;
    }

    ui.toast("Application updated successfully!", "success");
    await loadApplications();
  } catch (error) {
    console.error("EDIT APPLICATION ERROR:", error);
    ui.toast("Unable to connect to the server.", "error");
  }
}
async function deleteApplication(id) {
  const confirmDelete = await ui.confirmAction({
    title: "Delete Application?",
    message: "This application will be permanently removed. This action cannot be undone.",
    confirmText: "Delete Application",
    cancelText: "Keep Application"
  });

  if (!confirmDelete) return;

  try {
    const response = await fetch(`https://careerpilot-backend-ovtm.onrender.com/api/applications/${id}`, {
      method: "DELETE"
    });

    if (!response.ok) {
      throw new Error("Failed to delete application");
    }

    ui.toast("Application deleted!", "success");
    loadApplications();
  } catch (error) {
    console.error(error);
    ui.toast("Unable to delete application.", "error");
  }
}

loadApplications();



