
const loginForm = document.getElementById("loginForm");
const passwordInput = document.getElementById("password");
const togglePassword = document.getElementById("togglePassword");
const message = document.getElementById("message");

togglePassword.addEventListener("click", () => {
    if (passwordInput.type === "password") {
        passwordInput.type = "text";
        togglePassword.textContent = "Hide";
    } else {
        passwordInput.type = "password";
        togglePassword.textContent = "Show";
    }
});

loginForm.addEventListener("submit", (event) => {
    event.preventDefault();

    const email = document.getElementById("email").value.trim().toLowerCase();
    const password = passwordInput.value;

    const savedUser = JSON.parse(
        localStorage.getItem("expenseFlowUser") || "null"
    );

    if (!savedUser) {
        message.textContent = "Please create an account first.";
        return;
    }

    if (
        email === savedUser.email.toLowerCase() &&
        password === savedUser.password
    ) {
        localStorage.setItem("expenseFlowLoggedIn", "true");

        message.style.color = "green";
        message.textContent = "Login successful!";

        setTimeout(() => {
            window.location.href = "index.html";
        }, 500);

    } else {
        message.style.color = "red";
        message.textContent = "Invalid email or password.";
    }
});
