function getUsers() {
    let users = localStorage.getItem('users');
    if (!users) {
        const defaultUsers = [
            { username: 'admin', password: 'admin123', role: 'admin', name: 'Admin User' },
            { username: 'user', password: 'user123', role: 'librarian', name: 'John Doe' }
        ];
        localStorage.setItem('users', JSON.stringify(defaultUsers));
        users = JSON.stringify(defaultUsers);
    }
    return JSON.parse(users);
}

function initializeLibraryData() {
    if (!localStorage.getItem('books')) {
        const sampleBooks = [
            { id: '1', isbn: '978-0132350884', title: 'Clean Code', author: 'Robert C. Martin', category: 'technology', quantity: 5, available: 5 },
            { id: '2', isbn: '978-0201633610', title: 'Design Patterns', author: 'Erich Gamma', category: 'technology', quantity: 3, available: 2 }
        ];
        localStorage.setItem('books', JSON.stringify(sampleBooks));
    }
    
    if (!localStorage.getItem('members')) {
        const sampleMembers = [
            { id: 'M001', name: 'Alice Smith', email: 'alice@email.com', phone: '123-456-7890', address: '123 Main St', joinDate: '2024-01-15', booksIssued: 0, status: 'active' }
        ];
        localStorage.setItem('members', JSON.stringify(sampleMembers));
    }
    
    if (!localStorage.getItem('transactions')) {
        localStorage.setItem('transactions', JSON.stringify([]));
    }
}

document.addEventListener('DOMContentLoaded', function() {
    initializeLibraryData();
    
    const loginForm = document.getElementById('loginForm');
    if (loginForm) {
        loginForm.addEventListener('submit', function(e) {
            e.preventDefault();
            
            const username = document.getElementById('username').value;
            const password = document.getElementById('password').value;
            const errorMessage = document.getElementById('errorMessage');
            
            const user = getUsers().find(u => u.username === username && u.password === password);
            
            if (user) {
                sessionStorage.setItem('currentUser', JSON.stringify({
                    username: user.username,
                    name: user.name,
                    role: user.role
                }));

                window.location.href = 'dashboard.html';
            } else {
                errorMessage.textContent = 'Invalid username or password';
                errorMessage.style.display = 'block';
            }
        });
    }

    const currentPage = window.location.pathname.split('/').pop();
    if (currentPage !== 'index.html' && currentPage !== '') {
        const currentUser = sessionStorage.getItem('currentUser');
        if (!currentUser) {
            window.location.href = 'index.html';
        } else {
            const userDisplay = document.getElementById('userDisplay');
            if (userDisplay) {
                const user = JSON.parse(currentUser);
                userDisplay.textContent = `Welcome, ${user.name}`;
            }
        }
    }

    const logoutBtn = document.getElementById('logoutBtn');
    if (logoutBtn) {
        logoutBtn.addEventListener('click', function(e) {
            e.preventDefault();
            sessionStorage.removeItem('currentUser');
            window.location.href = 'index.html';
        });
    }
});