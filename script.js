
let documents = JSON.parse(localStorage.getItem("documents")) || [];
let members = JSON.parse(localStorage.getItem("members")) || [];

function saveData() {
    localStorage.setItem("documents", JSON.stringify(documents));
    localStorage.setItem("members", JSON.stringify(members));
}

function showPage(page) {
    document.querySelectorAll(".page").forEach(p => {
        p.classList.remove("active");
    });

    document.getElementById(page).classList.add("active");

    document.getElementById("pageTitle").innerText =
        page.charAt(0).toUpperCase() + page.slice(1);

    renderAll();
}

function getStatus(date) {
    if (!date) return { text: "No Expiry Date", cls: "" };

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const expiry = new Date(date + "T00:00:00");
    const days = Math.ceil((expiry - today) / 86400000);

    if (days < 0) return { text: "Expired", cls: "danger" };
    if (days <= 30) return { text: "Expiring Soon", cls: "warning" };

    return { text: "Valid", cls: "" };
}

// Add document
document.getElementById("documentForm")
.addEventListener("submit", function(e) {
    e.preventDefault();

    const file = document.getElementById("docFile").files[0];

    const doc = {
        id: Date.now(),
        name: document.getElementById("docName").value,
        category: document.getElementById("docCategory").value,
        owner: document.getElementById("docOwner").value,
        expiry: document.getElementById("docExpiry").value,
        fileName: file ? file.name : ""
    };

    documents.push(doc);
    saveData();
    this.reset();
    renderAll();

    alert("Document added successfully!");
});

// Add family member
document.getElementById("familyForm")
.addEventListener("submit", function(e) {
    e.preventDefault();

    members.push({
        id: Date.now(),
        name: document.getElementById("memberName").value,
        relation: document.getElementById("memberRelation").value
    });

    saveData();
    this.reset();
    renderAll();
});

// Delete document
function deleteDocument(id) {
    documents = documents.filter(d => d.id !== id);
    saveData();
    renderAll();
}

// Delete member
function deleteMember(id) {
    members = members.filter(m => m.id !== id);
    saveData();
    renderAll();
}

// Prevent HTML injection in displayed user text
function escapeHTML(value) {
    return String(value).replace(/[&<>"']/g, char => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
    })[char]);
}

// Render documents
function renderDocuments() {
    const list = document.getElementById("documentList");

    list.innerHTML = documents.map(d => {
        const status = getStatus(d.expiry);

        return `
        <div class="document-item">
            <div>
                <strong>${escapeHTML(d.name)}</strong>
                <p>${escapeHTML(d.owner)} | ${escapeHTML(d.category)}</p>
                <small>${escapeHTML(d.fileName)}</small>
            </div>
            <span class="status ${status.cls}">
                ${status.text}
            </span>
            <button class="delete-btn"
                onclick="deleteDocument(${d.id})">Delete</button>
        </div>`;
    }).join("") || "<p>No documents uploaded yet.</p>";

    document.getElementById("recentDocuments").innerHTML =
        documents.slice(-3).reverse().map(d =>
            `<p class="document-item">📄 ${escapeHTML(d.name)}</p>`
        ).join("") || "No recent documents.";
}

// Render family
function renderFamily() {
    document.getElementById("familyList").innerHTML =
        members.map(m => `
        <div class="member-item">
            <span>👤 ${escapeHTML(m.name)} (${escapeHTML(m.relation)})</span>
            <button class="delete-btn"
                onclick="deleteMember(${m.id})">Delete</button>
        </div>`
        ).join("") || "<p>No family members added.</p>";
}

// Expiry tracker
function renderExpiry() {
    document.getElementById("expiryList").innerHTML =
        documents.filter(d => d.expiry)
        .sort((a,b) => a.expiry.localeCompare(b.expiry))
        .map(d => {
            const status = getStatus(d.expiry);

            return `
            <div class="expiry-item">
                <span>${escapeHTML(d.name)} - ${d.expiry}</span>
                <span class="status ${status.cls}">${status.text}</span>
            </div>`;
        }).join("") || "<p>No expiry dates available.</p>";
}

// Smart checklist
const requirements = {
    passport: ["Aadhaar Card", "PAN Card", "Certificate"],
    vehicle: ["Aadhaar Card", "Insurance", "Bill / Receipt"],
    education: ["Certificate", "Aadhaar Card", "Other"]
};

function generateChecklist() {
    const process = document.getElementById("process").value;
    const required = requirements[process];

    const result = required.map(item => {
        const found = documents.some(d =>
            d.category.toLowerCase() === item.toLowerCase() &&
            getStatus(d.expiry).text !== "Expired"
        );

        return `
        <div class="check-item">
            <span>${item}</span>
            <span class="status ${found ? "" : "danger"}">
                ${found ? "Available" : "Missing"}
            </span>
        </div>`;
    }).join("");

    document.getElementById("checklistResult").innerHTML =
        "<h3>Required Documents</h3>" + result;
}

// Dashboard counts
function renderDashboard() {
    document.getElementById("totalCount").innerText =
        documents.length;

    document.getElementById("expiringCount").innerText =
        documents.filter(d =>
            getStatus(d.expiry).text === "Expiring Soon"
        ).length;

    document.getElementById("expiredCount").innerText =
        documents.filter(d =>
            getStatus(d.expiry).text === "Expired"
        ).length;

    document.getElementById("familyCount").innerText =
        members.length;
}

function renderAll() {
    renderDocuments();
    renderFamily();
    renderExpiry();
    renderDashboard();
}

// Clear demo data
function clearData() {
    if (confirm("Delete all saved demo data?")) {
        documents = [];
        members = [];
        saveData();
        renderAll();
    }
}

renderAll();
