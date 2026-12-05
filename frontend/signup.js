
const signupForm = document.getElementById("signupForm");

signupForm.addEventListener("submit", (event) => {
    event.preventDefault();

    const name = document.getElementById("name").value.trim();
    const email = document.getElementById("email").value.trim();
    const password = document.getElementById("password").value;
    const confirmPassword =
        document.getElementById("confirmPassword").value;

    const message = document.getElementById("message");

    if (password.length < 8) {
        message.textContent = "Password must contain at least 8 characters.";
        return;
    }

    if (password !== confirmPassword) {
        message.textContent = "Passwords do not match.";
        return;
    }

    const existingUser = JSON.parse(
        localStorage.getItem("expenseFlowUser")
    );

    if (existingUser && existingUser.email === email) {
        message.textContent = "This email is already registered.";
        return;
    }

    const user = {
        name: name,
        email: email,
        password: password
    };

    localStorage.setItem(
        "expenseFlowUser",
        JSON.stringify(user)
    );

    message.style.color = "green";
    message.textContent = "Account created successfully!";

    setTimeout(() => {
        window.location.href = "login.html";
    }, 1000);
});
