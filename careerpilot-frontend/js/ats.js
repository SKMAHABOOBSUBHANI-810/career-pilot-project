const currentUserId =
localStorage.getItem("userId");
document
.getElementById("resumeFile")
.addEventListener(
"change",
function(){

    if(this.files.length > 0){

        document.getElementById("selectedFile").textContent =
        "Selected File : " + this.files[0].name;
    }
});

async function analyzeResume(){

    const button =
    document.querySelector(
    ".recent-box button"
    );

    ui.setButtonLoading(
    button,
    true,
    "Analyzing resume"
    );

    try{

        const file =
        document.getElementById(
        "resumeFile"
        ).files[0];

        const jobDescription =
        document.getElementById(
        "jobDescription"
        ).value;

        if(!file){

            ui.toast(
            "Please select a PDF resume.",
            "error"
            );

            return;
        }

        const formData =
        new FormData();

        formData.append(
            "resume",
            file
        );

        formData.append(
            "jobDescription",
            jobDescription
        );

        formData.append(
            "userId",
            localStorage.getItem(
                "userId"
            )
        );
        const response =
        await fetch(
        "https://careerpilot-backend-ovtm.onrender.com/api/ats/upload",
        {
            method:"POST",
            body:formData
        });

        console.log(
        "Status:",
        response.status
        );

const text =
await response.text();

console.log(
"Response:",
text
);

if(!text || text.trim() === ""){

    console.error(
    "Backend returned empty response."
    );

    ui.toast(
    "Backend returned empty response.",
    "error"
    );

    return;
}

const result =
JSON.parse(text);

        console.log(
        "Result:",
        result
        );

        document.getElementById(
        "atsScore"
        ).innerHTML =
        result.atsScore + "%";

        document.getElementById(
        "predictedScore"
        ).innerHTML =
        result.predictedScore + "%";

        document.getElementById(
        "skillMatch"
        ).innerHTML =
        result.skillMatchPercentage + "%";

        document.getElementById(
        "projectScore"
        ).innerHTML =
        result.projectScore;

        document.getElementById(
        "experienceScore"
        ).innerHTML =
        result.experienceScore;

        document.getElementById(
        "achievementScore"
        ).innerHTML =
        result.achievementScore;

        document.getElementById(
        "resumeQualityScore"
        ).innerHTML =
        result.resumeQualityScore;

        document.getElementById(
        "matchedKeywords"
        ).innerHTML =
        result.matchedKeywords;

        document.getElementById(
        "missingKeywords"
        ).innerHTML =
        result.missingKeywords;

        document.getElementById(
        "strengths"
        ).innerHTML =
        result.strengths;

        document.getElementById(
        "weaknesses"
        ).innerHTML =
        result.weaknesses;

        document.getElementById(
        "recommendations"
        ).innerHTML =
        result.recommendations;

        document.getElementById(
        "feedback"
        ).innerHTML =
        result.recruiterFeedback;

        ui.toast(
        "Resume analysis completed."
        );

    }
    catch(error){

        console.log(
        "ERROR:",
        error
        );

        ui.toast(
        "Resume analysis failed.",
        "error"
        );
    }
    finally{

        ui.setButtonLoading(
        button,
        false
        );
    }
}

