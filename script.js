import { db } from "./firebase-config.js";
import { doc, getDoc } from "https://www.gstatic.com/firebasejs/11.6.0/firebase-firestore.js";

document.getElementById("loginForm").addEventListener("submit", async function(event) {
    event.preventDefault();

    const teamID = document.getElementById("username").value.trim();
    const password = document.getElementById("password").value.trim();
    const errorMessage = document.getElementById("error-message");

    console.log("Team ID:", teamID); // Debugging line
    console.log("Password:", password); // Debugging line

    // Get team document from Firestore
    const teamDoc = await getDoc(doc(db, "teams", teamID));

    if (teamDoc.exists()) {
        const teamData = teamDoc.data();
        console.log("Team Data:", teamData); // Debugging line
        if (teamData.password === password) {
            console.log("Password matched! Redirecting..."); // Debugging line
            // Redirect to the team's clue page
            window.location.href = `dashboard.html?team=${teamID}`;
        } else {
            errorMessage.textContent = "❌ Incorrect password!";
            console.log("Incorrect password!"); // Debugging line
        }
    } else {
        errorMessage.textContent = "❌ Team ID not found!";
        console.log("Team ID not found!"); // Debugging line
    }
});
