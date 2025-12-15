// Data Storage and Management
class AppData {
    constructor() {
        this.users = this.loadFromStorage('users') || [];
        this.parents = this.loadFromStorage('parents') || [];
        this.kids = this.loadFromStorage('kids') || [];
        this.chores = this.loadFromStorage('chores') || [];
        this.transactions = this.loadFromStorage('transactions') || [];
        this.initializeDemo();
    }

    initializeDemo() {
        // Initialize with demo data if storage is empty
        if (this.users.length === 0) {
            this.users = [
                { id: 'parent1', username: 'parent', password: 'demo', role: 'parent', name: 'Sarah' },
                { id: 'kid1', username: 'kid1', password: 'demo', role: 'kid', name: 'Tommy' },
                { id: 'kid2', username: 'kid2', password: 'demo', role: 'kid', name: 'Emma' }
            ];
            
            this.parents = [
                { id: 'parent1', name: 'Sarah' }
            ];

            this.kids = [
                { id: 'kid1', name: 'Tommy', parentId: 'parent1', points: 150 },
                { id: 'kid2', name: 'Emma', parentId: 'parent1', points: 200 }
            ];

            this.chores = [
                {
                    id: 'chore1',
                    name: 'Clean Room',
                    description: 'Tidy up room and organize toys',
                    points: 50,
                    frequency: 'daily',
                    assignedTo: 'kid1',
                    status: 'pending',
                    createdAt: new Date(Date.now() - 2*24*60*60*1000).toISOString()
                },
                {
                    id: 'chore2',
                    name: 'Do Dishes',
                    description: 'Wash dishes after dinner',
                    points: 30,
                    frequency: 'daily',
                    assignedTo: 'kid2',
                    status: 'pending',
                    createdAt: new Date(Date.now() - 1*24*60*60*1000).toISOString()
                },
                {
                    id: 'chore3',
                    name: 'Homework',
                    description: 'Complete all homework assignments',
                    points: 40,
                    frequency: 'daily',
                    assignedTo: 'kid1',
                    status: 'completed',
                    createdAt: new Date(Date.now() - 3*60*60*1000).toISOString(),
                    completedAt: new Date(Date.now() - 2*60*60*1000).toISOString()
                }
            ];

            this.transactions = [
                {
                    id: 'trans1',
                    kidId: 'kid1',
                    points: 50,
                    choreId: 'chore3',
                    type: 'chore_completion',
                    status: 'approved',
                    createdAt: new Date(Date.now() - 2*60*60*1000).toISOString(),
                    approvedAt: new Date(Date.now() - 2*60*60*1000).toISOString()
                },
                {
                    id: 'trans2',
                    kidId: 'kid1',
                    points: 100,
                    type: 'bonus',
                    description: 'Birthday bonus',
                    createdAt: new Date(Date.now() - 7*24*60*60*1000).toISOString(),
                    status: 'approved'
                }
            ];

            this.saveToStorage();
        }
    }

    saveToStorage() {
        localStorage.setItem('users', JSON.stringify(this.users));
        localStorage.setItem('parents', JSON.stringify(this.parents));
        localStorage.setItem('kids', JSON.stringify(this.kids));
        localStorage.setItem('chores', JSON.stringify(this.chores));
        localStorage.setItem('transactions', JSON.stringify(this.transactions));
    }

    loadFromStorage(key) {
        const data = localStorage.getItem(key);
        return data ? JSON.parse(data) : null;
    }

    addUser(username, password, role, name) {
        const id = role + '_' + Date.now();
        const user = { id, username, password, role, name };
        this.users.push(user);
        this.saveToStorage();
        return user;
    }

    authenticateUser(username, password, role) {
        return this.users.find(u => u.username === username && u.password === password && u.role === role);
    }

    addParent(username, password, name) {
        const parentUser = this.addUser(username, password, 'parent', name);
        const parent = {
            id: parentUser.id,
            name
        };
        this.parents.push(parent);
        this.saveToStorage();
        return parent;
    }

    addKid(name, username, password, parentId) {
        const kidUser = this.addUser(username, password, 'kid', name);
        const kid = {
            id: kidUser.id,
            name,
            parentId,
            points: 0
        };
        this.kids.push(kid);
        this.saveToStorage();
        return kid;
    }

    getKidsByParent(parentId) {
        return this.kids.filter(k => k.parentId === parentId);
    }

    getKidById(kidId) {
        return this.kids.find(k => k.id === kidId);
    }

    getKidPoints(kidId) {
        const kid = this.getKidById(kidId);
        return kid ? kid.points : 0;
    }

    addChore(name, description, points, frequency, assignedTo, parentId) {
        const chore = {
            id: 'chore_' + Date.now(),
            name,
            description,
            points,
            frequency,
            assignedTo,
            parentId,
            status: 'pending',
            createdAt: new Date().toISOString()
        };
        this.chores.push(chore);
        this.saveToStorage();
        return chore;
    }

    getChoresByKid(kidId) {
        return this.chores.filter(c => c.assignedTo === kidId);
    }

    getChoresByParent(parentId) {
        return this.chores.filter(c => c.parentId === parentId);
    }

    getChoreById(choreId) {
        return this.chores.find(c => c.id === choreId);
    }

    completeChore(choreId, kidId, notes = '') {
        const chore = this.getChoreById(choreId);
        if (chore && chore.assignedTo === kidId) {
            chore.status = 'completed';
            chore.completedAt = new Date().toISOString();
            chore.completionNotes = notes;

            // Create pending transaction
            const transaction = {
                id: 'trans_' + Date.now(),
                kidId,
                choreId,
                points: chore.points,
                type: 'chore_completion',
                status: 'pending',
                createdAt: new Date().toISOString(),
                notes
            };
            this.transactions.push(transaction);
            this.saveToStorage();
            return { chore, transaction };
        }
        return null;
    }

    approveChore(choreId, kidId) {
        const transaction = this.transactions.find(t =>
            t.choreId === choreId && t.kidId === kidId && t.status === 'pending'
        );

        if (transaction) {
            transaction.status = 'approved';
            transaction.approvedAt = new Date().toISOString();

            const kid = this.getKidById(kidId);
            if (kid) {
                kid.points += transaction.points;
            }

            const chore = this.getChoreById(choreId);
            if (chore) {
                chore.status = 'approved';
            }

            this.saveToStorage();
            return { transaction, kid };
        }
        return null;
    }

    rejectChore(choreId, kidId) {
        const transaction = this.transactions.find(t =>
            t.choreId === choreId && t.kidId === kidId && t.status === 'pending'
        );

        if (transaction) {
            transaction.status = 'rejected';
            this.saveToStorage();
            return transaction;
        }
        return null;
    }

    getTransactionsByKid(kidId) {
        return this.transactions.filter(t => t.kidId === kidId).sort((a, b) =>
            new Date(b.createdAt) - new Date(a.createdAt)
        );
    }

    getPendingChores() {
        return this.chores.filter(c => c.status === 'pending');
    }

    getCompletedChores() {
        return this.chores.filter(c => c.status === 'completed' || c.status === 'approved');
    }

    exportToCSV(type = 'all') {
        let csv = '';

        if (type === 'all' || type === 'kids') {
            csv += 'KID_ID,NAME,POINTS,PARENT_ID\n';
            this.kids.forEach(kid => {
                csv += `"${kid.id}","${kid.name}",${kid.points},"${kid.parentId}"\n`;
            });
            csv += '\n';
        }

        if (type === 'all' || type === 'chores') {
            csv += 'CHORE_ID,NAME,DESCRIPTION,POINTS,FREQUENCY,ASSIGNED_TO,STATUS,CREATED_AT\n';
            this.chores.forEach(chore => {
                csv += `"${chore.id}","${chore.name}","${chore.description}",${chore.points},"${chore.frequency}","${chore.assignedTo}","${chore.status}","${chore.createdAt}"\n`;
            });
            csv += '\n';
        }

        if (type === 'all' || type === 'transactions') {
            csv += 'TRANSACTION_ID,KID_ID,POINTS,CHORE_ID,TYPE,STATUS,CREATED_AT\n';
            this.transactions.forEach(trans => {
                csv += `"${trans.id}","${trans.kidId}",${trans.points},"${trans.choreId || ''}","${trans.type}","${trans.status}","${trans.createdAt}"\n`;
            });
        }

        return csv;
    }

    importFromCSV(csvContent) {
        // Simple CSV import - replace all data
        try {
            const lines = csvContent.split('\n').filter(l => l.trim());
            let section = null;
            const newKids = [];
            const newChores = [];
            const newTransactions = [];

            lines.forEach(line => {
                if (!line.trim()) {
                    section = null;
                    return;
                }

                if (line.startsWith('KID_ID')) {
                    section = 'kids';
                    return;
                }
                if (line.startsWith('CHORE_ID')) {
                    section = 'chores';
                    return;
                }
                if (line.startsWith('TRANSACTION_ID')) {
                    section = 'transactions';
                    return;
                }

                if (section === 'kids') {
                    const parts = line.split(',').map(p => p.replace(/^"|"$/g, ''));
                    if (parts.length >= 4) {
                        newKids.push({
                            id: parts[0],
                            name: parts[1],
                            points: parseInt(parts[2]),
                            parentId: parts[3]
                        });
                    }
                } else if (section === 'chores') {
                    const parts = line.split(',').map(p => p.replace(/^"|"$/g, ''));
                    if (parts.length >= 8) {
                        newChores.push({
                            id: parts[0],
                            name: parts[1],
                            description: parts[2],
                            points: parseInt(parts[3]),
                            frequency: parts[4],
                            assignedTo: parts[5],
                            status: parts[6],
                            createdAt: parts[7]
                        });
                    }
                } else if (section === 'transactions') {
                    const parts = line.split(',').map(p => p.replace(/^"|"$/g, ''));
                    if (parts.length >= 7) {
                        newTransactions.push({
                            id: parts[0],
                            kidId: parts[1],
                            points: parseInt(parts[2]),
                            choreId: parts[3] || null,
                            type: parts[4],
                            status: parts[5],
                            createdAt: parts[6]
                        });
                    }
                }
            });

            if (newKids.length > 0) this.kids = newKids;
            if (newChores.length > 0) this.chores = newChores;
            if (newTransactions.length > 0) this.transactions = newTransactions;

            this.saveToStorage();
            return true;
        } catch (e) {
            console.error('Import error:', e);
            return false;
        }
    }

    resetAllData() {
        this.kids = [];
        this.chores = [];
        this.transactions = [];
        // Keep users for now
        this.saveToStorage();
    }

    downloadCSV(content, filename) {
        const element = document.createElement('a');
        element.setAttribute('href', 'data:text/csv;charset=utf-8,' + encodeURIComponent(content));
        element.setAttribute('download', filename);
        element.style.display = 'none';
        document.body.appendChild(element);
        element.click();
        document.body.removeChild(element);
    }
}

// Global app data
let appData = new AppData();
let currentUser = null;

// SESSION MANAGEMENT
function getCurrentUser() {
    const sessionUser = sessionStorage.getItem('currentUser');
    return sessionUser ? JSON.parse(sessionUser) : null;
}

function setCurrentUser(user) {
    currentUser = user;
    sessionStorage.setItem('currentUser', JSON.stringify(user));
    updateUserDisplay();
}

function logout() {
    currentUser = null;
    sessionStorage.removeItem('currentUser');
    window.location.href = 'index.html';
}

function updateUserDisplay() {
    const elements = document.querySelectorAll('#currentUser');
    if (currentUser) {
        elements.forEach(el => {
            el.textContent = `${currentUser.name} (${currentUser.role === 'parent' ? 'Parent' : 'Kid'})`;
        });
    }
}

// LOGIN HANDLERS
function handleLogin(event) {
    event.preventDefault();
    
    const username = document.getElementById('username').value;
    const password = document.getElementById('password').value;
    const role = document.getElementById('role').value;

    if (!username || !password || !role) {
        alert('Please fill in all fields');
        return;
    }

    const user = appData.authenticateUser(username, password, role);

    if (user) {
        setCurrentUser(user);
        if (role === 'parent') {
            window.location.href = 'parent-dashboard.html';
        } else {
            window.location.href = 'kid-dashboard.html';
        }
    } else {
        alert('Invalid credentials. Try: username="parent", password="demo", role="Parent" or username="kid1", password="demo", role="Kid"');
    }
}

function handleSignup(event) {
    event.preventDefault();

    const username = document.getElementById('signupUsername').value;
    const password = document.getElementById('signupPassword').value;
    const role = document.getElementById('signupRole').value;
    const name = document.getElementById('signupName').value;

    if (!username || !password || !role || !name) {
        alert('Please fill in all fields');
        return;
    }

    // Check if username already exists
    if (appData.users.some(u => u.username === username)) {
        alert('Username already exists');
        return;
    }

    if (role === 'parent') {
        appData.addParent(username, password, name);
    } else if (role === 'kid') {
        // Need to find parent to associate with - for now, use first parent
        const parent = appData.users.find(u => u.role === 'parent');
        if (parent) {
            appData.addKid(name, username, password, parent.id);
        }
    }

    alert('Account created successfully! You can now login.');
    closeSignup();
    document.getElementById('loginForm').reset();
}

// MODAL HANDLERS
function showModal(modalId) {
    const modal = document.getElementById(modalId);
    if (modal) {
        modal.classList.add('show');
    }
}

function closeModal(modalId) {
    const modal = document.getElementById(modalId);
    if (modal) {
        modal.classList.remove('show');
    }
}

function showSignup() {
    showModal('signupModal');
}

function closeSignup() {
    closeModal('signupModal');
}

function showAddKidForm() {
    showModal('addKidModal');
}

function closeAddKidForm() {
    closeModal('addKidModal');
}

function showAddChoreForm() {
    showModal('addChoreModal');
    // Populate kid select
    const select = document.getElementById('assignKid');
    select.innerHTML = '<option value="">Select a kid...</option>';
    const kids = appData.getKidsByParent(currentUser.id);
    kids.forEach(kid => {
        const option = document.createElement('option');
        option.value = kid.id;
        option.textContent = kid.name;
        select.appendChild(option);
    });
}

function closeAddChoreForm() {
    closeModal('addChoreModal');
}

// INITIALIZATION
document.addEventListener('DOMContentLoaded', () => {
    currentUser = getCurrentUser();

    // Close modals when clicking outside
    window.onclick = function(event) {
        if (event.target.classList.contains('modal')) {
            event.target.classList.remove('show');
        }
    };

    // Reset forms
    const forms = document.querySelectorAll('form');
    forms.forEach(form => {
        form.addEventListener('submit', (e) => {
            // Form handler will take care of this
        });
    });
});

// DEMO DATA FUNCTIONS
function demoParent() {
    // Auto-login as parent
    const parent = appData.users.find(u => u.role === 'parent');
    if (parent) {
        setCurrentUser(parent);
        window.location.href = 'parent-dashboard.html';
    }
}

function demoKid() {
    // Auto-login as first kid
    const kid = appData.users.find(u => u.role === 'kid');
    if (kid) {
        setCurrentUser(kid);
        window.location.href = 'kid-dashboard.html';
    }
}
