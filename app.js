
// Load saved data from LocalStorage
let books = JSON.parse(localStorage.getItem("books")) || [];
let issuedBooks = JSON.parse(localStorage.getItem("issuedBooks")) || [];

// Save data
function saveData() {
    localStorage.setItem("books", JSON.stringify(books));
    localStorage.setItem("issuedBooks", JSON.stringify(issuedBooks));
}

// Safe text display
function safeText(value) {
    return String(value).replace(/[&<>"']/g, function(char) {
        return {
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#39;"
        }[char];
    });
}

// Add New Book
document.getElementById("bookForm").addEventListener("submit", function(e) {
    e.preventDefault();

    const book = {
        id: Date.now(),
        name: document.getElementById("bookName").value.trim(),
        author: document.getElementById("author").value.trim(),
        category: document.getElementById("category").value.trim(),
        quantity: Number(document.getElementById("quantity").value)
    };

    if (!book.name || !book.author || !book.category ||
        !Number.isInteger(book.quantity) || book.quantity < 1) {
        alert("Please enter valid book information.");
        return;
    }

    books.push(book);

    saveData();
    this.reset();
    displayBooks();

    alert("Book Added Successfully!");
});

// Display Books
function displayBooks() {
    const table = document.getElementById("bookTable");
    const search = document.getElementById("search").value.toLowerCase();

    table.innerHTML = "";

    const filteredBooks = books.filter(book =>
        book.name.toLowerCase().includes(search) ||
        book.author.toLowerCase().includes(search)
    );

    filteredBooks.forEach(book => {
        const row = document.createElement("tr");

        row.innerHTML = `
            <td>${book.id}</td>
            <td>${safeText(book.name)}</td>
            <td>${safeText(book.author)}</td>
            <td>${safeText(book.category)}</td>
            <td>${book.quantity}</td>
            <td>
                <button class="delete-btn"
                    onclick="deleteBook(${book.id})">
                    Delete
                </button>
            </td>
        `;

        table.appendChild(row);
    });

    updateDashboard();
    updateBookOptions();
    displayIssuedBooks();
}

// Delete Book
function deleteBook(id) {
    const hasIssue = issuedBooks.some(item => item.bookId === id);

    if (hasIssue) {
        alert("This book is currently issued. Return it first.");
        return;
    }

    if (confirm("Are you sure you want to delete this book?")) {
        books = books.filter(book => book.id !== id);

        saveData();
        displayBooks();
    }
}

// Search Book
document.getElementById("search").addEventListener("input", displayBooks);

// Update Dashboard
function updateDashboard() {
    const total = books.reduce((sum, book) => sum + book.quantity, 0);
    const borrowed = issuedBooks.length;
    const available = total - borrowed;

    document.getElementById("totalBooks").textContent = total;
    document.getElementById("availableBooks").textContent = available;
    document.getElementById("borrowedBooks").textContent = borrowed;
}

// Update Book Dropdown
function updateBookOptions() {
    const select = document.getElementById("issueBook");
    const previousValue = select.value;

    select.innerHTML = '<option value="">Select Book</option>';

    books.forEach(book => {
        if (book.quantity > 0) {
            const option = document.createElement("option");

            option.value = book.id;
            option.textContent = book.name;

            select.appendChild(option);
        }
    });

    if (books.some(book =>
        book.id === Number(previousValue) && book.quantity > 0
    )) {
        select.value = previousValue;
    }
}

// Issue Book
document.getElementById("issueForm").addEventListener("submit", function(e) {
    e.preventDefault();

    const bookId = Number(document.getElementById("issueBook").value);
    const student = document.getElementById("studentName").value.trim();

    const book = books.find(item => item.id === bookId);

    if (!book || !student || book.quantity < 1) {
        alert("Please select an available book.");
        return;
    }

    issuedBooks.push({
        bookId: bookId,
        bookName: book.name,
        student: student
    });

    book.quantity--;

    saveData();
    this.reset();
    displayBooks();

    alert("Book Issued Successfully!");
});

// Display Issued Books
function displayIssuedBooks() {
    const table = document.getElementById("issuedTable");

    table.innerHTML = "";

    issuedBooks.forEach((item, index) => {
        const row = document.createElement("tr");

        row.innerHTML = `
            <td>${safeText(item.student)}</td>
            <td>${safeText(item.bookName)}</td>
            <td>
                <button class="return-btn"
                    onclick="returnBook(${index})">
                    Return
                </button>
            </td>
        `;

        table.appendChild(row);
    });
}

// Return Book
function returnBook(index) {
    const item = issuedBooks[index];

    if (!item) return;

    const book = books.find(book => book.id === item.bookId);

    if (book) {
        book.quantity++;
    }

    issuedBooks.splice(index, 1);

    saveData();
    displayBooks();

    alert("Book Returned Successfully!");
}

// Initial Display
displayBooks();
