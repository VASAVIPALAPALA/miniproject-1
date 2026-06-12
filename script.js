let expenses = [];
let currentId = 1;
let undoStack = [];
let chart = null;

const synth = window.speechSynthesis;

/* =========================
   ADD TRANSACTION
========================= */
function addtransactions() {

    const title = document.getElementById("title").value.trim();
    const amount = Number(document.getElementById("amount").value);
    const category = document.getElementById("category").value;
    const date = document.getElementById("date").value;

    const receiptImg = document.getElementById("preview");
    const receipt = receiptImg.src || "";

    if (!title || amount <= 0 || !date) {
        alert("Please fill all fields correctly");
        return;
    }

    expenses.push({
        id: currentId++,
        title,
        amount,
        category,
        date,
        receipt
    });

    saveData();
    renderTable(expenses);
    updateDashboard();
    updateChart();

    document.getElementById("title").value = "";
    document.getElementById("amount").value = "";
    document.getElementById("date").value = "";
    document.getElementById("preview").src = "";
}

/* =========================
   TABLE
========================= */
function renderTable(data) {

    const table = document.getElementById("expenseTable");

    table.innerHTML = "";

    data.forEach(exp => {

        table.innerHTML += `
        <tr>
            <td>${exp.id}</td>
            <td>${exp.title}</td>
            <td>₹${exp.amount}</td>
            <td>${exp.category}</td>
            <td>${exp.date}</td>

            <td>
                ${
                    exp.receipt
                    ? `<img src="${exp.receipt}" width="60">`
                    : "-"
                }
            </td>

            <td>
                <button onclick="deleteExpense(${exp.id})">
                    Delete
                </button>
            </td>
        </tr>
        `;
    });
}

/* =========================
   DELETE
========================= */
function deleteExpense(id) {

    const index =
        expenses.findIndex(
            e => e.id === id
        );

    if (index === -1) return;

    undoStack.push(expenses[index]);

    expenses.splice(index, 1);

    saveData();
    renderTable(expenses);
    updateDashboard();
    updateChart();
}

/* =========================
   UNDO
========================= */
function undoDelete() {

    if (undoStack.length === 0) {
        alert("Nothing to Undo");
        return;
    }

    expenses.push(undoStack.pop());

    saveData();
    renderTable(expenses);
    updateDashboard();
    updateChart();
}

/* =========================
   SEARCH
========================= */
function searchExpense() {

    const key =
        document
        .getElementById("search")
        .value
        .toLowerCase();

    const filtered =
        expenses.filter(exp =>
            exp.title
            .toLowerCase()
            .includes(key)
        );

    renderTable(filtered);
}

/* =========================
   FILTER
========================= */
function filterExpense() {

    const cat =
        document
        .getElementById("filter")
        .value;

    if (cat === "All") {
        renderTable(expenses);
        return;
    }

    renderTable(
        expenses.filter(
            e => e.category === cat
        )
    );
}

/* =========================
   DASHBOARD
========================= */
function updateDashboard() {

    let totalExpense = 0;
    let totalIncome = 0;

    expenses.forEach(exp => {

        if (exp.category === "Income") {
            totalIncome += exp.amount;
        } else {
            totalExpense += exp.amount;
        }
    });

    document.getElementById(
        "totalExpense"
    ).innerText =
        "₹" + totalExpense;

    document.getElementById(
        "transactions"
    ).innerText =
        expenses.length;

    document.getElementById(
        "Income"
    ).innerText =
        "₹" + totalIncome;
}

/* =========================
   RECEIPT PREVIEW
========================= */
document
.getElementById("receipt")
.addEventListener("change", e => {

    const file =
        e.target.files[0];

    if (!file) return;

    document.getElementById(
        "preview"
    ).src =
        URL.createObjectURL(file);
});

/* =========================
   OCR SCAN
========================= */
async function scanReceipt() {

    const file =
        document
        .getElementById("receipt")
        .files[0];

    if (!file) {
        alert("Upload receipt first");
        return;
    }

    alert("Scanning receipt...");

    try {

        const result =
            await Tesseract.recognize(
                file,
                "eng"
            );

        alert(result.data.text);

    } catch (err) {

        console.error(err);

        alert(
            "Unable to scan receipt"
        );
    }
}

/* =========================
   SPEAK DASHBOARD
========================= */
function speakDashboard() {

    const totalExpense =
        document.getElementById(
            "totalExpense"
        ).innerText;

    const transactions =
        document.getElementById(
            "transactions"
        ).innerText;

    const income =
        document.getElementById(
            "Income"
        ).innerText;

    const summary =
        `Total expense is ${totalExpense}.
         Total transactions are ${transactions}.
         Income is ${income}.`;

    const utter =
        new SpeechSynthesisUtterance(
            summary
        );

    utter.onend = () => {
        speakTable();
    };

    synth.speak(utter);
}

/* =========================
   SPEAK TABLE
========================= */
function speakTable() {

    const rows =
        document.querySelectorAll(
            "#expenseTable tr"
        );

    if (rows.length === 0) {

        synth.speak(
            new SpeechSynthesisUtterance(
                "No expense records found"
            )
        );

        return;
    }

    let i = 0;

    function speakNext() {

        if (i >= rows.length) return;

        const row = rows[i];

        const title =
            row.cells[1].innerText;

        const amount =
            row.cells[2].innerText;

        const category =
            row.cells[3].innerText;

        const date =
            row.cells[4].innerText;

        const text =
            `Expense ${i + 1},
             ${title},
             amount ${amount},
             category ${category},
             date ${date}`;

        const utter =
            new SpeechSynthesisUtterance(
                text
            );

        utter.onend = () => {
            i++;
            speakNext();
        };

        synth.speak(utter);
    }

    speakNext();
}

/* =========================
   STOP SPEECH
========================= */
function stopSpeech() {
    synth.cancel();
}

/* =========================
   CSV EXPORT
========================= */
function exportCSV() {

    let csv =
        "ID,Title,Amount,Category,Date\n";

    expenses.forEach(e => {

        csv +=
            `${e.id},${e.title},${e.amount},${e.category},${e.date}\n`;
    });

    const blob =
        new Blob(
            [csv],
            { type: "text/csv" }
        );

    const link =
        document.createElement("a");

    link.href =
        URL.createObjectURL(blob);

    link.download =
        "expenses.csv";

    link.click();
}

/* =========================
   THEME
========================= */
function toggleTheme() {

    document.body.classList.toggle(
        "light"
    );
}

/* =========================
   STORAGE
========================= */
function saveData() {

    localStorage.setItem(
        "expenses",
        JSON.stringify(expenses)
    );
}

function loadData() {

    const data =
        localStorage.getItem(
            "expenses"
        );

    if (!data) return;

    expenses =
        JSON.parse(data);

    if (expenses.length > 0) {

        currentId =
            Math.max(
                ...expenses.map(
                    e => e.id
                )
            ) + 1;
    }

    renderTable(expenses);
    updateDashboard();
}

/* =========================
   CHART
========================= */
function initializeChart() {

    const ctx =
        document.getElementById(
            "expenseChart"
        );

    chart = new Chart(ctx, {

        type: "pie",

        data: {
            labels: [],
            datasets: [{
                data: [],
                backgroundColor: [
                    "#38bdf8",
                    "#22c55e",
                    "#f59e0b",
                    "#ef4444",
                    "#8b5cf6"
                ]
            }]
        }
    });

    updateChart();
}

function updateChart() {

    if (!chart) return;

    let data = {};

    expenses.forEach(exp => {

        data[exp.category] =
            (data[exp.category] || 0)
            + exp.amount;
    });

    chart.data.labels =
        Object.keys(data);

    chart.data.datasets[0].data =
        Object.values(data);

    chart.update();
}

/* =========================
   PAGE LOAD
========================= */
window.onload = function () {

    loadData();

    initializeChart();

    renderTable(expenses);

    updateDashboard();
};