// Car Maintenance Tracker - Complete JavaScript File

// Enhanced data structure
let carData = {
    vehicle: {
        make: '',
        model: '',
        year: '',
        mileage: 0
    },
    oilChanges: [],
    services: [],
    reminders: [],
    parts: [],
    settings: {
        oilChangeInterval: 5000,
        defaultOilType: 'Synthetic'
    }
};

// Chart instances
let monthlyCostChart = null;
let serviceTypeChart = null;

// Initialize the application
document.addEventListener('DOMContentLoaded', function() {
    loadData();
    setupEventListeners();
    renderDashboard();
    renderOilChanges();
    renderServices();
    renderReminders();
    renderStatistics();
    renderPartsInventory();
});

// Local Storage Functions
function saveData() {
    localStorage.setItem('carMaintenanceData', JSON.stringify(carData));
}

function loadData() {
    const saved = localStorage.getItem('carMaintenanceData');
    if (saved) {
        carData = JSON.parse(saved);
    }
}

// Event Listeners
function setupEventListeners() {
    // Tab switching
    document.querySelectorAll('.tab-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            const tabName = btn.getAttribute('data-tab');
            switchTab(tabName);
        });
    });

    // Reminder filters
    document.querySelectorAll('.filter-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            filterReminders(btn.getAttribute('data-filter'));
        });
    });

    // Close modals when clicking outside
    window.addEventListener('click', (e) => {
        if (e.target.classList.contains('modal')) {
            e.target.style.display = 'none';
        }
    });

    // Set default date for modals
    document.getElementById('oilChangeDate').value = new Date().toISOString().split('T')[0];
    document.getElementById('serviceDate').value = new Date().toISOString().split('T')[0];
}

// Tab Management
function switchTab(tabName) {
    document.querySelectorAll('.tab-btn').forEach(btn => btn.classList.remove('active'));
    document.querySelectorAll('.tab-content').forEach(content => content.classList.remove('active'));
    
    document.querySelector(`[data-tab="${tabName}"]`).classList.add('active');
    document.getElementById(tabName).classList.add('active');

    // Render specific content for statistics tab
    if (tabName === 'statistics') {
        renderStatistics();
    }
}

// Export/Import Functions
function exportData() {
    const dataStr = JSON.stringify(carData, null, 2);
    const dataBlob = new Blob([dataStr], {type: 'application/json'});
    const url = URL.createObjectURL(dataBlob);
    
    const link = document.createElement('a');
    link.href = url;
    link.download = `car-maintenance-data-${new Date().toISOString().split('T')[0]}.json`;
    link.click();
    
    URL.revokeObjectURL(url);
    showNotification('Data exported successfully!');
}

function importData() {
    document.getElementById('importFile').click();
}

function handleFileImport(event) {
    const file = event.target.files[0];
    if (file) {
        const reader = new FileReader();
        reader.onload = function(e) {
            try {
                const importedData = JSON.parse(e.target.result);
                carData = importedData;
                saveData();
                renderDashboard();
                renderOilChanges();
                renderServices();
                renderReminders();
                renderStatistics();
                renderPartsInventory();
                showNotification('Data imported successfully!');
            } catch (error) {
                showNotification('Error importing data. Please check file format.', 'error');
            }
        };
        reader.readAsText(file);
    }
    event.target.value = '';
}

// Vehicle Information
function saveVehicleInfo() {
    carData.vehicle = {
        make: document.getElementById('vehicleMake').value,
        model: document.getElementById('vehicleModel').value,
        year: document.getElementById('vehicleYear').value,
        mileage: parseInt(document.getElementById('vehicleMileage').value) || 0
    };
    
    saveData();
    renderDashboard();
    renderStatistics();
    showNotification('Vehicle information saved successfully!');
}

function loadVehicleInfo() {
    document.getElementById('vehicleMake').value = carData.vehicle.make || '';
    document.getElementById('vehicleModel').value = carData.vehicle.model || '';
    document.getElementById('vehicleYear').value = carData.vehicle.year || '';
    document.getElementById('vehicleMileage').value = carData.vehicle.mileage || '';
}

// Oil Change Management
function showOilSettings() {
    const panel = document.getElementById('oilSettingsPanel');
    panel.style.display = panel.style.display === 'none' ? 'block' : 'none';
    
    if (panel.style.display === 'block') {
        document.getElementById('oilChangeInterval').value = carData.settings.oilChangeInterval;
        document.getElementById('defaultOilType').value = carData.settings.defaultOilType;
    }
}

function saveOilSettings() {
    carData.settings.oilChangeInterval = parseInt(document.getElementById('oilChangeInterval').value);
    carData.settings.defaultOilType = document.getElementById('defaultOilType').value;
    saveData();
    renderDashboard();
    showNotification('Oil settings saved successfully!');
}

function showOilChangeModal() {
    document.getElementById('oilChangeModal').style.display = 'block';
    document.getElementById('oilChangeDate').value = new Date().toISOString().split('T')[0];
    document.getElementById('oilChangeType').value = carData.settings.defaultOilType;
}

function closeOilChangeModal() {
    document.getElementById('oilChangeModal').style.display = 'none';
}

function addOilChange() {
    const oilChange = {
        id: Date.now(),
        date: document.getElementById('oilChangeDate').value,
        mileage: parseInt(document.getElementById('oilChangeMileage').value),
        type: document.getElementById('oilChangeType').value,
        cost: parseFloat(document.getElementById('oilChangeCost').value) || 0,
        notes: document.getElementById('oilChangeNotes').value
    };
    
    carData.oilChanges.push(oilChange);
    carData.oilChanges.sort((a, b) => new Date(b.date) - new Date(a.date));
    
    saveData();
    closeOilChangeModal();
    renderOilChanges();
    renderDashboard();
    renderStatistics();
    showNotification('Oil change record added successfully!');
}

function deleteOilChange(id) {
    if (confirm('Are you sure you want to delete this oil change record?')) {
        carData.oilChanges = carData.oilChanges.filter(change => change.id !== id);
        saveData();
        renderOilChanges();
        renderDashboard();
        renderStatistics();
        showNotification('Oil change record deleted!');
    }
}

function renderOilChanges() {
    const container = document.getElementById('oilChangeHistory');
    
    if (carData.oilChanges.length === 0) {
        container.innerHTML = `
            <div class="empty-state">
                <i class="fas fa-oil-can"></i>
                <h3>No Oil Change Records</h3>
                <p>Add your first oil change record to start tracking maintenance.</p>
            </div>
        `;
        return;
    }
    
    container.innerHTML = carData.oilChanges.map(change => `
        <div class="record-item">
            <div class="record-header">
                <span class="record-title">Oil Change - ${change.type}</span>
                <span class="record-date">${formatDate(change.date)}</span>
            </div>
            <div class="record-details">
                <div class="detail-item">
                    <span class="detail-label">Mileage</span>
                    <span class="detail-value">${change.mileage.toLocaleString()} miles</span>
                </div>
                <div class="detail-item">
                    <span class="detail-label">Oil Type</span>
                    <span class="detail-value">${change.type}</span>
                </div>
                ${change.cost > 0 ? `
                <div class="detail-item">
                    <span class="detail-label">Cost</span>
                    <span class="detail-value">$${change.cost.toFixed(2)}</span>
                </div>
                ` : ''}
                ${change.notes ? `
                <div class="detail-item">
                    <span class="detail-label">Notes</span>
                    <span class="detail-value">${change.notes}</span>
                </div>
                ` : ''}
            </div>
            <div class="record-actions">
                <button onclick="deleteOilChange(${change.id})" class="btn btn-danger">Delete</button>
            </div>
        </div>
    `).join('');
}

// Service Management
function showServiceModal() {
    document.getElementById('serviceModal').style.display = 'block';
    document.getElementById('serviceDate').value = new Date().toISOString().split('T')[0];
}

function closeServiceModal() {
    document.getElementById('serviceModal').style.display = 'none';
}

function addService() {
    const service = {
        id: Date.now(),
        date: document.getElementById('serviceDate').value,
        type: document.getElementById('serviceType').value,
        mileage: parseInt(document.getElementById('serviceMileage').value),
        cost: parseFloat(document.getElementById('serviceCost').value) || 0,
        location: document.getElementById('serviceLocation').value,
        notes: document.getElementById('serviceNotes').value
    };
    
    carData.services.push(service);
    carData.services.sort((a, b) => new Date(b.date) - new Date(a.date));
    
    saveData();
    closeServiceModal();
    renderServices();
    renderDashboard();
    renderStatistics();
    showNotification('Service record added successfully!');
}

function deleteService(id) {
    if (confirm('Are you sure you want to delete this service record?')) {
        carData.services = carData.services.filter(service => service.id !== id);
        saveData();
        renderServices();
        renderDashboard();
        renderStatistics();
        showNotification('Service record deleted!');
    }
}

function renderServices() {
    const container = document.getElementById('serviceHistory');
    
    if (carData.services.length === 0) {
        container.innerHTML = `
            <div class="empty-state">
                <i class="fas fa-cogs"></i>
                <h3>No Service Records</h3>
                <p>Add your first service record to start tracking maintenance.</p>
            </div>
        `;
        return;
    }
    
    container.innerHTML = carData.services.map(service => `
        <div class="record-item">
            <div class="record-header">
                <span class="record-title">${service.type}</span>
                <span class="record-date">${formatDate(service.date)}</span>
            </div>
            <div class="record-details">
                <div class="detail-item">
                    <span class="detail-label">Mileage</span>
                    <span class="detail-value">${service.mileage.toLocaleString()} miles</span>
                </div>
                <div class="detail-item">
                    <span class="detail-label">Cost</span>
                    <span class="detail-value">$${service.cost.toFixed(2)}</span>
                </div>
                ${service.location ? `
                <div class="detail-item">
                    <span class="detail-label">Location</span>
                    <span class="detail-value">${service.location}</span>
                </div>
                ` : ''}
                ${service.notes ? `
                <div class="detail-item">
                    <span class="detail-label">Notes</span>
                    <span class="detail-value">${service.notes}</span>
                </div>
                ` : ''}
            </div>
            <div class="record-actions">
                <button onclick="deleteService(${service.id})" class="btn btn-danger">Delete</button>
            </div>
        </div>
    `).join('');
}

// Parts Inventory Management
function showPartsInventory() {
    const panel = document.getElementById('partsInventoryPanel');
    panel.style.display = panel.style.display === 'none' ? 'block' : 'none';
}

function addPart() {
    const part = {
        id: Date.now(),
        name: document.getElementById('partName').value,
        partNumber: document.getElementById('partNumber').value,
        replacementInterval: parseInt(document.getElementById('replacementInterval').value),
        lastReplaced: parseInt(document.getElementById('lastReplaced').value) || 0
    };
    
    carData.parts.push(part);
    saveData();
    renderPartsInventory();
    
    // Clear form
    document.getElementById('partName').value = '';
    document.getElementById('partNumber').value = '';
    document.getElementById('replacementInterval').value = '';
    document.getElementById('lastReplaced').value = '';
    
    showNotification('Part added to inventory!');
}

function deletePart(id) {
    if (confirm('Are you sure you want to delete this part?')) {
        carData.parts = carData.parts.filter(part => part.id !== id);
        saveData();
        renderPartsInventory();
        showNotification('Part removed from inventory!');
    }
}

function renderPartsInventory() {
    const container = document.getElementById('partsInventoryList');
    
    if (carData.parts.length === 0) {
        container.innerHTML = '<p>No parts in inventory. Add parts to track replacement schedules.</p>';
        return;
    }
    
    container.innerHTML = carData.parts.map(part => {
        const nextReplacement = part.lastReplaced + part.replacementInterval;
        const isOverdue = carData.vehicle.mileage >= nextReplacement;
        const milesUntilReplacement = nextReplacement - carData.vehicle.mileage;
        
        return `
            <div class="part-item ${isOverdue ? 'overdue' : ''}">
                <div class="part-header">
                    <div>
                        <div class="part-name">${part.name}</div>
                        <div class="part-number">${part.partNumber}</div>
                    </div>
                    <button onclick="deletePart(${part.id})" class="btn btn-danger">Delete</button>
                </div>
                <div class="part-details">
                    <div class="detail-item">
                        <span class="detail-label">Replacement Interval</span>
                        <span class="detail-value">${part.replacementInterval.toLocaleString()} miles</span>
                    </div>
                    <div class="detail-item">
                        <span class="detail-label">Last Replaced</span>
                        <span class="detail-value">${part.lastReplaced.toLocaleString()} miles</span>
                    </div>
                    <div class="detail-item">
                        <span class="detail-label">Next Replacement</span>
                        <span class="detail-value">${nextReplacement.toLocaleString()} miles</span>
                    </div>
                    <div class="detail-item">
                        <span class="detail-label">Status</span>
                        <span class="detail-value ${isOverdue ? 'overdue' : ''}">
                            ${isOverdue ? 'Overdue' : `${milesUntilReplacement.toLocaleString()} miles remaining`}
                        </span>
                    </div>
                </div>
            </div>
        `;
    }).join('');
}

// Reminder Management
function showReminderModal() {
    document.getElementById('reminderModal').style.display = 'block';
}

function closeReminderModal() {
    document.getElementById('reminderModal').style.display = 'none';
}

function toggleReminderFields() {
    const type = document.getElementById('reminderType').value;
    const mileageGroup = document.getElementById('mileageGroup');
    const dateGroup = document.getElementById('dateGroup');
    
    if (type === 'mileage') {
        mileageGroup.style.display = 'block';
        dateGroup.style.display = 'none';
    } else {
        mileageGroup.style.display = 'none';
        dateGroup.style.display = 'block';
    }
}

function addReminder() {
    const type = document.getElementById('reminderType').value;
    const reminder = {
        id: Date.now(),
        title: document.getElementById('reminderTitle').value,
        type: type,
        targetMileage: type === 'mileage' ? parseInt(document.getElementById('reminderMileage').value) : null,
        targetDate: type === 'date' ? document.getElementById('reminderDate').value : null,
        priority: document.getElementById('reminderPriority').value,
        notes: document.getElementById('reminderNotes').value,
        completed: false,
        createdAt: new Date().toISOString()
    };
    
    carData.reminders.push(reminder);
    saveData();
    closeReminderModal();
    renderReminders();
    renderDashboard();
    renderStatistics();
    showNotification('Reminder added successfully!');
}

function toggleReminder(id) {
    const reminder = carData.reminders.find(r => r.id === id);
    if (reminder) {
        reminder.completed = !reminder.completed;
        saveData();
        renderReminders();
        renderDashboard();
        renderStatistics();
    }
}

function deleteReminder(id) {
    if (confirm('Are you sure you want to delete this reminder?')) {
        carData.reminders = carData.reminders.filter(reminder => reminder.id !== id);
        saveData();
        renderReminders();
        renderDashboard();
        renderStatistics();
        showNotification('Reminder deleted!');
    }
}

function filterReminders(filter) {
    const reminders = document.querySelectorAll('.reminder-item');
    reminders.forEach(reminder => {
        const isCompleted = reminder.classList.contains('completed');
        const isOverdue = reminder.classList.contains('overdue');
        
        let show = true;
        switch(filter) {
            case 'overdue':
                show = isOverdue && !isCompleted;
                break;
            case 'upcoming':
                show = !isOverdue && !isCompleted;
                break;
            case 'completed':
                show = isCompleted;
                break;
            default:
                show = true;
        }
        
        reminder.style.display = show ? 'block' : 'none';
    });
}

function renderReminders() {
    const container = document.getElementById('remindersList');
    
    if (carData.reminders.length === 0) {
        container.innerHTML = `
            <div class="empty-state">
                <i class="fas fa-bell"></i>
                <h3>No Reminders</h3>
                <p>Add your first maintenance reminder to stay on top of vehicle care.</p>
            </div>
        `;
        return;
    }
    
    const sortedReminders = carData.reminders.sort((a, b) => {
        if (a.completed !== b.completed) return a.completed ? 1 : -1;
        return new Date(a.createdAt) - new Date(b.createdAt);
    });
    
    container.innerHTML = sortedReminders.map(reminder => {
        const isOverdue = isReminderOverdue(reminder);
        const statusClass = reminder.completed ? 'completed' : (isOverdue ? 'overdue' : '');
        
        return `
            <div class="reminder-item ${statusClass}">
                <div class="record-header">
                    <span class="record-title">
                        ${reminder.completed ? '✓ ' : ''}${reminder.title}
                        <span class="reminder-priority priority-${reminder.priority}">${reminder.priority}</span>
                    </span>
                    <span class="record-date">
                        ${reminder.type === 'mileage' ? 
                            `Target: ${reminder.targetMileage?.toLocaleString()} miles` : 
                            `Target: ${formatDate(reminder.targetDate)}`
                        }
                    </span>
                </div>
                ${reminder.notes ? `
                <div class="record-details">
                    <div class="detail-item">
                        <span class="detail-label">Notes</span>
                        <span class="detail-value">${reminder.notes}</span>
                    </div>
                </div>
                ` : ''}
                <div class="record-actions">
                    <button onclick="toggleReminder(${reminder.id})" class="btn btn-secondary">
                        ${reminder.completed ? 'Mark Incomplete' : 'Mark Complete'}
                    </button>
                    <button onclick="deleteReminder(${reminder.id})" class="btn btn-danger">Delete</button>
                </div>
            </div>
        `;
    }).join('');
}

function isReminderOverdue(reminder) {
    if (reminder.completed) return false;
    
    if (reminder.type === 'mileage' && reminder.targetMileage) {
        return carData.vehicle.mileage >= reminder.targetMileage;
    }
    
    if (reminder.type === 'date' && reminder.targetDate) {
        return new Date() > new Date(reminder.targetDate);
    }
    
    return false;
}

// Statistics and Analytics
function renderStatistics() {
    updateStatistics();
    renderCharts();
}

function updateStatistics() {
    // Update dashboard stats
    document.getElementById('totalOilChanges').textContent = carData.oilChanges.length;
    document.getElementById('totalServices').textContent = carData.services.length;
    document.getElementById('activeReminders').textContent = carData.reminders.filter(r => !r.completed).length;
    
    const totalCost = calculateTotalCost();
    document.getElementById('totalCost').textContent = `$${totalCost.toFixed(2)}`;
    
    // Update statistics page
    document.getElementById('totalSpent').textContent = `$${totalCost.toFixed(2)}`;
    
    const avgServiceCost = carData.services.length > 0 ? 
        totalCost / carData.services.length : 0;
    document.getElementById('avgServiceCost').textContent = `$${avgServiceCost.toFixed(2)}`;
    
    const thisYearCost = calculateThisYearCost();
    document.getElementById('thisYearCost').textContent = `$${thisYearCost.toFixed(2)}`;
    
    // Frequency stats
    document.getElementById('oilChangeFreq').textContent = carData.oilChanges.length;
    document.getElementById('serviceFreq').textContent = carData.services.length;
    
    const milesDriven = calculateMilesDriven();
    document.getElementById('milesDriven').textContent = milesDriven.toLocaleString();
    
    // Reminder stats
    const activeReminders = carData.reminders.filter(r => !r.completed);
    const overdueReminders = activeReminders.filter(r => isReminderOverdue(r));
    const completedReminders = carData.reminders.filter(r => r.completed);
    
    document.getElementById('activeRemindersCount').textContent = activeReminders.length;
    document.getElementById('overdueRemindersCount').textContent = overdueReminders.length;
    document.getElementById('completedRemindersCount').textContent = completedReminders.length;
}

function calculateTotalCost() {
    const oilChangeCosts = carData.oilChanges.reduce((sum, change) => sum + (change.cost || 0), 0);
    const serviceCosts = carData.services.reduce((sum, service) => sum + (service.cost || 0), 0);
    return oilChangeCosts + serviceCosts;
}

function calculateThisYearCost() {
    const currentYear = new Date().getFullYear();
    const oilChangeCosts = carData.oilChanges
        .filter(change => new Date(change.date).getFullYear() === currentYear)
        .reduce((sum, change) => sum + (change.cost || 0), 0);
    const serviceCosts = carData.services
        .filter(service => new Date(service.date).getFullYear() === currentYear)
        .reduce((sum, service) => sum + (service.cost || 0), 0);
    return oilChangeCosts + serviceCosts;
}

function calculateMilesDriven() {
    if (carData.oilChanges.length === 0) return 0;
    const firstOilChange = carData.oilChanges[carData.oilChanges.length - 1];
    return carData.vehicle.mileage - firstOilChange.mileage;
}

function renderCharts() {
    renderMonthlyCostChart();
    renderServiceTypeChart();
}

function renderMonthlyCostChart() {
    const ctx = document.getElementById('monthlyCostChart');
    if (!ctx) return;
    
    if (monthlyCostChart) {
        monthlyCostChart.destroy();
    }
    
    const monthlyData = getMonthlyCostData();
    
    monthlyCostChart = new Chart(ctx, {
        type: 'line',
        data: {
            labels: monthlyData.labels,
            datasets: [{
                label: 'Monthly Costs ($)',
                data: monthlyData.data,
                borderColor: '#667eea',
                backgroundColor: 'rgba(102, 126, 234, 0.1)',
                tension: 0.4
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            scales: {
                y: {
                    beginAtZero: true,
                    ticks: {
                        callback: function(value) {
                            return '$' + value;
                        }
                    }
                }
            }
        }
    });
}

function renderServiceTypeChart() {
    const ctx = document.getElementById('serviceTypeChart');
    if (!ctx) return;
    
    if (serviceTypeChart) {
        serviceTypeChart.destroy();
    }
    
    const serviceTypeData = getServiceTypeData();
    
    serviceTypeChart = new Chart(ctx, {
        type: 'doughnut',
        data: {
            labels: serviceTypeData.labels,
            datasets: [{
                data: serviceTypeData.data,
                backgroundColor: [
                    '#667eea',
                    '#764ba2',
                    '#f093fb',
                    '#f5576c',
                    '#4facfe',
                    '#00f2fe'
                ]
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    position: 'bottom'
                }
            }
        }
    });
}

function getMonthlyCostData() {
    const monthlyCosts = {};
    const currentYear = new Date().getFullYear();
    
    // Initialize all months
    for (let i = 1; i <= 12; i++) {
        monthlyCosts[i] = 0;
    }
    
    // Add oil change costs
    carData.oilChanges.forEach(change => {
        const date = new Date(change.date);
        if (date.getFullYear() === currentYear) {
            monthlyCosts[date.getMonth() + 1] += change.cost || 0;
        }
    });
    
    // Add service costs
    carData.services.forEach(service => {
        const date = new Date(service.date);
        if (date.getFullYear() === currentYear) {
            monthlyCosts[date.getMonth() + 1] += service.cost || 0;
        }
    });
    
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 
                   'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    
    return {
        labels: months,
        data: Object.values(monthlyCosts)
    };
}

function getServiceTypeData() {
    const serviceTypes = {};
    
    carData.services.forEach(service => {
        serviceTypes[service.type] = (serviceTypes[service.type] || 0) + 1;
    });
    
    return {
        labels: Object.keys(serviceTypes),
        data: Object.values(serviceTypes)
    };
}

// Report Generation
function generateReport() {
    const report = generateMaintenanceReport();
    const blob = new Blob([report], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    
    const link = document.createElement('a');
    link.href = url;
    link.download = `maintenance-report-${new Date().toISOString().split('T')[0]}.txt`;
    link.click();
    
    URL.revokeObjectURL(url);
    showNotification('Report generated successfully!');
}

function generateMaintenanceReport() {
    const vehicle = carData.vehicle;
    const totalCost = calculateTotalCost();
    const thisYearCost = calculateThisYearCost();
    
    let report = `CAR MAINTENANCE REPORT
Generated on: ${new Date().toLocaleDateString()}
===============================================

VEHICLE INFORMATION:
Make: ${vehicle.make || 'Not specified'}
Model: ${vehicle.model || 'Not specified'}
Year: ${vehicle.year || 'Not specified'}
Current Mileage: ${vehicle.mileage.toLocaleString()} miles

MAINTENANCE SUMMARY:
Total Oil Changes: ${carData.oilChanges.length}
Total Services: ${carData.services.length}
Total Cost: $${totalCost.toFixed(2)}
This Year Cost: $${thisYearCost.toFixed(2)}

REMINDERS:
Active: ${carData.reminders.filter(r => !r.completed).length}
Overdue: ${carData.reminders.filter(r => !r.completed && isReminderOverdue(r)).length}
Completed: ${carData.reminders.filter(r => r.completed).length}

RECENT OIL CHANGES:
${carData.oilChanges.slice(0, 5).map(change => 
    `- ${formatDate(change.date)}: ${change.type} oil at ${change.mileage.toLocaleString()} miles ($${change.cost.toFixed(2)})`
).join('\n')}

RECENT SERVICES:
${carData.services.slice(0, 5).map(service => 
    `- ${formatDate(service.date)}: ${service.type} at ${service.mileage.toLocaleString()} miles ($${service.cost.toFixed(2)})`
).join('\n')}

ACTIVE REMINDERS:
${carData.reminders.filter(r => !r.completed).map(reminder => 
    `- ${reminder.title} (${reminder.priority} priority)`
).join('\n')}

===============================================
End of Report`;

    return report;
}

// Dashboard Rendering
function renderDashboard() {
    loadVehicleInfo();
    renderUpcomingMaintenance();
    renderRecentActivity();
    updateStatistics();
}

function renderUpcomingMaintenance() {
    const container = document.getElementById('upcomingMaintenance');
    const upcoming = [];
    
    // Check oil change due
    if (carData.oilChanges.length > 0) {
        const lastOilChange = carData.oilChanges[0];
        const nextOilChangeMileage = lastOilChange.mileage + carData.settings.oilChangeInterval;
        const milesUntilOilChange = nextOilChangeMileage - carData.vehicle.mileage;
        
        if (milesUntilOilChange <= 1000) {
            upcoming.push({
                type: 'Oil Change',
                description: `${milesUntilOilChange} miles until due`,
                priority: milesUntilOilChange <= 0 ? 'high' : 'medium'
            });
        }
    }
    
    // Check parts due for replacement
    carData.parts.forEach(part => {
        const nextReplacement = part.lastReplaced + part.replacementInterval;
        const milesUntilReplacement = nextReplacement - carData.vehicle.mileage;
        
        if (milesUntilReplacement <= 1000) {
            upcoming.push({
                type: part.name,
                description: `${milesUntilReplacement} miles until replacement`,
                priority: milesUntilReplacement <= 0 ? 'high' : 'medium'
            });
        }
    });
    
    // Check overdue reminders
    carData.reminders.forEach(reminder => {
        if (!reminder.completed && isReminderOverdue(reminder)) {
            upcoming.push({
                type: reminder.title,
                description: 'Overdue',
                priority: 'high'
            });
        }
    });
    
    if (upcoming.length === 0) {
        container.innerHTML = '<p>No upcoming maintenance due.</p>';
        return;
    }
    
    container.innerHTML = upcoming.map(item => `
        <div class="record-item">
            <div class="record-header">
                <span class="record-title">${item.type}</span>
                <span class="reminder-priority priority-${item.priority}">${item.priority}</span>
            </div>
            <p>${item.description}</p>
        </div>
    `).join('');
}

function renderRecentActivity() {
    const container = document.getElementById('recentActivity');
    const allActivities = [];
    
    // Combine oil changes and services
    carData.oilChanges.forEach(change => {
        allActivities.push({
            type: 'Oil Change',
            date: change.date,
            description: `${change.type} oil at ${change.mileage.toLocaleString()} miles`
        });
    });
    
    carData.services.forEach(service => {
        allActivities.push({
            type: 'Service',
            date: service.date,
            description: `${service.type} - $${service.cost.toFixed(2)}`
        });
    });
    
    // Sort by date and take last 5
    const recent = allActivities
        .sort((a, b) => new Date(b.date) - new Date(a.date))
        .slice(0, 5);
    
    if (recent.length === 0) {
        container.innerHTML = '<p>No recent activity.</p>';
        return;
    }
    
    container.innerHTML = recent.map(activity => `
        <div class="record-item">
            <div class="record-header">
                <span class="record-title">${activity.type}</span>
                <span class="record-date">${formatDate(activity.date)}</span>
            </div>
            <p>${activity.description}</p>
        </div>
    `).join('');
}

// Utility Functions
function formatDate(dateString) {
    return new Date(dateString).toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric'
    });
}

function showNotification(message, type = 'success') {
    const notification = document.createElement('div');
    const bgColor = type === 'error' ? '#dc3545' : '#28a745';
    
    notification.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        background: ${bgColor};
        color: white;
        padding: 15px 20px;
        border-radius: 8px;
        box-shadow: 0 4px 15px rgba(0,0,0,0.2);
        z-index: 10000;
        animation: slideInRight 0.3s ease;
        max-width: 300px;
    `;
    notification.textContent = message;
    
    document.body.appendChild(notification);
    
    setTimeout(() => {
        notification.remove();
    }, 3000);
}

// Add CSS animation for notification
const style = document.createElement('style');
style.textContent = `
    @keyframes slideInRight {
        from { transform: translateX(100%); opacity: 0; }
        to { transform: translateX(0); opacity: 1; }
    }
`;
document.head.appendChild(style);

// Form event listeners
document.addEventListener('DOMContentLoaded', function() {
    // Oil change form
    const oilChangeForm = document.getElementById('oilChangeForm');
    if (oilChangeForm) {
        oilChangeForm.addEventListener('submit', function(e) {
            e.preventDefault();
            addOilChange();
        });
    }
    
    // Service form
    const serviceForm = document.getElementById('serviceForm');
    if (serviceForm) {
        serviceForm.addEventListener('submit', function(e) {
            e.preventDefault();
            addService();
        });
    }
    
    // Reminder form
    const reminderForm = document.getElementById('reminderForm');
    if (reminderForm) {
        reminderForm.addEventListener('submit', function(e) {
            e.preventDefault();
            addReminder();
        });
    }
}); 