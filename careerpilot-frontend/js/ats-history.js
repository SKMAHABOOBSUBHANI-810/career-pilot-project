if (!localStorage.getItem("userId")) {

    window.location.href =
    "login.html";
}

async function loadHistory() {

    const table =
    document.getElementById(
        "historyTable"
    );

    if (!table) {
        return;
    }

    try {

        const response =
        await fetch(
        "http://localhost:8080/api/ats/history"
        );

        if (!response.ok) {

            throw new Error(
                "Failed to load ATS history"
            );
        }

        const history =
        await response.json();

        console.log(
            "ATS History:",
            history
        );

        let rows = "";

        if (!history.length) {

            rows =
            ui.emptyState(
            "No ATS analysis history available.",
            6
            );

            table.innerHTML =
            rows;

            return;
        }

        history.forEach(item => {

            rows += `
            <tr>

                <td>
                    ${item.id}
                </td>

                <td>
                    ${item.resumeId}
                </td>

                <td>
                    <span class="score-badge">
                        ${item.atsScore}
                    </span>
                </td>

                <td>
                    ${item.matchedKeywords}
                </td>

                <td>
                    ${item.missingKeywords}
                </td>

                <td>
                    ${item.recruiterFeedback}
                </td>

            </tr>
            `;
        });

        table.innerHTML =
        rows;
    }
    catch(error) {

        console.error(error);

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
        "http://localhost:8080/api/ats/history",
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

        console.error(error);

        ui.toast(
            "Unable to connect to the server.",
            "error"
        );
    }
}

document.addEventListener(
    "DOMContentLoaded",
    () => {

        if (
            document.getElementById(
                "historyTable"
            )
        ) {

            loadHistory();
        }
    }
);