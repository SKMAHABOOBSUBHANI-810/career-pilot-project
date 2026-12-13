if (!localStorage.getItem("userId")) {
  window.location.href = "login.html";
}

async function scheduleInterview() {
  const companyName = document.getElementById("companyName").value.trim();
  const roundName = document.getElementById("roundName").value.trim();
  const interviewDate = document.getElementById("interviewDate").value;
  const interviewTime = document.getElementById("interviewTime").value;
  const meetingLink = document.getElementById("meetingLink").value.trim();

  if (
    !companyName ||
    !roundName ||
    !interviewDate ||
    !interviewTime ||
    !meetingLink
  ) {
    ui.toast("Please fill all interview fields.", "error");
    return;
  }

  const interview = {
    userId: Number(localStorage.getItem("userId")),
    companyName,
    roundName,
    interviewDate,
    interviewTime,
    meetingLink,
    status: "Scheduled",
    feedback: ""
  };

  try {
    const response = await fetch("https://careerpilot-backend-ovtm.onrender.com/api/interviews", {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify(interview)
    });

    const result = await response.text();

    if (!response.ok) {
      ui.toast(result || "Unable to schedule interview.", "error");
      return;
    }

    ui.toast("Interview scheduled successfully.");
    await loadInterviews();
  } catch (error) {
    console.error(error);
    ui.toast("Unable to connect to the server.", "error");
  }
}

async function loadInterviews() {
  try {
    const response = await fetch(
      `https://careerpilot-backend-ovtm.onrender.com/api/interviews/user/${localStorage.getItem("userId")}`
    );

    if (!response.ok) {
      throw new Error("Failed to fetch interviews");
    }

    const interviews = await response.json();
    let rows = "";

    if (!interviews || interviews.length === 0) {
      rows = ui.emptyState("No interviews scheduled.", 6);
    } else {
      interviews.forEach((interview) => {
        rows += `
          <tr>
            <td>${interview.companyName}</td>
            <td>${interview.roundName}</td>
            <td>${interview.interviewDate}</td>
            <td>${interview.status}</td>
            <td>
              <button onclick="editInterview(${interview.id},'${interview.status}')">
                Edit
              </button>
            </td>
            <td>
              <button onclick="deleteInterview(${interview.id})">
                Delete
              </button>
            </td>
          </tr>
        `;
      });
    }

    document.getElementById("interviewTable").innerHTML = rows;
  } catch (error) {
    console.error("LOAD INTERVIEW ERROR:", error);
    ui.toast("Unable to connect to the server.", "error");
  }
}

async function editInterview(id, currentStatus) {
  const newStatus = await ui.promptAction({
    title: "Update interview status",
    message: "Select the new status for this interview.",
    label: "Interview status",
    confirmText: "Save Changes",
    cancelText: "Cancel",
    inputValue: currentStatus,
    options: [
      "Scheduled",
      "Completed",
      "Cancelled",
      "Rescheduled",
      "Selected",
      "Rejected"
    ]
  });

  if (
    !newStatus ||
    newStatus.trim() === "" ||
    newStatus.trim() === currentStatus
  ) {
    return;
  }

  try {
    const response = await fetch(
      `https://careerpilot-backend-ovtm.onrender.com/api/interviews/${id}/status`,
      {
        method: "PUT",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({ status: newStatus.trim() })
      }
    );

    const result = await response.text();

    if (!response.ok) {
      ui.toast(result || "Unable to update interview.", "error");
      return;
    }

    ui.toast("Interview updated successfully.");
    await loadInterviews();
  } catch (error) {
    console.error("EDIT INTERVIEW ERROR:", error);
    ui.toast("Unable to connect to the server.", "error");
  }
}

async function deleteInterview(id) {
  const confirmDelete = await ui.confirmAction({
    title: "Delete interview?",
    message:
      "This interview will be removed from your list. This action cannot be undone.",
    confirmText: "Delete",
    cancelText: "Keep Interview"
  });

  if (!confirmDelete) {
    return;
  }

  try {
    const response = await fetch(`https://careerpilot-backend-ovtm.onrender.com/api/interviews/${id}`, {
      method: "DELETE"
    });

    const result = await response.text();

    if (!response.ok) {
      ui.toast(result || "Unable to delete interview.", "error");
      return;
    }

    ui.toast("Interview deleted successfully.");
    await loadInterviews();
  } catch (error) {
    console.error("DELETE INTERVIEW ERROR:", error);
    ui.toast("Unable to connect to the server.", "error");
  }
}

loadInterviews();