// Import Firebase Authentication methods
import { getAuth, signInWithEmailAndPassword } from "https://www.gstatic.com/firebasejs/9.6.1/firebase-auth.js";
import { getDatabase, ref, get } from "https://www.gstatic.com/firebasejs/9.6.1/firebase-database.js";

// Get the form and inputs
const form = document.getElementById("loginForm");
const usernameInput = document.getElementById("username");
const passwordInput = document.getElementById("password");
const errorMessage = document.getElementById("error-message");
console.log(usernameInput); // Debugging line
console.log(passwordInput); // Debugging line


// Initialize Firebase Authentication
const auth = getAuth();
const db = getDatabase();

// Add event listener for form submission
form.addEventListener("submit", function (event) {
    event.preventDefault(); // Prevent normal form submission
    
    const username = usernameInput.value.trim();
    const password = passwordInput.value.trim();

    if (username && password) {
        // Check if user exists in Firebase Database
        const userRef = ref(db, 'users/' + username);

        get(userRef).then((snapshot) => {
            if (snapshot.exists()) {
                const userData = snapshot.val();
                if (userData.password === password) {
                    // Successful login
                    errorMessage.textContent = ""; // Clear error message
                    redirectToDashboard(username);
                } else {
                    // Incorrect password
                    errorMessage.textContent = "Incorrect password!";
                }
            } else {
                // User does not exist
                errorMessage.textContent = "User not found!";
            }
        }).catch((error) => {
            console.error("Error fetching data: ", error);
            errorMessage.textContent = "An error occurred. Please try again.";
        });
    } else {
        errorMessage.textContent = "Please fill in both fields!";
    }
});

// Redirect the user to their dashboard or next page
function redirectToDashboard(username) {
    // Here, you can modify the path as per your app structure
    window.location.href = `dashboard.html?user=${username}`;
}
