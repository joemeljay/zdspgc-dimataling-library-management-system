document.addEventListener('DOMContentLoaded', function() {
    // Check permissions
    const currentUser = JSON.parse(sessionStorage.getItem('currentUser'));
    if (!currentUser || currentUser.role !== 'admin') {
        // Hide transaction buttons for non-admins
        const transactionButtons = document.querySelector('.transaction-buttons');
        if (transactionButtons) transactionButtons.style.display = 'none';
    }
    
    loadTransactions();
    loadMembersForDropdown();
    loadBooksForDropdown();
    loadIssuedBooksForDropdown();
    
    document.getElementById('transactionType').addEventListener('change', loadTransactions);
    document.getElementById('transactionDate').addEventListener('change', loadTransactions);
    
    document.getElementById('issueForm').addEventListener('submit', issueBook);
    document.getElementById('returnForm').addEventListener('submit', returnBook);
    
    // Set default dates
    const today = new Date().toISOString().split('T')[0];
    document.getElementById('issueDate').value = today;
    
    const dueDate = new Date();
    dueDate.setDate(dueDate.getDate() + 14);
    document.getElementById('dueDate').value = dueDate.toISOString().split('T')[0];
    document.getElementById('returnDate').value = today;
});

function loadTransactions() {
    const transactions = JSON.parse(localStorage.getItem('transactions')) || [];
    const books = JSON.parse(localStorage.getItem('books')) || [];
    const members = JSON.parse(localStorage.getItem('members')) || [];
    
    const typeFilter = document.getElementById('transactionType').value;
    const dateFilter = document.getElementById('transactionDate').value;
    
    let filteredTransactions = transactions;
    
    if (typeFilter !== 'all') {
        filteredTransactions = filteredTransactions.filter(t => 
            typeFilter === 'issue' ? !t.returnDate : t.returnDate
        );
    }
    
    if (dateFilter) {
        filteredTransactions = filteredTransactions.filter(t => 
            t.issueDate === dateFilter || t.returnDate === dateFilter
        );
    }
    
    filteredTransactions.sort((a, b) => new Date(b.issueDate) - new Date(a.issueDate));
    
    const tbody = document.getElementById('transactionsBody');
    tbody.innerHTML = '';
    
    filteredTransactions.forEach(transaction => {
        const book = books.find(b => b.id === transaction.bookId);
        const member = members.find(m => m.id === transaction.memberId);
        
        const status = transaction.returnDate ? 'Returned' : 'Issued';
        const piso = calculatePiso(transaction);
        
        const row = tbody.insertRow();
        row.innerHTML = `
            <td>${transaction.id}</td>
            <td>${member ? member.name : 'Unknown'}</td>
            <td>${book ? book.title : 'Unknown'}</td>
            <td>${transaction.returnDate ? 'Return' : 'Issue'}</td>
            <td>${transaction.issueDate}</td>
            <td>${transaction.dueDate}</td>
            <td>${transaction.returnDate || '-'}</td>
            <td><span class="status-${status.toLowerCase()}">${status}</span></td>
            <td>${piso > 0 ? `₱${piso}` : '-'}</td>
        `;
    });
}

function showIssueModal() {
    loadMembersForDropdown();
    loadBooksForDropdown();
    document.getElementById('issueModal').style.display = 'block';
}

function closeIssueModal() {
    document.getElementById('issueModal').style.display = 'none';
}

function showReturnModal() {
    loadIssuedBooksForDropdown();
    document.getElementById('returnModal').style.display = 'block';
}

function closeReturnModal() {
    document.getElementById('returnModal').style.display = 'none';
}

function loadMembersForDropdown() {
    const members = JSON.parse(localStorage.getItem('members')) || [];
    const select = document.getElementById('issueMember');
    
    select.innerHTML = '<option value="">Choose a member...</option>';
    members.filter(m => m.status === 'active').forEach(member => {
        select.innerHTML += `<option value="${member.id}">${member.name} (${member.id})</option>`;
    });
}

function loadBooksForDropdown() {
    const books = JSON.parse(localStorage.getItem('books')) || [];
    const select = document.getElementById('issueBook');
    
    select.innerHTML = '<option value="">Choose a book...</option>';
    books.filter(b => b.available > 0).forEach(book => {
        select.innerHTML += `<option value="${book.id}">${book.title} by ${book.author} (${book.available} available)</option>`;
    });
}

function loadIssuedBooksForDropdown() {
    const transactions = JSON.parse(localStorage.getItem('transactions')) || [];
    const books = JSON.parse(localStorage.getItem('books')) || [];
    const members = JSON.parse(localStorage.getItem('members')) || [];
    const select = document.getElementById('returnTransaction');
    
    const issuedTransactions = transactions.filter(t => !t.returnDate);
    
    select.innerHTML = '<option value="">Choose an issued book...</option>';
    issuedTransactions.forEach(transaction => {
        const book = books.find(b => b.id === transaction.bookId);
        const member = members.find(m => m.id === transaction.memberId);
        if (book && member) {
            select.innerHTML += `<option value="${transaction.id}" data-due="${transaction.dueDate}">
                ${member.name} - ${book.title} (Due: ${transaction.dueDate})
            </option>`;
        }
    });
    
    // Add change event to calculate piso
    select.onchange = function() {
        const selected = select.options[select.selectedIndex];
        if (selected.value) {
            const dueDate = selected.getAttribute('data-due');
            const returnDate = document.getElementById('returnDate').value;
            calculateAndShowPiso(dueDate, returnDate);
        }
    };
    
    // Also update piso when return date changes
    document.getElementById('returnDate').onchange = function() {
        const selected = select.options[select.selectedIndex];
        if (selected.value) {
            const dueDate = selected.getAttribute('data-due');
            calculateAndShowPiso(dueDate, this.value);
        }
    };
}

function calculateAndShowPiso(dueDate, returnDate) {
    const piso = calculatePisoAmount(dueDate, returnDate);
    const pisoDisplay = document.getElementById('fineAmount');
    if (piso > 0) {
        pisoDisplay.textContent = `Piso Amount: ₱${piso} (${piso/0.5} days late)`;
        pisoDisplay.style.display = 'block';
    } else {
        pisoDisplay.textContent = 'No piso (returned on time)';
        pisoDisplay.style.display = 'block';
    }
}

function calculatePisoAmount(dueDate, returnDate) {
    const due = new Date(dueDate);
    const returned = new Date(returnDate);
    const diffTime = returned - due;
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    
    return diffDays > 0 ? diffDays * 0.5 : 0; // ₱0.50 per day late
}

function calculatePiso(transaction) {
    if (!transaction.returnDate) return 0;
    return calculatePisoAmount(transaction.dueDate, transaction.returnDate);
}

function issueBook(e) {
    e.preventDefault();
    
    const transactions = JSON.parse(localStorage.getItem('transactions')) || [];
    const books = JSON.parse(localStorage.getItem('books')) || [];
    const members = JSON.parse(localStorage.getItem('members')) || [];
    
    const memberId = document.getElementById('issueMember').value;
    const bookId = document.getElementById('issueBook').value;
    
    // Check if member has reached max books (3)
    const member = members.find(m => m.id === memberId);
    if (member.booksIssued >= 3) {
        alert('Member has reached maximum book limit (3)');
        return;
    }
    
    // Check if book is available
    const book = books.find(b => b.id === bookId);
    if (book.available <= 0) {
        alert('Book is not available');
        return;
    }
    
    const transaction = {
        id: 'T' + Date.now().toString(),
        memberId: memberId,
        bookId: bookId,
        issueDate: document.getElementById('issueDate').value,
        dueDate: document.getElementById('dueDate').value,
        returnDate: null
    };
    
    // Update book availability
    book.available--;
    
    // Update member books issued count
    member.booksIssued++;
    
    // Save all changes
    transactions.push(transaction);
    localStorage.setItem('transactions', JSON.stringify(transactions));
    localStorage.setItem('books', JSON.stringify(books));
    localStorage.setItem('members', JSON.stringify(members));
    
    closeIssueModal();
    loadTransactions();
    alert('Book issued successfully!');
}

function returnBook(e) {
    e.preventDefault();
    
    const transactionId = document.getElementById('returnTransaction').value;
    const returnDate = document.getElementById('returnDate').value;
    
    const transactions = JSON.parse(localStorage.getItem('transactions')) || [];
    const books = JSON.parse(localStorage.getItem('books')) || [];
    const members = JSON.parse(localStorage.getItem('members')) || [];
    
    const transaction = transactions.find(t => t.id === transactionId);
    if (!transaction) return;
    
    // Update transaction
    transaction.returnDate = returnDate;
    
    // Update book availability
    const book = books.find(b => b.id === transaction.bookId);
    if (book) {
        book.available++;
    }
    
    // Update member books issued count
    const member = members.find(m => m.id === transaction.memberId);
    if (member) {
        member.booksIssued--;
    }
    
    // Calculate piso
    const piso = calculatePiso(transaction);
    
    // Save all changes
    localStorage.setItem('transactions', JSON.stringify(transactions));
    localStorage.setItem('books', JSON.stringify(books));
    localStorage.setItem('members', JSON.stringify(members));
    
    closeReturnModal();
    loadTransactions();
    
    if (piso > 0) {
        alert(`Book returned successfully! Piso amount: ₱${piso}`);
    } else {
        alert('Book returned successfully!');
    }
}