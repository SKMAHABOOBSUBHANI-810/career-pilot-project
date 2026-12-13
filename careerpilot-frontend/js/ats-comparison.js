if (!localStorage.getItem("userId")) {
    window.location.href = "login.html";
}

async function loadComparison() {
    const userId = localStorage.getItem("userId");
    if (!userId) {
        return;
    }

    try {
        const response = await fetch(
            `https://careerpilot-backend-ovtm.onrender.com/api/ats/compare?userId=${encodeURIComponent(userId)}`
        );

        if (!response.ok) {
            throw new Error("Failed to load ATS comparison");
        }

        const scores = await response.json();

        let rows = "";
        if (!scores.length) {
            rows = ui.emptyState("No resume scores available for comparison.", 2);
        }

        scores.forEach(item => {
            rows += `
            <tr>
                <td>${ui.escapeHtml(item.resumeId)}</td>
                <td>
                    <span class="score-badge">
                        ${ui.escapeHtml(item.atsScore)}
                    </span>
                </td>
            </tr>
            `;
        });

        document.getElementById("comparisonTable").innerHTML = rows;
    }
    catch (error) {
        console.log(error);
        ui.toast("Unable to load ATS comparison.", "error");
    }
}

async function loadBestResume() {
    const userId = localStorage.getItem("userId");
    if (!userId) {
        return;
    }

    try {
        const response = await fetch(
            `https://careerpilot-backend-ovtm.onrender.com/api/ats/best-resume?userId=${encodeURIComponent(userId)}`
        );

        if (!response.ok) {
            throw new Error("Failed to load best resume");
        }

        const best = await response.json();

        document.getElementById("bestResumeId").innerHTML =
            best.resumeId || "-";

        document.getElementById("bestResumeScore").innerHTML =
            best.atsScore || "0";
    }
    catch (error) {
        console.log(error);
    }
}

loadComparison();
loadBestResume();