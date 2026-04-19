let currentMemberId = null;

let currentUserRole = null;

document.addEventListener('DOMContentLoaded', function() {
    // Check permissions
    const currentUser = JSON.parse(sessionStorage.getItem('currentUser'));
    currentUserRole = currentUser ? currentUser.role : null;
    if (!currentUser || currentUser.role !== 'admin') {
        // Hide add member button for non-admins
        const addBtn = document.querySelector('button[onclick="showAddMemberModal()"]');
        if (addBtn) addBtn.style.display = 'none';
    }
    
    loadMembers();
    
    document.getElementById('searchMember').addEventListener('input', loadMembers);
    document.getElementById('memberForm').addEventListener('submit', saveMember);
});

function loadMembers() {
    const members = JSON.parse(localStorage.getItem('members')) || [];
    const searchTerm = document.getElementById('searchMember').value.toLowerCase();
    
    const filteredMembers = members.filter(member => {
        return member.name.toLowerCase().includes(searchTerm) ||
               member.email.toLowerCase().includes(searchTerm) ||
               member.id.includes(searchTerm);
    });
    
    const tbody = document.getElementById('membersBody');
    tbody.innerHTML = '';
    
    filteredMembers.forEach(member => {
        const row = tbody.insertRow();
        let actionButtons = '<button class="btn-primary" onclick="viewMember(\'' + member.id + '\')">View</button>';
        if (currentUserRole === 'admin') {
            actionButtons += `
                <button class="btn-success" onclick="editMember('${member.id}')">Edit</button>
                <button class="btn-danger" onclick="deleteMember('${member.id}')">Delete</button>
            `;
        }
        row.innerHTML = `
            <td>${member.id}</td>
            <td>${member.name}</td>
            <td>${member.email}</td>
            <td>${member.phone}</td>
            <td>${member.joinDate}</td>
            <td>${member.booksIssued || 0}</td>
            <td><span class="status-${member.status}">${member.status}</span></td>
            <td>${actionButtons}</td>
        `;
    });
}

function showAddMemberModal() {
    currentMemberId = null;
    document.getElementById('memberModalTitle').textContent = 'Add New Member';
    document.getElementById('memberForm').reset();
    document.getElementById('memberModal').style.display = 'block';
}

function editMember(id) {
    const members = JSON.parse(localStorage.getItem('members')) || [];
    const member = members.find(m => m.id === id);
    
    if (member) {
        currentMemberId = id;
        document.getElementById('memberModalTitle').textContent = 'Edit Member';
        document.getElementById('memberId').value = member.id;
        document.getElementById('memberName').value = member.name;
        document.getElementById('memberEmail').value = member.email;
        document.getElementById('memberPhone').value = member.phone;
        document.getElementById('memberAddress').value = member.address || '';
        document.getElementById('memberModal').style.display = 'block';
    }
}

function closeMemberModal() {
    document.getElementById('memberModal').style.display = 'none';
}

function saveMember(e) {
    e.preventDefault();
    
    const members = JSON.parse(localStorage.getItem('members')) || [];
    
    const memberData = {
        id: currentMemberId || 'M' + Date.now().toString().slice(-4),
        name: document.getElementById('memberName').value,
        email: document.getElementById('memberEmail').value,
        phone: document.getElementById('memberPhone').value,
        address: document.getElementById('memberAddress').value,
        joinDate: new Date().toISOString().split('T')[0],
        booksIssued: 0,
        status: 'active'
    };
    
    if (currentMemberId) {
        const index = members.findIndex(m => m.id === currentMemberId);
        if (index !== -1) {
            memberData.booksIssued = members[index].booksIssued;
            memberData.status = members[index].status;
            members[index] = memberData;
        }
    } else {
        members.push(memberData);
    }
    
    localStorage.setItem('members', JSON.stringify(members));
    closeMemberModal();
    loadMembers();
}

function viewMember(id) {
    const members = JSON.parse(localStorage.getItem('members')) || [];
    const transactions = JSON.parse(localStorage.getItem('transactions')) || [];
    const books = JSON.parse(localStorage.getItem('books')) || [];
    
    const member = members.find(m => m.id === id);
    if (!member) return;
    
    const memberTransactions = transactions.filter(t => t.memberId === id && !t.returnDate);
    
    document.getElementById('memberDetails').innerHTML = `
        <p><strong>Name:</strong> ${member.name}</p>
        <p><strong>Email:</strong> ${member.email}</p>
        <p><strong>Phone:</strong> ${member.phone}</p>
        <p><strong>Address:</strong> ${member.address || 'N/A'}</p>
        <p><strong>Join Date:</strong> ${member.joinDate}</p>
    `;
    
    const tbody = document.getElementById('memberBooksBody');
    tbody.innerHTML = '';
    
    memberTransactions.forEach(transaction => {
        const book = books.find(b => b.id === transaction.bookId);
        const row = tbody.insertRow();
        row.innerHTML = `
            <td>${book ? book.title : 'Unknown'}</td>
            <td>${transaction.issueDate}</td>
            <td>${transaction.dueDate}</td>
            <td>
                <button class="btn-warning" onclick="returnBook('${transaction.id}')">Return</button>
            </td>
        `;
    });
    
    document.getElementById('memberDetailsModal').style.display = 'block';
}

function deleteMember(id) {
    if (confirm('Are you sure you want to delete this member?')) {
        const members = JSON.parse(localStorage.getItem('members')) || [];
        const filteredMembers = members.filter(m => m.id !== id);
        localStorage.setItem('members', JSON.stringify(filteredMembers));
        loadMembers();
    }
}

function closeDetailsModal() {
    document.getElementById('memberDetailsModal').style.display = 'none';
}