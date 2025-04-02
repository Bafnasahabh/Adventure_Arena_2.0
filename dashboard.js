import { db } from "./firebase-config.js";
import { doc, getDoc, updateDoc } from "https://www.gstatic.com/firebasejs/11.6.0/firebase-firestore.js";

// Get team ID from URL
const urlParams = new URLSearchParams(window.location.search);
const teamID = urlParams.get("team");

// Elements
const teamInfo = document.getElementById("team-info");
const clueText = document.getElementById("clue-text");
const answerInput = document.getElementById("answer-input");
const submitButton = document.getElementById("submit-answer");
const feedback = document.getElementById("feedback");

// Fetch team data
async function fetchTeamData() {
    if (!teamID) {
        clueText.innerText = "Error: No team ID found!";
        return;
    }

    const teamRef = doc(db, "teams", teamID);
    const teamDoc = await getDoc(teamRef);

    if (teamDoc.exists()) {
        const teamData = teamDoc.data();
        teamInfo.innerText = `Welcome, Team ${teamID}!`;

        let currentClue = teamData.currentClue || 1;
        showClue(currentClue, teamData);
    } else {
        clueText.innerText = "Error: Team data not found!";
    }
}

// Show Clue
function showClue(clueNumber, teamData) {
    if (clueNumber > 6) {
        clueText.innerText = "🎉 Congratulations! You have completed the Treasure Hunt!";
        answerInput.style.display = "none";
        submitButton.style.display = "none";
        return;
    }

    clueText.innerText = `Clue ${clueNumber}: ${teamData[`clue${clueNumber}`]}`;
}

// Check Answer
async function checkAnswer() {
    const teamRef = doc(db, "teams", teamID);
    const teamDoc = await getDoc(teamRef);

    if (teamDoc.exists()) {
        const teamData = teamDoc.data();
        let currentClue = teamData.currentClue || 1;
        let correctAnswer = teamData[`answer${currentClue}`].toLowerCase();
        let userAnswer = answerInput.value.trim().toLowerCase();

        if (userAnswer === correctAnswer) {
            feedback.innerText = "✅ Correct! Unlocking next clue...";
            await updateDoc(teamRef, { currentClue: currentClue + 1 });
            answerInput.value = "";
            setTimeout(() => fetchTeamData(), 1000);
        } else {
            feedback.innerText = "❌ Incorrect answer. Try again!";
        }
    }
}

// Event Listener for Answer Submission
submitButton.addEventListener("click", checkAnswer);

// Fetch team data on load
fetchTeamData();
