if(!localStorage.getItem("userId")){

    window.location.href =
    "login.html";
}
async function loadResumes(){

    try{

        const response =
        await fetch(
       `https://careerpilot-backend-ovtm.onrender.com/api/resumes/user/${localStorage.getItem("userId")}`
        );

        const resumes =
        await response.json();

        let rows = "";

        if (!resumes.length) {

            rows =
            ui.emptyState(
            "No resume uploads found.",
            4
            );
        }

        resumes.forEach(resume => {

            rows +=

            `<tr>

                <td>${resume.id}</td>

                <td>${resume.resumeName}</td>

                <td>V${resume.versionNumber}</td>

                <td>${resume.uploadedAt}</td>

            </tr>`;
        });

        document.getElementById(
        "resumeTable"
        ).innerHTML =
        rows;

    }

    catch(error){

        console.log(error);

        ui.toast(
        "Unable to load resumes.",
        "error"
        );
    }
}

async function clearResumeHistory() {
  const confirmDelete = await ui.confirmAction({
    title: "Clear Resume History?",
    message: "All resume history records will be permanently removed. This action cannot be undone.",
    confirmText: "Clear History",
    cancelText: "Keep History"
  });

  if (!confirmDelete) {
    return;
  }

  try {
    const response = await fetch(
      "https://careerpilot-backend-ovtm.onrender.com/api/resumes/history",
      {
        method: "DELETE"
      }
    );

    if (!response.ok) {
      throw new Error("Failed to clear resume history");
    }

    ui.toast("Resume history cleared successfully!", "success");
    await loadResumes();
  } catch (error) {
    console.error("CLEAR RESUME HISTORY ERROR:", error);
    ui.toast("Unable to clear resume history.", "error");
  }
}

loadResumes();