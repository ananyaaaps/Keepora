
// Get registered users from localStorage
let users = JSON.parse(localStorage.getItem("keeporaUsers")) || [];

// Add default demo account if it does not exist
const demoExists = users.some(
    user => user.email === "admin@keepora.com"
);

if (!demoExists) {
    users.push({
        name: "Admin",
        email: "admin@keepora.com",
        password: "123456"
    });

    localStorage.setItem("keeporaUsers", JSON.stringify(users));
}

// Toggle password visibility
function togglePassword(id) {
    const field = document.getElementById(id);

    if (field) {
        field.type =
            field.type === "password" ? "text" : "password";
    }
}

// Redirect already logged-in users
const currentPage = window.location.pathname.split("/").pop();

if (
    (currentPage === "login.html" ||
     currentPage === "register.html") &&
    sessionStorage.getItem("keeporaLoggedIn") === "true"
) {
    window.location.replace("index.html");
}

// LOGIN FUNCTIONALITY
const loginForm = document.getElementById("loginForm");

if (loginForm) {
    loginForm.addEventListener("submit", function(e) {
        e.preventDefault();

        const email = document.getElementById("email")
            .value.trim().toLowerCase();

        const password = document.getElementById("password")
            .value;

        const error = document.getElementById("errorMessage");

        users = JSON.parse(
            localStorage.getItem("keeporaUsers")
        ) || [];

        const account = users.find(user =>
            user.email === email &&
            user.password === password
        );

        if (account) {
            sessionStorage.setItem("keeporaLoggedIn", "true");
            sessionStorage.setItem("keeporaUser", account.name);

            window.location.replace("index.html");
        } else {
            error.innerText =
                "Invalid email or password. Please try again.";
        }
    });
}

// REGISTRATION FUNCTIONALITY
const registerForm = document.getElementById("registerForm");

if (registerForm) {
    registerForm.addEventListener("submit", function(e) {
        e.preventDefault();

        const name = document.getElementById("name")
            .value.trim();

        const email = document.getElementById("email")
            .value.trim().toLowerCase();

        const password = document.getElementById("password")
            .value;

        const confirmPassword =
            document.getElementById("confirmPassword").value;

        const error = document.getElementById("errorMessage");

        users = JSON.parse(
            localStorage.getItem("keeporaUsers")
        ) || [];

        error.innerText = "";

        if (name.length < 2) {
            error.innerText = "Please enter your full name.";
            return;
        }

        if (password.length < 6) {
            error.innerText =
                "Password must contain at least 6 characters.";
            return;
        }

        if (password !== confirmPassword) {
            error.innerText = "Passwords do not match!";
            return;
        }

        const existingUser = users.some(
            user => user.email === email
        );

        if (existingUser) {
            error.innerText =
                "This email is already registered!";
            return;
        }

        const newUser = {
            name: name,
            email: email,
            password: password
        };

        users.push(newUser);

        localStorage.setItem(
            "keeporaUsers",
            JSON.stringify(users)
        );

        alert("Registration successful! Please login.");

        window.location.replace("login.html");
    });
}

// PROTECT DASHBOARD
if (currentPage === "index.html" || currentPage === "") {
    if (sessionStorage.getItem("keeporaLoggedIn") !== "true") {
        window.location.replace("login.html");
    }
}

// LOGOUT FUNCTION
function logout() {
    sessionStorage.removeItem("keeporaLoggedIn");
    sessionStorage.removeItem("keeporaUser");

    window.location.replace("login.html");
}
