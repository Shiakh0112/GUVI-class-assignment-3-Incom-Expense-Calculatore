      // ----------------------------
      // Data & state
      // ----------------------------
      let entries = JSON.parse(localStorage.getItem("entries")) || [];
      let editId = null;
      let currentFilter = "all";

      // ----------------------------
      // DOM refs
      // ----------------------------
      const entryForm = document.getElementById("entry-form");
      const resetBtn = document.getElementById("reset-btn");
      const entriesContainer = document.getElementById("entries-container");
      const submitBtn = document.getElementById("submit-btn");

      const totalIncomeEl = document.getElementById("total-income");
      const totalExpensesEl = document.getElementById("total-expenses");
      const netBalanceEl = document.getElementById("net-balance");

      const incomeBar = document.getElementById("income-bar");
      const expenseBar = document.getElementById("expense-bar");
      const balanceBar = document.getElementById("balance-bar");

      // ----------------------------
      // Page load
      // ----------------------------
      document.addEventListener("DOMContentLoaded", () => {
        renderEntries();
        updateSummary();
      });

      // ----------------------------
      // Form submit
      // ----------------------------
      entryForm.addEventListener("submit", (e) => {
        e.preventDefault();

        const description = document.getElementById("description").value.trim();
        const amount = parseFloat(document.getElementById("amount").value);
        const type = document.querySelector('input[name="type"]:checked').value;

        if (!description || isNaN(amount) || amount <= 0) {
          alert("Please enter valid description and amount.");
          return;
        }

        if (editId) {
          entries = entries.map((entry) =>
            entry.id === editId
              ? {
                  ...entry,
                  description,
                  amount,
                  type,
                  date: new Date().toISOString(),
                }
              : entry
          );
          editId = null;
          submitBtn.innerHTML = `<i class="fas fa-plus mr-2"></i>Add Entry`;
        } else {
          const newEntry = {
            id: Date.now(),
            description,
            amount,
            type,
            date: new Date().toISOString(),
          };
          entries.push(newEntry);
        }

        saveEntries();

        // 🔑 Reset filter to ALL after new entry
        document.querySelector(
          'input[name="filter"][value="all"]'
        ).checked = true;
        currentFilter = "all";

        renderEntries();
        updateSummary();

        entryForm.reset();
        document.querySelector(
          'input[name="type"][value="income"]'
        ).checked = true;
      });

      // ----------------------------
      // Clear all
      // ----------------------------
      resetBtn.addEventListener("click", () => {
        if (confirm("Clear all entries?")) {
          entries = [];
          saveEntries();
          renderEntries();
          updateSummary();
        }
      });

      // ----------------------------
      // Filter radio
      // ----------------------------
      document.querySelectorAll('input[name="filter"]').forEach((radio) => {
        radio.addEventListener("change", (e) => {
          currentFilter = e.target.value;
          renderEntries();
        });
      });

      // ----------------------------
      // Delete
      // ----------------------------
      function deleteEntry(id) {
        if (confirm("Delete this entry?")) {
          entries = entries.filter((entry) => entry.id !== id);
          saveEntries();
          renderEntries();
          updateSummary();
        }
      }

      // ----------------------------
      // Edit
      // ----------------------------
      function editEntry(id) {
        const entry = entries.find((e) => e.id === id);
        if (!entry) return;

        document.getElementById("description").value = entry.description;
        document.getElementById("amount").value = entry.amount;
        document.querySelector(
          `input[name="type"][value="${entry.type}"]`
        ).checked = true;

        editId = id;
        submitBtn.innerHTML = `<i class="fas fa-save mr-2"></i>Update Entry`;
        window.scrollTo({ top: 0, behavior: "smooth" });
      }

      // ----------------------------
      // Render entries
      // ----------------------------
      function renderEntries() {
        let filteredEntries = entries;
        if (currentFilter !== "all")
          filteredEntries = entries.filter((e) => e.type === currentFilter);

        if (filteredEntries.length === 0) {
          entriesContainer.innerHTML = `<p class="text-gray-500 text-center py-4">No entries match your filter!</p>`;
          return;
        }

        entriesContainer.innerHTML = filteredEntries
          .map(
            (entry) => `
        <div class="border rounded-lg p-4 flex justify-between items-center">
          <div>
            <h3 class="font-medium">${entry.description}</h3>
            <p class="text-sm text-gray-500">${new Date(
              entry.date
            ).toLocaleString()}</p>
          </div>
          <div class="flex items-center space-x-3">
            <span class="font-bold ${
              entry.type === "income" ? "text-green-600" : "text-red-600"
            }">
              ${entry.type === "income" ? "+" : "-"}$${entry.amount.toFixed(2)}
            </span>
            <button onclick="editEntry(${
              entry.id
            })" class="text-blue-500" title="Edit"><i class="fas fa-edit"></i></button>
            <button onclick="deleteEntry(${
              entry.id
            })" class="text-red-500" title="Delete"><i class="fas fa-trash"></i></button>
          </div>
        </div>
      `
          )
          .join("");
      }

      // ----------------------------
      // Update summary
      // ----------------------------
      function updateSummary() {
        const income = entries
          .filter((e) => e.type === "income")
          .reduce((sum, e) => sum + e.amount, 0);
        const expenses = entries
          .filter((e) => e.type === "expense")
          .reduce((sum, e) => sum + e.amount, 0);
        const balance = income - expenses;

        totalIncomeEl.textContent = `$${income.toFixed(2)}`;
        totalExpensesEl.textContent = `$${expenses.toFixed(2)}`;
        netBalanceEl.textContent = `$${balance.toFixed(2)}`;

        const max = Math.max(income, expenses, Math.abs(balance)) || 1;
        incomeBar.style.width = `${(income / max) * 100}%`;
        expenseBar.style.width = `${(expenses / max) * 100}%`;
        balanceBar.style.width = `${(Math.abs(balance) / max) * 100}%`;

        netBalanceEl.className = `text-3xl font-bold ${
          balance >= 0 ? "text-green-600" : "text-red-600"
        }`;
      }

      // ----------------------------
      // Save
      // ----------------------------
      function saveEntries() {
        localStorage.setItem("entries", JSON.stringify(entries));
      }

      window.deleteEntry = deleteEntry;
      window.editEntry = editEntry;