
const response = await fetch("http://127.0.0.1:8000/expenses/1795253895204", {
    method: "DELETE"
});

console.log("Status:", response.status);
console.log("Response:", await response.json());

