// Kid Dashboard Functions
let currentCompleteChoreId = null;

// Initialize kid dashboard
document.addEventListener('DOMContentLoaded', () => {
    currentUser = getCurrentUser();
    if (!currentUser || currentUser.role !== 'kid') {
        window.location.href = 'index.html';
        return;
    }

    updateUserDisplay();
    loadKidDashboard();
});

function loadKidDashboard() {
    updatePointsBalance();
    loadAssignedChores();
    loadCompletedChores();
    loadPointsHistory();
}

function switchKidView(viewName) {
    // Hide all views
    document.querySelectorAll('.kid-view').forEach(view => {
        view.classList.remove('active');
    });

    // Show selected view
    document.getElementById(viewName + 'View').classList.add('active');

    // Update tab buttons
    document.querySelectorAll('.tab-btn').forEach(btn => {
        btn.classList.remove('active');
    });
    event.target.classList.add('active');
}

// POINTS BALANCE
function updatePointsBalance() {
    const points = appData.getKidPoints(currentUser.id);
    document.getElementById('currentPoints').textContent = points;
}

// ASSIGNED CHORES VIEW
function loadAssignedChores() {
    const chores = appData.getChoresByKid(currentUser.id)
        .filter(c => c.status === 'pending');

    const container = document.getElementById('assignedChores');

    if (chores.length === 0) {
        container.innerHTML = '<p class="empty-state">No chores assigned at the moment</p>';
    } else {
        container.innerHTML = chores.map(chore => {
            const dueDate = chore.dueDate ? new Date(chore.dueDate).toLocaleDateString() : 'No due date';

            return `
                <div class="chore-card">
                    <h3>${chore.name}</h3>
                    <p class="chore-description">${chore.description || 'No description'}</p>
                    <div class="chore-details">
                        <div class="chore-detail"><strong>${chore.points}</strong> points</div>
                        <div class="chore-detail"><strong>Frequency:</strong> ${chore.frequency}</div>
                    </div>
                    <button class="btn btn-primary" style="width: 100%; margin-top: 10px;" onclick="markChoreComplete('${chore.id}')">Mark as Complete</button>
                </div>
            `;
        }).join('');
    }
}

function markChoreComplete(choreId) {
    currentCompleteChoreId = choreId;
    const chore = appData.getChoreById(choreId);

    if (!chore) return;

    const choreInfo = `
        <strong>${chore.name}</strong> - ${chore.points} points<br>
        <small>${chore.description || ''}</small>
    `;

    document.getElementById('choreInfo').innerHTML = choreInfo;
    document.getElementById('completeNotes').value = '';
    showModal('markCompleteModal');
}

function closeMarkComplete() {
    closeModal('markCompleteModal');
    currentCompleteChoreId = null;
}

function confirmMarkComplete() {
    if (!currentCompleteChoreId) return;

    const notes = document.getElementById('completeNotes').value;
    const result = appData.completeChore(currentCompleteChoreId, currentUser.id, notes);

    if (result) {
        alert('Chore marked as complete! Waiting for parent approval to earn points.');
        closeMarkComplete();
        loadKidDashboard();
    }
}

// COMPLETED CHORES VIEW
function loadCompletedChores() {
    const chores = appData.getChoresByKid(currentUser.id)
        .filter(c => c.status === 'completed' || c.status === 'approved')
        .sort((a, b) => new Date(b.completedAt || b.createdAt) - new Date(a.completedAt || a.createdAt));

    const container = document.getElementById('completedChores');

    if (chores.length === 0) {
        container.innerHTML = '<p class="empty-state">No completed chores yet</p>';
    } else {
        container.innerHTML = chores.map(chore => {
            const statusClass = chore.status === 'approved' ? 'approved' : 'completed';
            const statusText = chore.status === 'approved' ? '✓ Approved' : '⏳ Pending Review';
            const completedDate = chore.completedAt ? new Date(chore.completedAt).toLocaleDateString() : '';

            let statusColor = chore.status === 'approved' ? '#4CAF50' : '#ff9800';

            return `
                <div class="chore-card ${statusClass}">
                    <h3>${chore.name}</h3>
                    <p class="chore-description">${chore.description || 'No description'}</p>
                    <div class="chore-details">
                        <div class="chore-detail"><strong>${chore.points}</strong> points</div>
                        <div class="chore-detail"><strong>Completed:</strong> ${completedDate}</div>
                    </div>
                    <div style="margin-top: 10px;">
                        <span class="chore-status ${statusClass}" style="background: rgba(${statusColor === '#4CAF50' ? '76, 175, 80' : '255, 152, 0'}, 0.2); color: ${statusColor};">
                            ${statusText}
                        </span>
                    </div>
                    ${chore.completionNotes ? `<p style="margin-top: 10px; padding: 10px; background: #f5f5f5; border-radius: 4px; font-size: 13px;"><strong>Your notes:</strong> ${chore.completionNotes}</p>` : ''}
                </div>
            `;
        }).join('');
    }
}

// POINTS HISTORY VIEW
function loadPointsHistory() {
    const transactions = appData.getTransactionsByKid(currentUser.id);

    const container = document.getElementById('pointsHistory');

    if (transactions.length === 0) {
        container.innerHTML = '<p class="empty-state">No point transactions yet</p>';
    } else {
        container.innerHTML = transactions.map(trans => {
            const date = new Date(trans.createdAt);
            const dateStr = date.toLocaleDateString() + ' ' + date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

            let description = '';
            let pointsClass = '';

            if (trans.type === 'chore_completion') {
                const chore = appData.getChoreById(trans.choreId);
                description = chore ? `Completed: ${chore.name}` : 'Completed a chore';
                pointsClass = trans.status === 'approved' ? 'positive' : '';
            } else if (trans.type === 'bonus') {
                description = trans.description || 'Bonus points';
                pointsClass = 'positive';
            } else {
                description = trans.description || 'Point adjustment';
            }

            // Add status indicator
            let statusText = '';
            if (trans.type === 'chore_completion') {
                if (trans.status === 'pending') {
                    statusText = ' (Pending Approval)';
                } else if (trans.status === 'approved') {
                    statusText = ' (Approved)';
                } else if (trans.status === 'rejected') {
                    statusText = ' (Rejected)';
                }
            }

            return `
                <div class="history-item">
                    <div class="history-text">
                        <div>${description}${statusText}</div>
                        <div class="history-date">${dateStr}</div>
                    </div>
                    <div class="history-points ${pointsClass}">
                        ${trans.status === 'approved' || trans.type === 'bonus' ? '+' : ''}${trans.points}
                    </div>
                </div>
            `;
        }).join('');
    }
}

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
