document.addEventListener('DOMContentLoaded', function() {
    updateDashboardStats();
    loadRecentActivities();
});

function updateDashboardStats() {
    const books = JSON.parse(localStorage.getItem('books')) || [];
    const members = JSON.parse(localStorage.getItem('members')) || [];
    const transactions = JSON.parse(localStorage.getItem('transactions')) || [];
    
    const totalBooks = books.reduce((sum, book) => sum + book.quantity, 0);
    const availableBooks = books.reduce((sum, book) => sum + book.available, 0);
    const booksIssued = transactions.filter(t => !t.returnDate).length;
    
    document.getElementById('totalBooks').textContent = totalBooks;
    document.getElementById('availableBooks').textContent = availableBooks;
    document.getElementById('totalMembers').textContent = members.length;
    document.getElementById('booksIssued').textContent = booksIssued;
}

function loadRecentActivities() {
    const transactions = JSON.parse(localStorage.getItem('transactions')) || [];
    const books = JSON.parse(localStorage.getItem('books')) || [];
    const members = JSON.parse(localStorage.getItem('members')) || [];
    
    const recentActivities = transactions
        .sort((a, b) => new Date(b.issueDate) - new Date(a.issueDate))
        .slice(0, 5);
    
    const tbody = document.getElementById('recentActivitiesBody');
    tbody.innerHTML = '';
    
    recentActivities.forEach(transaction => {
        const book = books.find(b => b.id === transaction.bookId);
        const member = members.find(m => m.id === transaction.memberId);
        
        const row = tbody.insertRow();
        row.innerHTML = `
            <td>${member ? member.name : 'Unknown'}</td>
            <td>${book ? book.title : 'Unknown'}</td>
            <td>${transaction.returnDate ? 'Returned' : 'Issued'}</td>
            <td>${transaction.issueDate}</td>
        `;
    });
}