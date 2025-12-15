// Parent Dashboard Functions
let currentApprovalChoreId = null;
let currentApprovalKidId = null;

// Initialize parent dashboard
document.addEventListener('DOMContentLoaded', () => {
    currentUser = getCurrentUser();
    if (!currentUser || currentUser.role !== 'parent') {
        window.location.href = 'index.html';
        return;
    }

    updateUserDisplay();
    loadOverview();
    loadKids();
    loadChores();
});

function switchView(viewName) {
    // Hide all views
    document.querySelectorAll('.view').forEach(view => {
        view.classList.remove('active');
    });

    // Show selected view
    document.getElementById(viewName + 'View').classList.add('active');

    // Update nav buttons
    document.querySelectorAll('.nav-btn').forEach(btn => {
        btn.classList.remove('active');
    });
    event.target.classList.add('active');

    // Reload data for view
    if (viewName === 'overview') loadOverview();
    else if (viewName === 'kids') loadKids();
    else if (viewName === 'chores') loadChores();
}

// OVERVIEW VIEW
function loadOverview() {
    const kids = appData.getKidsByParent(currentUser.id);
    const chores = appData.getChoresByParent(currentUser.id);

    // Update stats
    document.getElementById('totalKids').textContent = kids.length;
    document.getElementById('activeChores').textContent = chores.filter(c => c.status === 'pending').length;

    // Count completed this week
    const oneWeekAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
    const completedWeek = chores.filter(c => c.status === 'approved' && new Date(c.createdAt) > oneWeekAgo).length;
    document.getElementById('completedWeek').textContent = completedWeek;

    // Total points awarded
    const totalPoints = kids.reduce((sum, kid) => sum + kid.points, 0);
    document.getElementById('totalPoints').textContent = totalPoints;

    // Recent activity
    const activityList = document.getElementById('recentActivity');
    const transactions = appData.transactions
        .filter(t => {
            const kid = appData.getKidById(t.kidId);
            return kid && kid.parentId === currentUser.id;
        })
        .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
        .slice(0, 10);

    if (transactions.length === 0) {
        activityList.innerHTML = '<p class="empty-state">No recent activity</p>';
    } else {
        activityList.innerHTML = transactions.map(trans => {
            const kid = appData.getKidById(trans.kidId);
            const chore = trans.choreId ? appData.getChoreById(trans.choreId) : null;

            let activity = '';
            if (trans.type === 'chore_completion') {
                activity = `${kid.name} completed "${chore ? chore.name : 'a chore'}"`;
            } else {
                activity = `${kid.name} received ${trans.points} bonus points`;
            }

            const date = new Date(trans.createdAt);
            const timeStr = formatTime(date);

            return `
                <div class="activity-item">
                    <div class="activity-text">
                        <div>${activity}</div>
                        <div class="activity-time">${timeStr}</div>
                        <span class="activity-badge ${trans.status}">${trans.status.charAt(0).toUpperCase() + trans.status.slice(1)}</span>
                    </div>
                </div>
            `;
        }).join('');
    }
}

// KIDS VIEW
function loadKids() {
    const kids = appData.getKidsByParent(currentUser.id);
    const kidsList = document.getElementById('kidsList');

    if (kids.length === 0) {
        kidsList.innerHTML = '<p class="empty-state">No kids added yet</p>';
    } else {
        kidsList.innerHTML = kids.map(kid => {
            const assignedChores = appData.getChoresByKid(kid.id).filter(c => c.status !== 'approved').length;

            return `
                <div class="kid-card">
                    <h3>${kid.name}</h3>
                    <div class="kid-points">${kid.points}</div>
                    <div class="kid-chores">
                        <strong>${assignedChores}</strong> chores pending
                    </div>
                    <div class="kid-actions">
                        <button class="btn btn-secondary" style="font-size: 12px; padding: 8px;" onclick="editKid('${kid.id}')">Edit</button>
                        <button class="btn btn-danger" style="font-size: 12px; padding: 8px;" onclick="removeKid('${kid.id}')">Remove</button>
                    </div>
                </div>
            `;
        }).join('');
    }
}

function handleAddKid(event) {
    event.preventDefault();

    const name = document.getElementById('kidName').value;
    const username = document.getElementById('kidUsername').value;
    const password = document.getElementById('kidPassword').value;

    if (!name || !username || !password) {
        alert('Please fill in all fields');
        return;
    }

    // Check if username exists
    if (appData.users.some(u => u.username === username)) {
        alert('Username already exists');
        return;
    }

    appData.addKid(name, username, password, currentUser.id);
    alert('Kid added successfully!');
    document.getElementById('addKidForm').reset();
    closeAddKidForm();
    loadKids();
}

function editKid(kidId) {
    const kid = appData.getKidById(kidId);
    if (kid) {
        const newPoints = prompt(`Update points for ${kid.name}:`, kid.points);
        if (newPoints !== null) {
            kid.points = parseInt(newPoints) || 0;
            appData.saveToStorage();
            loadKids();
            loadOverview();
        }
    }
}

function removeKid(kidId) {
    const kid = appData.getKidById(kidId);
    if (confirm(`Are you sure you want to remove ${kid.name}? This will also remove their associated chores.`)) {
        appData.kids = appData.kids.filter(k => k.id !== kidId);
        appData.chores = appData.chores.filter(c => c.assignedTo !== kidId);
        appData.saveToStorage();
        loadKids();
        loadChores();
        loadOverview();
    }
}

// CHORES VIEW
function loadChores() {
    const chores = appData.getChoresByParent(currentUser.id);
    const filterValue = document.getElementById('choreStatusFilter').value;

    let filteredChores = chores;
    if (filterValue !== 'all') {
        filteredChores = chores.filter(c => c.status === filterValue);
    }

    const choresList = document.getElementById('choresList');

    if (filteredChores.length === 0) {
        choresList.innerHTML = '<p class="empty-state">No chores found</p>';
    } else {
        choresList.innerHTML = filteredChores.map(chore => {
            const kid = appData.getKidById(chore.assignedTo);
            const statusBadge = `<span class="chore-status ${chore.status}">${chore.status.charAt(0).toUpperCase() + chore.status.slice(1)}</span>`;

            let actions = `<button class="btn btn-secondary" onclick="editChore('${chore.id}')">Edit</button>`;
            actions += `<button class="btn btn-danger" onclick="deleteChore('${chore.id}')">Delete</button>`;

            if (chore.status === 'completed') {
                actions += `<button class="btn btn-primary" onclick="showApprovePoints('${chore.id}', '${chore.assignedTo}')">Approve Points</button>`;
            }

            return `
                <div class="chore-card ${chore.status}">
                    <h3>${chore.name}</h3>
                    ${statusBadge}
                    <p class="chore-description">${chore.description || 'No description'}</p>
                    <div class="chore-details">
                        <div class="chore-detail"><strong>${chore.points}</strong> points</div>
                        <div class="chore-detail"><strong>Assigned to:</strong> ${kid ? kid.name : 'Unknown'}</div>
                        <div class="chore-detail"><strong>Frequency:</strong> ${chore.frequency}</div>
                    </div>
                    <div class="chore-actions">
                        ${actions}
                    </div>
                </div>
            `;
        }).join('');
    }
}

function filterChores() {
    loadChores();
}

function handleAddChore(event) {
    event.preventDefault();

    const name = document.getElementById('choreName').value;
    const description = document.getElementById('choreDesc').value;
    const points = parseInt(document.getElementById('chorePoints').value);
    const frequency = document.getElementById('choreFreq').value;
    const assignedTo = document.getElementById('assignKid').value;

    if (!name || !points || !frequency || !assignedTo) {
        alert('Please fill in all required fields');
        return;
    }

    appData.addChore(name, description, points, frequency, assignedTo, currentUser.id);
    alert('Chore created and assigned!');
    document.getElementById('addChoreForm').reset();
    closeAddChoreForm();
    loadChores();
    loadKids();
}

function editChore(choreId) {
    const chore = appData.getChoreById(choreId);
    if (!chore) return;

    const name = prompt('Chore name:', chore.name);
    if (name !== null) {
        chore.name = name;
        const points = prompt('Points value:', chore.points);
        if (points !== null) {
            chore.points = parseInt(points);
            appData.saveToStorage();
            loadChores();
        }
    }
}

function deleteChore(choreId) {
    const chore = appData.getChoreById(choreId);
    if (confirm(`Delete chore "${chore.name}"?`)) {
        appData.chores = appData.chores.filter(c => c.id !== choreId);
        appData.saveToStorage();
        loadChores();
    }
}

function showApprovePoints(choreId, kidId) {
    currentApprovalChoreId = choreId;
    currentApprovalKidId = kidId;

    const chore = appData.getChoreById(choreId);
    const kid = appData.getKidById(kidId);
    const transaction = appData.transactions.find(t => t.choreId === choreId && t.kidId === kidId && t.status === 'pending');

    const content = `
        <div class="confirm-details">
            <p><strong>Kid:</strong> ${kid.name}</p>
            <p><strong>Chore:</strong> ${chore.name}</p>
            <p><strong>Points to Award:</strong> ${transaction.points}</p>
            ${transaction.notes ? `<p><strong>Completion Notes:</strong> ${transaction.notes}</p>` : ''}
        </div>
        <p style="text-align: center; margin: 15px 0;">Award these points to ${kid.name}?</p>
    `;

    document.getElementById('approveContent').innerHTML = content;
    showModal('approvePointsModal');
}

function closeApprovePoints() {
    closeModal('approvePointsModal');
    currentApprovalChoreId = null;
    currentApprovalKidId = null;
}

function confirmApprovePoints() {
    if (currentApprovalChoreId && currentApprovalKidId) {
        const result = appData.approveChore(currentApprovalChoreId, currentApprovalKidId);
        if (result) {
            alert(`${result.points} points awarded to ${result.kid.name}!`);
            closeApprovePoints();
            loadChores();
            loadKids();
            loadOverview();
        }
    }
}

// DATA MANAGEMENT
function exportAllData() {
    const csv = appData.exportToCSV('all');
    appData.downloadCSV(csv, 'behavior-app-all-data.csv');
}

function exportKidsData() {
    const csv = appData.exportToCSV('kids');
    appData.downloadCSV(csv, 'behavior-app-kids.csv');
}

function exportChoresData() {
    const csv = appData.exportToCSV('chores');
    appData.downloadCSV(csv, 'behavior-app-chores.csv');
}

function importData() {
    const fileInput = document.getElementById('importFile');
    const file = fileInput.files[0];

    if (!file) {
        alert('Please select a file');
        return;
    }

    const reader = new FileReader();
    reader.onload = (e) => {
        const content = e.target.result;
        if (appData.importFromCSV(content)) {
            alert('Data imported successfully!');
            loadOverview();
            loadKids();
            loadChores();
            fileInput.value = '';
        } else {
            alert('Error importing data. Please check the file format.');
        }
    };
    reader.readAsText(file);
}

function resetAllData() {
    if (confirm('Are you absolutely sure you want to reset ALL data? This cannot be undone!')) {
        if (confirm('This will delete all kids, chores, and transactions. Proceed?')) {
            appData.resetAllData();
            alert('All data has been reset');
            loadOverview();
            loadKids();
            loadChores();
        }
    }
}

// UTILITY
function formatTime(date) {
    const now = new Date();
    const diffMs = now - date;
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMs / 3600000);
    const diffDays = Math.floor(diffMs / 86400000);

    if (diffMins < 1) return 'Just now';
    if (diffMins < 60) return `${diffMins}m ago`;
    if (diffHours < 24) return `${diffHours}h ago`;
    if (diffDays < 7) return `${diffDays}d ago`;

    return date.toLocaleDateString();
}
