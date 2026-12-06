if(!localStorage.getItem("userId")){

    window.location.href =
    "login.html";
}
async function loadComparison(){

    try{

        const response =
        await fetch(
        "http://localhost:8080/api/ats/compare"
        );

        const scores =
        await response.json();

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

        document.getElementById(
        "comparisonTable"
        ).innerHTML = rows;

    }

    catch(error){

        console.log(error);

        ui.toast("Unable to load ATS comparison.", "error");
    }
}

async function loadBestResume(){

    try{

        const response =
        await fetch(
        "http://localhost:8080/api/ats/best-resume"
        );

        const best =
        await response.json();

        document.getElementById(
        "bestResumeId"
        ).innerHTML =
        best.resumeId;

        document.getElementById(
        "bestResumeScore"
        ).innerHTML =
        best.atsScore;

    }

    catch(error){

        console.log(error);
    }
}

loadComparison();

loadBestResume();