let currentBookId = null;

document.addEventListener('DOMContentLoaded', function() {
    // Check permissions
    const currentUser = JSON.parse(sessionStorage.getItem('currentUser'));
    if (!currentUser || currentUser.role !== 'admin') {
        // Hide add book button for non-admins
        const addBtn = document.querySelector('button[onclick="showAddBookModal()"]');
        if (addBtn) addBtn.style.display = 'none';
    }
    
    loadBooks();
    
    document.getElementById('searchBook').addEventListener('input', loadBooks);
    document.getElementById('categoryFilter').addEventListener('change', loadBooks);
    
    document.getElementById('bookForm').addEventListener('submit', saveBook);
});

function loadBooks() {
    const books = JSON.parse(localStorage.getItem('books')) || [];
    const searchTerm = document.getElementById('searchBook').value.toLowerCase();
    const categoryFilter = document.getElementById('categoryFilter').value;
    
    const filteredBooks = books.filter(book => {
        const matchesSearch = book.title.toLowerCase().includes(searchTerm) ||
                             book.author.toLowerCase().includes(searchTerm) ||
                             book.isbn.includes(searchTerm);
        const matchesCategory = categoryFilter === 'all' || book.category === categoryFilter;
        return matchesSearch && matchesCategory;
    });
    
    const tbody = document.getElementById('booksBody');
    tbody.innerHTML = '';
    
    filteredBooks.forEach(book => {
        const row = tbody.insertRow();
        row.innerHTML = `
            <td>${book.isbn}</td>
            <td>${book.title}</td>
            <td>${book.author}</td>
            <td>${book.category}</td>
            <td>${book.quantity}</td>
            <td>${book.available}</td>
            <td>
                <button class="btn-primary" onclick="editBook('${book.id}')">Edit</button>
                <button class="btn-danger" onclick="deleteBook('${book.id}')">Delete</button>
            </td>
        `;
    });
}

function showAddBookModal() {
    currentBookId = null;
    document.getElementById('modalTitle').textContent = 'Add New Book';
    document.getElementById('bookForm').reset();
    document.getElementById('bookModal').style.display = 'block';
}

function editBook(id) {
    const books = JSON.parse(localStorage.getItem('books')) || [];
    const book = books.find(b => b.id === id);
    
    if (book) {
        currentBookId = id;
        document.getElementById('modalTitle').textContent = 'Edit Book';
        document.getElementById('bookId').value = book.id;
        document.getElementById('isbn').value = book.isbn;
        document.getElementById('title').value = book.title;
        document.getElementById('author').value = book.author;
        document.getElementById('category').value = book.category;
        document.getElementById('quantity').value = book.quantity;
        document.getElementById('bookModal').style.display = 'block';
    }
}

function closeBookModal() {
    document.getElementById('bookModal').style.display = 'none';
}

function saveBook(e) {
    e.preventDefault();
    
    const books = JSON.parse(localStorage.getItem('books')) || [];
    
    const bookData = {
        id: currentBookId || Date.now().toString(),
        isbn: document.getElementById('isbn').value,
        title: document.getElementById('title').value,
        author: document.getElementById('author').value,
        category: document.getElementById('category').value,
        quantity: parseInt(document.getElementById('quantity').value),
        available: parseInt(document.getElementById('quantity').value)
    };
    
    if (currentBookId) {
        // Update existing book
        const index = books.findIndex(b => b.id === currentBookId);
        if (index !== -1) {
            // Preserve available count
            bookData.available = books[index].available;
            books[index] = bookData;
        }
    } else {
        // Add new book
        books.push(bookData);
    }
    
    localStorage.setItem('books', JSON.stringify(books));
    closeBookModal();
    loadBooks();
}

function deleteBook(id) {
    if (confirm('Are you sure you want to delete this book?')) {
        const books = JSON.parse(localStorage.getItem('books')) || [];
        const filteredBooks = books.filter(b => b.id !== id);
        localStorage.setItem('books', JSON.stringify(filteredBooks));
        loadBooks();
    }
}