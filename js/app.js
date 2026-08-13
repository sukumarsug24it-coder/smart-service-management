// ============================================================
//  CONFIG
// ============================================================
const API_BASE = 'http://localhost:8080/api';
const DEMO_CREDENTIALS = { username: 'admin', password: 'admin123' };

// ============================================================
//  STATE
// ============================================================
let currentPage = 'dashboard';
let charts = {};
let allServices = [];
let allProviders = [];
let allCustomers = [];
let allBookings = [];
let allCategories = [];

// ============================================================
//  DOM REFS
// ============================================================
const $ = id => document.getElementById(id);
const landingPage = $('landingPage');
const loginModal = $('loginModal');
const loginForm = $('loginForm');
const loginError = $('loginError');
const loginSuccess = $('loginSuccess');
const goToLoginBtn = $('goToLoginBtn');
const closeLoginModalBtn = $('closeLoginModalBtn');
const appMain = $('appMain');
const sidebar = $('sidebar');
const sidebarOverlay = $('sidebarOverlay');
const hamburgerBtn = $('hamburgerBtn');
const darkToggle = $('darkToggle');
const logoutBtn = $('logoutBtn');
const modalOverlay = $('modalOverlay');
const modalContent = $('modalContent');
const modalTitle = $('modalTitle');
const modalBody = $('modalBody');
const modalCloseBtn = $('modalCloseBtn');
const toastContainer = $('toastContainer');

// ============================================================
//  TOAST SYSTEM
// ============================================================
function showToast(message, type = 'success') {
    const icons = { success: 'fa-check-circle', error: 'fa-circle-exclamation', warning: 'fa-triangle-exclamation' };
    const el = document.createElement('div');
    el.className = `toast ${type}`;
    el.innerHTML = `
        <span class="toast-icon"><i class="fa-solid ${icons[type] || icons.success}"></i></span>
        <span class="toast-msg">${message}</span>
        <button class="toast-close"><i class="fa-solid fa-xmark"></i></button>
    `;
    el.querySelector('.toast-close').addEventListener('click', () => el.remove());
    toastContainer.appendChild(el);
    setTimeout(() => { if (el.parentNode) el.remove(); }, 4000);
}

// ============================================================
//  LANDING PAGE → LOGIN MODAL
// ============================================================
goToLoginBtn.addEventListener('click', () => {
    loginModal.classList.add('show');
});
closeLoginModalBtn.addEventListener('click', () => {
    loginModal.classList.remove('show');
});
loginModal.addEventListener('click', (e) => {
    if (e.target === loginModal) loginModal.classList.remove('show');
});

// ============================================================
//  LOGIN
// ============================================================
function checkAuth() {
    const logged = localStorage.getItem('ssm_logged') === 'true';
    if (logged) {
        landingPage.style.display = 'none';
        loginModal.classList.remove('show');
        appMain.style.display = 'block';
        initApp();
    } else {
        landingPage.style.display = 'flex';
        appMain.style.display = 'none';
    }
}

loginForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const u = $('username').value.trim();
    const p = $('password').value.trim();
    if (u === DEMO_CREDENTIALS.username && p === DEMO_CREDENTIALS.password) {
        loginError.classList.remove('show');
        loginSuccess.classList.add('show');
        localStorage.setItem('ssm_logged', 'true');
        localStorage.setItem('ssm_user', u);
        setTimeout(() => {
            loginSuccess.classList.remove('show');
            loginModal.classList.remove('show');
            checkAuth();
        }, 600);
    } else {
        loginSuccess.classList.remove('show');
        loginError.classList.add('show');
        setTimeout(() => loginError.classList.remove('show'), 3000);
    }
});

// Toggle password visibility
$('togglePwd').addEventListener('click', () => {
    const inp = $('password');
    const icon = $('togglePwd').querySelector('i');
    if (inp.type === 'password') { inp.type = 'text';
        icon.className = 'fa-solid fa-eye-slash'; } else { inp.type = 'password';
        icon.className = 'fa-solid fa-eye'; }
});

// ============================================================
//  LOGOUT
// ============================================================
logoutBtn.addEventListener('click', () => {
    localStorage.removeItem('ssm_logged');
    localStorage.removeItem('ssm_user');
    location.reload();
});

// ============================================================
//  DARK MODE
// ============================================================
function getDarkPref() { return localStorage.getItem('ssm_dark') === 'true'; }

function setDarkPref(v) {
    localStorage.setItem('ssm_dark', String(v));
    document.documentElement.setAttribute('data-theme', v ? 'dark' : '');
    darkToggle.querySelector('i').className = v ? 'fa-solid fa-sun' : 'fa-solid fa-moon';
}
setDarkPref(getDarkPref());
darkToggle.addEventListener('click', () => setDarkPref(!getDarkPref()));

// ============================================================
//  SIDEBAR TOGGLE (mobile)
// ============================================================
function toggleSidebar(open) {
    sidebar.classList.toggle('open', open);
    sidebarOverlay.classList.toggle('show', open);
}
hamburgerBtn.addEventListener('click', () => toggleSidebar(!sidebar.classList.contains('open')));
sidebarOverlay.addEventListener('click', () => toggleSidebar(false));

// ============================================================
//  NAVIGATION
// ============================================================
document.querySelectorAll('.sidebar-nav a[data-page]').forEach(link => {
    link.addEventListener('click', () => {
        const page = link.dataset.page;
        navigateTo(page);
        if (window.innerWidth <= 992) toggleSidebar(false);
    });
});

function navigateTo(page) {
    currentPage = page;
    document.querySelectorAll('.sidebar-nav a[data-page]').forEach(el => el.classList.toggle('active', el.dataset
        .page === page));
    document.querySelectorAll('.page-section').forEach(el => el.classList.toggle('active', el.id === 'page-' +
        page));
    const titles = {
        dashboard: 'Dashboard',
        services: 'Services',
        providers: 'Providers',
        customers: 'Customers',
        bookings: 'Bookings',
        categories: 'Categories',
        reports: 'Reports',
        about: 'About'
    };
    $('pageTitle').textContent = titles[page] || page;
    if (page === 'dashboard') loadDashboard();
    if (page === 'services') loadServices();
    if (page === 'providers') loadProviders();
    if (page === 'customers') loadCustomers();
    if (page === 'bookings') loadBookings();
    if (page === 'categories') loadCategories();
    if (page === 'reports') populateReportFilters();
}

// ============================================================
//  API HELPERS
// ============================================================
async function apiFetch(endpoint, opts = {}) {
    const url = `${API_BASE}${endpoint}`;
    const resp = await fetch(url, {
        ...opts,
        headers: { 'Content-Type': 'application/json', ...(opts.headers || {}) },
    });
    if (!resp.ok) {
        const err = await resp.text().catch(() => '');
        throw new Error(err || `HTTP ${resp.status}`);
    }
    return resp.json();
}

// ============================================================
//  DASHBOARD
// ============================================================
async function loadDashboard() {
    try {
        const stats = await apiFetch('/dashboard/stats');
        renderStats(stats);
        renderCharts(stats);
    } catch (e) {
        console.warn('Dashboard stats error:', e);
        // fallback mock
        renderStats({
            totalServices: 0,
            activeServices: 0,
            busyServices: 0,
            totalProviders: 0,
            totalCustomers: 0,
            totalBookings: 0,
            pendingBookings: 0,
            completedBookings: 0
        });
        renderCharts({});
    }
}

function renderStats(s) {
    const items = [
        { icon: 'blue', label: 'Total Services', value: s.totalServices || 0, iconFa: 'fa-briefcase' },
        { icon: 'green', label: 'Active Services', value: s.activeServices || 0, iconFa: 'fa-circle-check' },
        { icon: 'orange', label: 'Busy Services', value: s.busyServices || 0, iconFa: 'fa-clock' },
        { icon: 'purple', label: 'Total Providers', value: s.totalProviders || 0, iconFa: 'fa-user-tie' },
        { icon: 'cyan', label: 'Total Customers', value: s.totalCustomers || 0, iconFa: 'fa-users' },
        { icon: 'pink', label: 'Total Bookings', value: s.totalBookings || 0, iconFa: 'fa-calendar-check' },
        { icon: 'red', label: 'Pending Bookings', value: s.pendingBookings || 0, iconFa: 'fa-hourglass-half' },
        { icon: 'indigo', label: 'Completed', value: s.completedBookings || 0, iconFa: 'fa-check-double' },
    ];
    $('statsGrid').innerHTML = items.map(item => `
        <div class="stat-card">
            <div class="icon ${item.icon}"><i class="fa-solid ${item.iconFa}"></i></div>
            <div class="info"><h3>${item.value}</h3><span>${item.label}</span></div>
        </div>
    `).join('');
}

function renderCharts(s) {
    // Category chart
    const catData = s.categoryCounts || {};
    const catLabels = Object.keys(catData);
    const catValues = Object.values(catData);
    if (catLabels.length === 0) { catLabels.push('No Data');
        catValues.push(1); }
    renderChart('chartCategory', catLabels, catValues, 'bar', ['#4f46e5', '#818cf8', '#22c55e', '#f59e0b', '#ef4444',
        '#8b5cf6'
    ]);

    // Booking status
    const bs = s.bookingStatusCounts || {};
    const bsLabels = Object.keys(bs);
    const bsValues = Object.values(bs);
    if (bsLabels.length === 0) { bsLabels.push('No Data');
        bsValues.push(1); }
    renderChart('chartBookingStatus', bsLabels, bsValues, 'doughnut', ['#f59e0b', '#3b82f6', '#8b5cf6', '#22c55e',
        '#ef4444'
    ]);

    // Service status
    const ss = s.serviceStatusCounts || {};
    const ssLabels = Object.keys(ss);
    const ssValues = Object.values(ss);
    if (ssLabels.length === 0) { ssLabels.push('No Data');
        ssValues.push(1); }
    renderChart('chartServiceStatus', ssLabels, ssValues, 'doughnut', ['#22c55e', '#f59e0b', '#94a3b8']);

    // Monthly bookings
    const mb = s.monthlyBookings || {};
    const mbLabels = Object.keys(mb);
    const mbValues = Object.values(mb);
    if (mbLabels.length === 0) { mbLabels.push('No Data');
        mbValues.push(1); }
    renderChart('chartMonthly', mbLabels, mbValues, 'line', ['#4f46e5']);
}

function renderChart(id, labels, data, type, colors) {
    const canvas = $(id);
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (charts[id]) { charts[id].destroy(); }
    charts[id] = new Chart(ctx, {
        type: type,
        data: {
            labels: labels,
            datasets: [{
                data: data,
                backgroundColor: colors || ['#4f46e5', '#818cf8', '#22c55e', '#f59e0b', '#ef4444'],
                borderColor: colors ? colors[0] : '#4f46e5',
                borderWidth: 2,
                fill: type === 'line' ? false : undefined,
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: true,
            plugins: { legend: { display: type !== 'bar' && type !== 'line', position: 'bottom',
                    labels: { boxWidth: 12, font: { size: 11 } } } },
            scales: type === 'bar' || type === 'line' ? { y: { beginAtZero: true, ticks: { stepSize: 1 } } } :
                {}
        }
    });
}

// ============================================================
//  SERVICES CRUD
// ============================================================
async function loadServices() {
    const tbody = $('serviceTableBody');
    tbody.innerHTML = '<tr class="loading-row"><td colspan="9">Loading...</td></tr>';
    try {
        allServices = await apiFetch('/services');
        renderServices(allServices);
    } catch (e) {
        tbody.innerHTML = '<tr><td colspan="9" class="text-muted">Unable to load services.</td></tr>';
        console.error(e);
    }
}

function renderServices(list) {
    const tbody = $('serviceTableBody');
    if (!list || list.length === 0) {
        tbody.innerHTML = '<tr><td colspan="9" class="text-muted">No services found.</td></tr>';
        return;
    }
    tbody.innerHTML = list.map(s => `
        <tr>
            <td>${s.id}</td>
            <td><strong>${s.serviceName}</strong><br><small class="text-muted">${s.description || ''}</small></td>
            <td>${s.category || '-'}</td>
            <td>${s.provider || '-'}</td>
            <td>₹${s.price || 0}</td>
            <td><span class="status-badge ${(s.status||'').toLowerCase()}">${s.status || 'N/A'}</span></td>
            <td>${s.rating || '-'}</td>
            <td>${s.location || '-'}</td>
            <td class="actions-cell">
                <button class="btn-icon view" data-id="${s.id}" title="View"><i class="fa-solid fa-eye"></i></button>
                <button class="btn-icon edit" data-id="${s.id}" title="Edit"><i class="fa-solid fa-pen"></i></button>
                <button class="btn-icon delete" data-id="${s.id}" title="Delete"><i class="fa-solid fa-trash-can"></i></button>
            </td>
        </tr>
    `).join('');
    // Attach events
    tbody.querySelectorAll('.view').forEach(b => b.addEventListener('click', () => viewService(b.dataset.id)));
    tbody.querySelectorAll('.edit').forEach(b => b.addEventListener('click', () => editService(b.dataset.id)));
    tbody.querySelectorAll('.delete').forEach(b => b.addEventListener('click', () => deleteService(b.dataset.id)));
    // Populate category filter
    populateCategoryFilter();
}

function populateCategoryFilter() {
    const sel = $('serviceCategoryFilter');
    const cats = [...new Set(allServices.map(s => s.category).filter(Boolean))];
    const current = sel.value;
    sel.innerHTML = '<option value="">All Categories</option>' + cats.map(c => `<option value="${c}">${c}</option>`)
        .join('');
    sel.value = current;
}

// Add Service Modal
$('addServiceBtn').addEventListener('click', () => {
    openModal('Add Service', `
        <form id="serviceForm">
            <div class="form-group"><label>Service Name *</label><input type="text" id="f_serviceName" required /></div>
            <div class="form-group"><label>Description</label><textarea id="f_description"></textarea></div>
            <div class="form-row">
                <div class="form-group"><label>Category *</label><input type="text" id="f_category" required /></div>
                <div class="form-group"><label>Provider *</label><input type="text" id="f_provider" required /></div>
            </div>
            <div class="form-row">
                <div class="form-group"><label>Price *</label><input type="number" id="f_price" step="0.01" required /></div>
                <div class="form-group"><label>Status</label><select id="f_status"><option value="AVAILABLE">Available</option><option value="BUSY">Busy</option><option value="INACTIVE">Inactive</option></select></div>
            </div>
            <div class="form-row">
                <div class="form-group"><label>Location</label><input type="text" id="f_location" /></div>
                <div class="form-group"><label>Phone</label><input type="text" id="f_phone" /></div>
            </div>
            <div class="form-group"><label>Rating (0-5)</label><input type="number" id="f_rating" step="0.1" min="0" max="5" /></div>
            <div class="modal-footer">
                <button type="button" class="btn btn-outline" onclick="closeModal()">Cancel</button>
                <button type="submit" class="btn btn-primary">Save Service</button>
            </div>
        </form>
    `);
    $('serviceForm').addEventListener('submit', async (e) => {
        e.preventDefault();
        const data = {
            serviceName: $('f_serviceName').value.trim(),
            description: $('f_description').value.trim(),
            category: $('f_category').value.trim(),
            provider: $('f_provider').value.trim(),
            price: parseFloat($('f_price').value) || 0,
            status: $('f_status').value,
            location: $('f_location').value.trim(),
            phone: $('f_phone').value.trim(),
            rating: parseFloat($('f_rating').value) || 0,
        };
        if (!data.serviceName || !data.category || !data.provider || data.price <= 0) {
            showToast('Please fill all required fields correctly.', 'error');
            return;
        }
        try {
            await apiFetch('/services', { method: 'POST', body: JSON.stringify(data) });
            showToast('Service added successfully.');
            closeModal();
            loadServices();
        } catch (e) { showToast('Unable to add service. Please try again.', 'error'); }
    });
});

async function viewService(id) {
    try {
        const s = await apiFetch(`/services/${id}`);
        openModal('Service Details', `
            <div style="display:grid;gap:8px;font-size:14px;">
                <p><strong>Name:</strong> ${s.serviceName}</p>
                <p><strong>Description:</strong> ${s.description || '-'}</p>
                <p><strong>Category:</strong> ${s.category || '-'}</p>
                <p><strong>Provider:</strong> ${s.provider || '-'}</p>
                <p><strong>Price:</strong> ₹${s.price || 0}</p>
                <p><strong>Status:</strong> <span class="status-badge ${(s.status||'').toLowerCase()}">${s.status || 'N/A'}</span></p>
                <p><strong>Location:</strong> ${s.location || '-'}</p>
                <p><strong>Phone:</strong> ${s.phone || '-'}</p>
                <p><strong>Rating:</strong> ${s.rating || '-'}</p>
            </div>
            <div class="modal-footer"><button class="btn btn-outline" onclick="closeModal()">Close</button></div>
        `);
    } catch (e) { showToast('Unable to load service details.', 'error'); }
}

async function editService(id) {
    try {
        const s = await apiFetch(`/services/${id}`);
        openModal('Edit Service', `
            <form id="serviceForm">
                <div class="form-group"><label>Service Name *</label><input type="text" id="f_serviceName" value="${s.serviceName || ''}" required /></div>
                <div class="form-group"><label>Description</label><textarea id="f_description">${s.description || ''}</textarea></div>
                <div class="form-row">
                    <div class="form-group"><label>Category *</label><input type="text" id="f_category" value="${s.category || ''}" required /></div>
                    <div class="form-group"><label>Provider *</label><input type="text" id="f_provider" value="${s.provider || ''}" required /></div>
                </div>
                <div class="form-row">
                    <div class="form-group"><label>Price *</label><input type="number" id="f_price" step="0.01" value="${s.price || 0}" required /></div>
                    <div class="form-group"><label>Status</label><select id="f_status"><option value="AVAILABLE" ${s.status==='AVAILABLE'?'selected':''}>Available</option><option value="BUSY" ${s.status==='BUSY'?'selected':''}>Busy</option><option value="INACTIVE" ${s.status==='INACTIVE'?'selected':''}>Inactive</option></select></div>
                </div>
                <div class="form-row">
                    <div class="form-group"><label>Location</label><input type="text" id="f_location" value="${s.location || ''}" /></div>
                    <div class="form-group"><label>Phone</label><input type="text" id="f_phone" value="${s.phone || ''}" /></div>
                </div>
                <div class="form-group"><label>Rating (0-5)</label><input type="number" id="f_rating" step="0.1" min="0" max="5" value="${s.rating || 0}" /></div>
                <div class="modal-footer">
                    <button type="button" class="btn btn-outline" onclick="closeModal()">Cancel</button>
                    <button type="submit" class="btn btn-primary">Update Service</button>
                </div>
            </form>
        `);
        $('serviceForm').addEventListener('submit', async (e) => {
            e.preventDefault();
            const data = {
                serviceName: $('f_serviceName').value.trim(),
                description: $('f_description').value.trim(),
                category: $('f_category').value.trim(),
                provider: $('f_provider').value.trim(),
                price: parseFloat($('f_price').value) || 0,
                status: $('f_status').value,
                location: $('f_location').value.trim(),
                phone: $('f_phone').value.trim(),
                rating: parseFloat($('f_rating').value) || 0,
            };
            try {
                await apiFetch(`/services/${id}`, { method: 'PUT', body: JSON.stringify(data) });
                showToast('Service updated successfully.');
                closeModal();
                loadServices();
            } catch (e) { showToast('Unable to update service.', 'error'); }
        });
    } catch (e) { showToast('Unable to load service for editing.', 'error'); }
}

async function deleteService(id) {
    openModal('Confirm Delete', `
        <p style="font-size:15px;color:var(--text-secondary);">Are you sure you want to delete this record?</p>
        <div class="modal-footer">
            <button class="btn btn-outline" onclick="closeModal()">Cancel</button>
            <button class="btn btn-danger" id="confirmDeleteBtn">Delete</button>
        </div>
    `);
    $('confirmDeleteBtn').addEventListener('click', async () => {
        try {
            await apiFetch(`/services/${id}`, { method: 'DELETE' });
            showToast('Service deleted successfully.');
            closeModal();
            loadServices();
        } catch (e) { showToast('Unable to delete service.', 'error'); }
    });
}

// Service filters
function applyServiceFilters() {
    let list = [...allServices];
    const search = $('serviceSearch').value.toLowerCase().trim();
    const cat = $('serviceCategoryFilter').value;
    const status = $('serviceStatusFilter').value;
    const sort = $('serviceSort').value;

    if (search) {
        list = list.filter(s =>
            (s.serviceName || '').toLowerCase().includes(search) ||
            (s.description || '').toLowerCase().includes(search) ||
            (s.category || '').toLowerCase().includes(search) ||
            (s.provider || '').toLowerCase().includes(search) ||
            (s.location || '').toLowerCase().includes(search)
        );
    }
    if (cat) list = list.filter(s => s.category === cat);
    if (status) list = list.filter(s => s.status === status);

    if (sort === 'priceLow') list.sort((a, b) => (a.price || 0) - (b.price || 0));
    else if (sort === 'priceHigh') list.sort((a, b) => (b.price || 0) - (a.price || 0));
    else if (sort === 'rating') list.sort((a, b) => (b.rating || 0) - (a.rating || 0));
    else list.sort((a, b) => (a.serviceName || '').localeCompare(b.serviceName || ''));

    renderServices(list);
}

$('serviceSearch').addEventListener('input', applyServiceFilters);
$('serviceCategoryFilter').addEventListener('change', applyServiceFilters);
$('serviceStatusFilter').addEventListener('change', applyServiceFilters);
$('serviceSort').addEventListener('change', applyServiceFilters);
$('clearServiceFilters').addEventListener('click', () => {
    $('serviceSearch').value = '';
    $('serviceCategoryFilter').value = '';
    $('serviceStatusFilter').value = '';
    $('serviceSort').value = 'name';
    applyServiceFilters();
});

// ============================================================
//  PROVIDERS CRUD
// ============================================================
async function loadProviders() {
    const tbody = $('providerTableBody');
    tbody.innerHTML = '<tr class="loading-row"><td colspan="10">Loading...</td></tr>';
    try {
        allProviders = await apiFetch('/providers');
        renderProviders(allProviders);
    } catch (e) {
        tbody.innerHTML = '<tr><td colspan="10" class="text-muted">Unable to load providers.</td></tr>';
    }
}

function renderProviders(list) {
    const tbody = $('providerTableBody');
    if (!list || list.length === 0) {
        tbody.innerHTML = '<tr><td colspan="10" class="text-muted">No providers found.</td></tr>';
        return;
    }
    tbody.innerHTML = list.map(p => `
        <tr>
            <td>${p.id}</td>
            <td><strong>${p.name}</strong></td>
            <td>${p.email || '-'}</td>
            <td>${p.phone || '-'}</td>
            <td>${p.specialization || '-'}</td>
            <td>${p.experience || '-'}</td>
            <td>${p.location || '-'}</td>
            <td><span class="status-badge ${(p.availability||'').toLowerCase()}">${p.availability || 'N/A'}</span></td>
            <td>${p.rating || '-'}</td>
            <td class="actions-cell">
                <button class="btn-icon edit" data-id="${p.id}" title="Edit"><i class="fa-solid fa-pen"></i></button>
                <button class="btn-icon delete" data-id="${p.id}" title="Delete"><i class="fa-solid fa-trash-can"></i></button>
            </td>
        </tr>
    `).join('');
    tbody.querySelectorAll('.edit').forEach(b => b.addEventListener('click', () => editProvider(b.dataset.id)));
    tbody.querySelectorAll('.delete').forEach(b => b.addEventListener('click', () => deleteProvider(b.dataset.id)));
    // Populate specialization filter
    const sel = $('providerSpecializationFilter');
    const specs = [...new Set(list.map(p => p.specialization).filter(Boolean))];
    const current = sel.value;
    sel.innerHTML = '<option value="">All Specializations</option>' + specs.map(c =>
        `<option value="${c}">${c}</option>`).join('');
    sel.value = current;
}

function applyProviderFilters() {
    let list = [...allProviders];
    const search = $('providerSearch').value.toLowerCase().trim();
    const spec = $('providerSpecializationFilter').value;
    const avail = $('providerAvailabilityFilter').value;
    if (search) list = list.filter(p => (p.name || '').toLowerCase().includes(search) || (p.specialization || '')
        .toLowerCase().includes(search) || (p.location || '').toLowerCase().includes(search));
    if (spec) list = list.filter(p => p.specialization === spec);
    if (avail) list = list.filter(p => p.availability === avail);
    renderProviders(list);
}
$('providerSearch').addEventListener('input', applyProviderFilters);
$('providerSpecializationFilter').addEventListener('change', applyProviderFilters);
$('providerAvailabilityFilter').addEventListener('change', applyProviderFilters);

$('addProviderBtn').addEventListener('click', () => {
    openModal('Add Provider', `
        <form id="providerForm">
            <div class="form-group"><label>Name *</label><input type="text" id="f_pname" required /></div>
            <div class="form-row">
                <div class="form-group"><label>Email</label><input type="email" id="f_pemail" /></div>
                <div class="form-group"><label>Phone</label><input type="text" id="f_pphone" /></div>
            </div>
            <div class="form-row">
                <div class="form-group"><label>Specialization</label><input type="text" id="f_pspec" /></div>
                <div class="form-group"><label>Experience (years)</label><input type="number" id="f_pexp" /></div>
            </div>
            <div class="form-row">
                <div class="form-group"><label>Location</label><input type="text" id="f_ploc" /></div>
                <div class="form-group"><label>Availability</label><select id="f_pavail"><option value="AVAILABLE">Available</option><option value="BUSY">Busy</option></select></div>
            </div>
            <div class="form-group"><label>Rating (0-5)</label><input type="number" id="f_prating" step="0.1" min="0" max="5" /></div>
            <div class="modal-footer">
                <button type="button" class="btn btn-outline" onclick="closeModal()">Cancel</button>
                <button type="submit" class="btn btn-primary">Save Provider</button>
            </div>
        </form>
    `);
    $('providerForm').addEventListener('submit', async (e) => {
        e.preventDefault();
        const data = {
            name: $('f_pname').value.trim(),
            email: $('f_pemail').value.trim(),
            phone: $('f_pphone').value.trim(),
            specialization: $('f_pspec').value.trim(),
            experience: parseInt($('f_pexp').value) || 0,
            location: $('f_ploc').value.trim(),
            availability: $('f_pavail').value,
            rating: parseFloat($('f_prating').value) || 0,
        };
        if (!data.name) { showToast('Name is required.', 'error'); return; }
        try {
            await apiFetch('/providers', { method: 'POST', body: JSON.stringify(data) });
            showToast('Provider added successfully.');
            closeModal();
            loadProviders();
        } catch (e) { showToast('Unable to add provider.', 'error'); }
    });
});

async function editProvider(id) {
    try {
        const p = await apiFetch(`/providers/${id}`);
        openModal('Edit Provider', `
            <form id="providerForm">
                <div class="form-group"><label>Name *</label><input type="text" id="f_pname" value="${p.name || ''}" required /></div>
                <div class="form-row">
                    <div class="form-group"><label>Email</label><input type="email" id="f_pemail" value="${p.email || ''}" /></div>
                    <div class="form-group"><label>Phone</label><input type="text" id="f_pphone" value="${p.phone || ''}" /></div>
                </div>
                <div class="form-row">
                    <div class="form-group"><label>Specialization</label><input type="text" id="f_pspec" value="${p.specialization || ''}" /></div>
                    <div class="form-group"><label>Experience (years)</label><input type="number" id="f_pexp" value="${p.experience || 0}" /></div>
                </div>
                <div class="form-row">
                    <div class="form-group"><label>Location</label><input type="text" id="f_ploc" value="${p.location || ''}" /></div>
                    <div class="form-group"><label>Availability</label><select id="f_pavail"><option value="AVAILABLE" ${p.availability==='AVAILABLE'?'selected':''}>Available</option><option value="BUSY" ${p.availability==='BUSY'?'selected':''}>Busy</option></select></div>
                </div>
                <div class="form-group"><label>Rating (0-5)</label><input type="number" id="f_prating" step="0.1" min="0" max="5" value="${p.rating || 0}" /></div>
                <div class="modal-footer">
                    <button type="button" class="btn btn-outline" onclick="closeModal()">Cancel</button>
                    <button type="submit" class="btn btn-primary">Update Provider</button>
                </div>
            </form>
        `);
        $('providerForm').addEventListener('submit', async (e) => {
            e.preventDefault();
            const data = {
                name: $('f_pname').value.trim(),
                email: $('f_pemail').value.trim(),
                phone: $('f_pphone').value.trim(),
                specialization: $('f_pspec').value.trim(),
                experience: parseInt($('f_pexp').value) || 0,
                location: $('f_ploc').value.trim(),
                availability: $('f_pavail').value,
                rating: parseFloat($('f_prating').value) || 0,
            };
            try {
                await apiFetch(`/providers/${id}`, { method: 'PUT', body: JSON.stringify(data) });
                showToast('Provider updated successfully.');
                closeModal();
                loadProviders();
            } catch (e) { showToast('Unable to update provider.', 'error'); }
        });
    } catch (e) { showToast('Unable to load provider.', 'error'); }
}

async function deleteProvider(id) {
    openModal('Confirm Delete', `
        <p style="font-size:15px;color:var(--text-secondary);">Are you sure you want to delete this record?</p>
        <div class="modal-footer">
            <button class="btn btn-outline" onclick="closeModal()">Cancel</button>
            <button class="btn btn-danger" id="confirmDeleteBtn">Delete</button>
        </div>
    `);
    $('confirmDeleteBtn').addEventListener('click', async () => {
        try {
            await apiFetch(`/providers/${id}`, { method: 'DELETE' });
            showToast('Provider deleted successfully.');
            closeModal();
            loadProviders();
        } catch (e) { showToast('Unable to delete provider.', 'error'); }
    });
}

// ============================================================
//  CUSTOMERS CRUD
// ============================================================
async function loadCustomers() {
    const tbody = $('customerTableBody');
    tbody.innerHTML = '<tr class="loading-row"><td colspan="8">Loading...</td></tr>';
    try {
        allCustomers = await apiFetch('/customers');
        renderCustomers(allCustomers);
    } catch (e) {
        tbody.innerHTML = '<tr><td colspan="8" class="text-muted">Unable to load customers.</td></tr>';
    }
}

function renderCustomers(list) {
    const tbody = $('customerTableBody');
    if (!list || list.length === 0) {
        tbody.innerHTML = '<tr><td colspan="8" class="text-muted">No customers found.</td></tr>';
        return;
    }
    tbody.innerHTML = list.map(c => `
        <tr>
            <td>${c.id}</td>
            <td><strong>${c.name}</strong></td>
            <td>${c.email || '-'}</td>
            <td>${c.phone || '-'}</td>
            <td>${c.address || '-'}</td>
            <td>${c.city || '-'}</td>
            <td>${c.registrationDate || '-'}</td>
            <td class="actions-cell">
                <button class="btn-icon edit" data-id="${c.id}" title="Edit"><i class="fa-solid fa-pen"></i></button>
                <button class="btn-icon delete" data-id="${c.id}" title="Delete"><i class="fa-solid fa-trash-can"></i></button>
            </td>
        </tr>
    `).join('');
    tbody.querySelectorAll('.edit').forEach(b => b.addEventListener('click', () => editCustomer(b.dataset.id)));
    tbody.querySelectorAll('.delete').forEach(b => b.addEventListener('click', () => deleteCustomer(b.dataset.id)));
}

function applyCustomerFilters() {
    let list = [...allCustomers];
    const search = $('customerSearch').value.toLowerCase().trim();
    if (search) list = list.filter(c => (c.name || '').toLowerCase().includes(search) || (c.email || '')
        .toLowerCase().includes(search) || (c.city || '').toLowerCase().includes(search));
    renderCustomers(list);
}
$('customerSearch').addEventListener('input', applyCustomerFilters);

$('addCustomerBtn').addEventListener('click', () => {
    openModal('Add Customer', `
        <form id="customerForm">
            <div class="form-group"><label>Name *</label><input type="text" id="f_cname" required /></div>
            <div class="form-row">
                <div class="form-group"><label>Email</label><input type="email" id="f_cemail" /></div>
                <div class="form-group"><label>Phone</label><input type="text" id="f_cphone" /></div>
            </div>
            <div class="form-group"><label>Address</label><input type="text" id="f_caddr" /></div>
            <div class="form-group"><label>City</label><input type="text" id="f_ccity" /></div>
            <div class="modal-footer">
                <button type="button" class="btn btn-outline" onclick="closeModal()">Cancel</button>
                <button type="submit" class="btn btn-primary">Save Customer</button>
            </div>
        </form>
    `);
    $('customerForm').addEventListener('submit', async (e) => {
        e.preventDefault();
        const data = {
            name: $('f_cname').value.trim(),
            email: $('f_cemail').value.trim(),
            phone: $('f_cphone').value.trim(),
            address: $('f_caddr').value.trim(),
            city: $('f_ccity').value.trim(),
        };
        if (!data.name) { showToast('Name is required.', 'error'); return; }
        try {
            await apiFetch('/customers', { method: 'POST', body: JSON.stringify(data) });
            showToast('Customer added successfully.');
            closeModal();
            loadCustomers();
        } catch (e) { showToast('Unable to add customer.', 'error'); }
    });
});

async function editCustomer(id) {
    try {
        const c = await apiFetch(`/customers/${id}`);
        openModal('Edit Customer', `
            <form id="customerForm">
                <div class="form-group"><label>Name *</label><input type="text" id="f_cname" value="${c.name || ''}" required /></div>
                <div class="form-row">
                    <div class="form-group"><label>Email</label><input type="email" id="f_cemail" value="${c.email || ''}" /></div>
                    <div class="form-group"><label>Phone</label><input type="text" id="f_cphone" value="${c.phone || ''}" /></div>
                </div>
                <div class="form-group"><label>Address</label><input type="text" id="f_caddr" value="${c.address || ''}" /></div>
                <div class="form-group"><label>City</label><input type="text" id="f_ccity" value="${c.city || ''}" /></div>
                <div class="modal-footer">
                    <button type="button" class="btn btn-outline" onclick="closeModal()">Cancel</button>
                    <button type="submit" class="btn btn-primary">Update Customer</button>
                </div>
            </form>
        `);
        $('customerForm').addEventListener('submit', async (e) => {
            e.preventDefault();
            const data = {
                name: $('f_cname').value.trim(),
                email: $('f_cemail').value.trim(),
                phone: $('f_cphone').value.trim(),
                address: $('f_caddr').value.trim(),
                city: $('f_ccity').value.trim(),
            };
            try {
                await apiFetch(`/customers/${id}`, { method: 'PUT', body: JSON.stringify(data) });
                showToast('Customer updated successfully.');
                closeModal();
                loadCustomers();
            } catch (e) { showToast('Unable to update customer.', 'error'); }
        });
    } catch (e) { showToast('Unable to load customer.', 'error'); }
}

async function deleteCustomer(id) {
    openModal('Confirm Delete', `
        <p style="font-size:15px;color:var(--text-secondary);">Are you sure you want to delete this record?</p>
        <div class="modal-footer">
            <button class="btn btn-outline" onclick="closeModal()">Cancel</button>
            <button class="btn btn-danger" id="confirmDeleteBtn">Delete</button>
        </div>
    `);
    $('confirmDeleteBtn').addEventListener('click', async () => {
        try {
            await apiFetch(`/customers/${id}`, { method: 'DELETE' });
            showToast('Customer deleted successfully.');
            closeModal();
            loadCustomers();
        } catch (e) { showToast('Unable to delete customer.', 'error'); }
    });
}

// ============================================================
//  BOOKINGS CRUD
// ============================================================
async function loadBookings() {
    const tbody = $('bookingTableBody');
    tbody.innerHTML = '<tr class="loading-row"><td colspan="8">Loading...</td></tr>';
    try {
        allBookings = await apiFetch('/bookings');
        renderBookings(allBookings);
    } catch (e) {
        tbody.innerHTML = '<tr><td colspan="8" class="text-muted">Unable to load bookings.</td></tr>';
    }
}

function renderBookings(list) {
    const tbody = $('bookingTableBody');
    if (!list || list.length === 0) {
        tbody.innerHTML = '<tr><td colspan="8" class="text-muted">No bookings found.</td></tr>';
        return;
    }
    tbody.innerHTML = list.map(b => `
        <tr>
            <td>${b.id}</td>
            <td>${b.customer || '-'}</td>
            <td>${b.service || '-'}</td>
            <td>${b.provider || '-'}</td>
            <td>${b.bookingDate || '-'}</td>
            <td>₹${b.amount || 0}</td>
            <td><span class="status-badge ${(b.status||'').toLowerCase().replace('_','')}">${b.status || 'N/A'}</span></td>
            <td class="actions-cell">
                <button class="btn-icon edit" data-id="${b.id}" title="Edit"><i class="fa-solid fa-pen"></i></button>
                <button class="btn-icon delete" data-id="${b.id}" title="Delete"><i class="fa-solid fa-trash-can"></i></button>
            </td>
        </tr>
    `).join('');
    tbody.querySelectorAll('.edit').forEach(b => b.addEventListener('click', () => editBooking(b.dataset.id)));
    tbody.querySelectorAll('.delete').forEach(b => b.addEventListener('click', () => deleteBooking(b.dataset.id)));
}

function applyBookingFilters() {
    let list = [...allBookings];
    const search = $('bookingSearch').value.toLowerCase().trim();
    const status = $('bookingStatusFilter').value;
    if (search) list = list.filter(b => (b.customer || '').toLowerCase().includes(search) || (b.service || '')
        .toLowerCase().includes(search) || (b.provider || '').toLowerCase().includes(search));
    if (status) list = list.filter(b => b.status === status);
    renderBookings(list);
}
$('bookingSearch').addEventListener('input', applyBookingFilters);
$('bookingStatusFilter').addEventListener('change', applyBookingFilters);

$('addBookingBtn').addEventListener('click', () => {
    // Build dropdowns from existing data
    const serviceOpts = allServices.map(s => `<option value="${s.id}">${s.serviceName}</option>`).join('');
    const providerOpts = allProviders.map(p => `<option value="${p.id}">${p.name}</option>`).join('');
    const customerOpts = allCustomers.map(c => `<option value="${c.id}">${c.name}</option>`).join('');
    openModal('Create Booking', `
        <form id="bookingForm">
            <div class="form-group"><label>Customer *</label><select id="f_bcustomer" required><option value="">Select</option>${customerOpts}</select></div>
            <div class="form-group"><label>Service *</label><select id="f_bservice" required><option value="">Select</option>${serviceOpts}</select></div>
            <div class="form-group"><label>Provider *</label><select id="f_bprovider" required><option value="">Select</option>${providerOpts}</select></div>
            <div class="form-row">
                <div class="form-group"><label>Date *</label><input type="date" id="f_bdate" required /></div>
                <div class="form-group"><label>Time</label><input type="time" id="f_btime" /></div>
            </div>
            <div class="form-row">
                <div class="form-group"><label>Amount</label><input type="number" id="f_bamount" step="0.01" /></div>
                <div class="form-group"><label>Status</label><select id="f_bstatus"><option value="PENDING">Pending</option><option value="CONFIRMED">Confirmed</option><option value="IN_PROGRESS">In Progress</option><option value="COMPLETED">Completed</option><option value="CANCELLED">Cancelled</option></select></div>
            </div>
            <div class="form-group"><label>Notes</label><textarea id="f_bnotes"></textarea></div>
            <div class="modal-footer">
                <button type="button" class="btn btn-outline" onclick="closeModal()">Cancel</button>
                <button type="submit" class="btn btn-primary">Create Booking</button>
            </div>
        </form>
    `);
    $('bookingForm').addEventListener('submit', async (e) => {
        e.preventDefault();
        const data = {
            customer: $('f_bcustomer').value,
            service: $('f_bservice').value,
            provider: $('f_bprovider').value,
            bookingDate: $('f_bdate').value,
            bookingTime: $('f_btime').value,
            amount: parseFloat($('f_bamount').value) || 0,
            status: $('f_bstatus').value,
            notes: $('f_bnotes').value.trim(),
        };
        if (!data.customer || !data.service || !data.provider || !data.bookingDate) {
            showToast('Please fill all required fields.', 'error');
            return;
        }
        try {
            await apiFetch('/bookings', { method: 'POST', body: JSON.stringify(data) });
            showToast('Booking created successfully.');
            closeModal();
            loadBookings();
        } catch (e) { showToast('Unable to create booking.', 'error'); }
    });
});

async function editBooking(id) {
    try {
        const b = await apiFetch(`/bookings/${id}`);
        const serviceOpts = allServices.map(s =>
            `<option value="${s.id}" ${s.id==b.service?'selected':''}>${s.serviceName}</option>`).join('');
        const providerOpts = allProviders.map(p =>
            `<option value="${p.id}" ${p.id==b.provider?'selected':''}>${p.name}</option>`).join('');
        const customerOpts = allCustomers.map(c =>
            `<option value="${c.id}" ${c.id==b.customer?'selected':''}>${c.name}</option>`).join('');
        openModal('Edit Booking', `
            <form id="bookingForm">
                <div class="form-group"><label>Customer *</label><select id="f_bcustomer" required>${customerOpts}</select></div>
                <div class="form-group"><label>Service *</label><select id="f_bservice" required>${serviceOpts}</select></div>
                <div class="form-group"><label>Provider *</label><select id="f_bprovider" required>${providerOpts}</select></div>
                <div class="form-row">
                    <div class="form-group"><label>Date *</label><input type="date" id="f_bdate" value="${b.bookingDate || ''}" required /></div>
                    <div class="form-group"><label>Time</label><input type="time" id="f_btime" value="${b.bookingTime || ''}" /></div>
                </div>
                <div class="form-row">
                    <div class="form-group"><label>Amount</label><input type="number" id="f_bamount" step="0.01" value="${b.amount || 0}" /></div>
                    <div class="form-group"><label>Status</label><select id="f_bstatus"><option value="PENDING" ${b.status==='PENDING'?'selected':''}>Pending</option><option value="CONFIRMED" ${b.status==='CONFIRMED'?'selected':''}>Confirmed</option><option value="IN_PROGRESS" ${b.status==='IN_PROGRESS'?'selected':''}>In Progress</option><option value="COMPLETED" ${b.status==='COMPLETED'?'selected':''}>Completed</option><option value="CANCELLED" ${b.status==='CANCELLED'?'selected':''}>Cancelled</option></select></div>
                </div>
                <div class="form-group"><label>Notes</label><textarea id="f_bnotes">${b.notes || ''}</textarea></div>
                <div class="modal-footer">
                    <button type="button" class="btn btn-outline" onclick="closeModal()">Cancel</button>
                    <button type="submit" class="btn btn-primary">Update Booking</button>
                </div>
            </form>
        `);
        $('bookingForm').addEventListener('submit', async (e) => {
            e.preventDefault();
            const data = {
                customer: $('f_bcustomer').value,
                service: $('f_bservice').value,
                provider: $('f_bprovider').value,
                bookingDate: $('f_bdate').value,
                bookingTime: $('f_btime').value,
                amount: parseFloat($('f_bamount').value) || 0,
                status: $('f_bstatus').value,
                notes: $('f_bnotes').value.trim(),
            };
            try {
                await apiFetch(`/bookings/${id}`, { method: 'PUT', body: JSON.stringify(data) });
                showToast('Booking updated successfully.');
                closeModal();
                loadBookings();
            } catch (e) { showToast('Unable to update booking.', 'error'); }
        });
    } catch (e) { showToast('Unable to load booking.', 'error'); }
}

async function deleteBooking(id) {
    openModal('Confirm Delete', `
        <p style="font-size:15px;color:var(--text-secondary);">Are you sure you want to delete this record?</p>
        <div class="modal-footer">
            <button class="btn btn-outline" onclick="closeModal()">Cancel</button>
            <button class="btn btn-danger" id="confirmDeleteBtn">Delete</button>
        </div>
    `);
    $('confirmDeleteBtn').addEventListener('click', async () => {
        try {
            await apiFetch(`/bookings/${id}`, { method: 'DELETE' });
            showToast('Booking deleted successfully.');
            closeModal();
            loadBookings();
        } catch (e) { showToast('Unable to delete booking.', 'error'); }
    });
}

// ============================================================
//  CATEGORIES CRUD
// ============================================================
async function loadCategories() {
    const tbody = $('categoryTableBody');
    tbody.innerHTML = '<tr class="loading-row"><td colspan="5">Loading...</td></tr>';
    try {
        allCategories = await apiFetch('/categories');
        renderCategories(allCategories);
    } catch (e) {
        tbody.innerHTML = '<tr><td colspan="5" class="text-muted">Unable to load categories.</td></tr>';
    }
}

function renderCategories(list) {
    const tbody = $('categoryTableBody');
    if (!list || list.length === 0) {
        tbody.innerHTML = '<tr><td colspan="5" class="text-muted">No categories found.</td></tr>';
        return;
    }
    tbody.innerHTML = list.map(c => `
        <tr>
            <td>${c.id}</td>
            <td><strong>${c.name}</strong></td>
            <td>${c.description || '-'}</td>
            <td><span class="status-badge ${(c.status||'').toLowerCase()}">${c.status || 'N/A'}</span></td>
            <td class="actions-cell">
                <button class="btn-icon edit" data-id="${c.id}" title="Edit"><i class="fa-solid fa-pen"></i></button>
                <button class="btn-icon delete" data-id="${c.id}" title="Delete"><i class="fa-solid fa-trash-can"></i></button>
            </td>
        </tr>
    `).join('');
    tbody.querySelectorAll('.edit').forEach(b => b.addEventListener('click', () => editCategory(b.dataset.id)));
    tbody.querySelectorAll('.delete').forEach(b => b.addEventListener('click', () => deleteCategory(b.dataset.id)));
}

$('addCategoryBtn').addEventListener('click', () => {
    openModal('Add Category', `
        <form id="categoryForm">
            <div class="form-group"><label>Name *</label><input type="text" id="f_catname" required /></div>
            <div class="form-group"><label>Description</label><textarea id="f_catdesc"></textarea></div>
            <div class="form-group"><label>Status</label><select id="f_catstatus"><option value="ACTIVE">Active</option><option value="INACTIVE">Inactive</option></select></div>
            <div class="modal-footer">
                <button type="button" class="btn btn-outline" onclick="closeModal()">Cancel</button>
                <button type="submit" class="btn btn-primary">Save Category</button>
            </div>
        </form>
    `);
    $('categoryForm').addEventListener('submit', async (e) => {
        e.preventDefault();
        const data = {
            name: $('f_catname').value.trim(),
            description: $('f_catdesc').value.trim(),
            status: $('f_catstatus').value,
        };
        if (!data.name) { showToast('Name is required.', 'error'); return; }
        try {
            await apiFetch('/categories', { method: 'POST', body: JSON.stringify(data) });
            showToast('Category added successfully.');
            closeModal();
            loadCategories();
        } catch (e) { showToast('Unable to add category.', 'error'); }
    });
});

async function editCategory(id) {
    try {
        const c = await apiFetch(`/categories/${id}`);
        openModal('Edit Category', `
            <form id="categoryForm">
                <div class="form-group"><label>Name *</label><input type="text" id="f_catname" value="${c.name || ''}" required /></div>
                <div class="form-group"><label>Description</label><textarea id="f_catdesc">${c.description || ''}</textarea></div>
                <div class="form-group"><label>Status</label><select id="f_catstatus"><option value="ACTIVE" ${c.status==='ACTIVE'?'selected':''}>Active</option><option value="INACTIVE" ${c.status==='INACTIVE'?'selected':''}>Inactive</option></select></div>
                <div class="modal-footer">
                    <button type="button" class="btn btn-outline" onclick="closeModal()">Cancel</button>
                    <button type="submit" class="btn btn-primary">Update Category</button>
                </div>
            </form>
        `);
        $('categoryForm').addEventListener('submit', async (e) => {
            e.preventDefault();
            const data = {
                name: $('f_catname').value.trim(),
                description: $('f_catdesc').value.trim(),
                status: $('f_catstatus').value,
            };
            try {
                await apiFetch(`/categories/${id}`, { method: 'PUT', body: JSON.stringify(data) });
                showToast('Category updated successfully.');
                closeModal();
                loadCategories();
            } catch (e) { showToast('Unable to update category.', 'error'); }
        });
    } catch (e) { showToast('Unable to load category.', 'error'); }
}

async function deleteCategory(id) {
    openModal('Confirm Delete', `
        <p style="font-size:15px;color:var(--text-secondary);">Are you sure you want to delete this record?</p>
        <div class="modal-footer">
            <button class="btn btn-outline" onclick="closeModal()">Cancel</button>
            <button class="btn btn-danger" id="confirmDeleteBtn">Delete</button>
        </div>
    `);
    $('confirmDeleteBtn').addEventListener('click', async () => {
        try {
            await apiFetch(`/categories/${id}`, { method: 'DELETE' });
            showToast('Category deleted successfully.');
            closeModal();
            loadCategories();
        } catch (e) { showToast('Unable to delete category.', 'error'); }
    });
}

// ============================================================
//  REPORTS
// ============================================================
function populateReportFilters() {
    const sel = $('reportCategory');
    const cats = [...new Set(allServices.map(s => s.category).filter(Boolean))];
    const current = sel.value;
    sel.innerHTML = '<option value="">All</option>' + cats.map(c => `<option value="${c}">${c}</option>`).join('');
    sel.value = current;
}

$('applyReportBtn').addEventListener('click', async () => {
    try {
        const dateFrom = $('reportDateFrom').value;
        const dateTo = $('reportDateTo').value;
        const category = $('reportCategory').value;
        const status = $('reportStatus').value;
        // Build query
        let url = '/services?';
        const params = [];
        if (category) params.push(`category=${encodeURIComponent(category)}`);
        if (status) params.push(`status=${encodeURIComponent(status)}`);
        // For date, we'll filter client-side since backend may not support date range on services
        let list = await apiFetch('/services' + (params.length ? '?' + params.join('&') : ''));
        // Client-side date filter (if service has createdAt)
        if (dateFrom || dateTo) {
            list = list.filter(s => {
                const d = s.createdAt || s.bookingDate || '';
                if (!d) return true;
                const dt = new Date(d);
                if (dateFrom && dt < new Date(dateFrom)) return false;
                if (dateTo && dt > new Date(dateTo + 'T23:59:59')) return false;
                return true;
            });
        }
        const content = $('reportContent');
        if (!list || list.length === 0) {
            content.innerHTML = '<p class="text-muted">No records match the filters.</p>';
            return;
        }
        let html =
            `<table style="width:100%;border-collapse:collapse;font-size:13px;"><thead><tr style="background:var(--gray-100);">`;
        const headers = Object.keys(list[0]).filter(k => !['id', 'createdAt'].includes(k));
        headers.forEach(h => { html += `<th style="padding:8px 12px;text-align:left;">${h}</th>`; });
        html += `</tr></thead><tbody>`;
        list.slice(0, 50).forEach(row => {
            html += `<tr>`;
            headers.forEach(h => { html += `<td style="padding:8px 12px;border-bottom:1px solid var(--border-color);">${row[h] ?? '-'}</td>`; });
            html += `</tr>`;
        });
        if (list.length > 50) html +=
            `<tr><td colspan="${headers.length}" style="padding:8px;text-align:center;color:var(--text-secondary);">... and ${list.length - 50} more</td></tr>`;
        html += `</tbody></table>`;
        content.innerHTML = html;
        showToast(`Report generated: ${list.length} records.`, 'success');
    } catch (e) {
        showToast('Unable to generate report.', 'error');
    }
});

$('exportCsvBtn').addEventListener('click', () => {
    const content = $('reportContent');
    const table = content.querySelector('table');
    if (!table) { showToast('No data to export. Generate a report first.', 'warning'); return; }
    let csv = '';
    const rows = table.querySelectorAll('tr');
    rows.forEach(row => {
        const cells = row.querySelectorAll('th,td');
        csv += Array.from(cells).map(c => '"' + c.textContent.replace(/"/g, '""').trim() + '"').join(',') +
            '\n';
    });
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'report.csv';
    a.click();
    URL.revokeObjectURL(url);
    showToast('CSV exported successfully.');
});

$('printReportBtn').addEventListener('click', () => {
    window.print();
});

// ============================================================
//  MODAL HELPERS
// ============================================================
function openModal(title, bodyHtml) {
    modalTitle.textContent = title;
    modalBody.innerHTML = bodyHtml;
    modalOverlay.classList.add('show');
}

function closeModal() {
    modalOverlay.classList.remove('show');
}
modalCloseBtn.addEventListener('click', closeModal);
modalOverlay.addEventListener('click', (e) => {
    if (e.target === modalOverlay) closeModal();
});
// Make functions globally accessible for inline onclick
window.openModal = openModal;
window.closeModal = closeModal;

// ============================================================
//  NOTIFICATIONS (demo)
// ============================================================
$('notifBtn').addEventListener('click', () => {
    showToast('📬 You have 3 new notifications.', 'warning');
});

// ============================================================
//  INIT
// ============================================================
function initApp() {
    // Load initial data
    loadDashboard();
    loadServices();
    loadProviders();
    loadCustomers();
    loadBookings();
    loadCategories();
    // Global search redirect
    $('globalSearch').addEventListener('keydown', (e) => {
        if (e.key === 'Enter') {
            const q = e.target.value.trim();
            if (q) {
                navigateTo('services');
                $('serviceSearch').value = q;
                applyServiceFilters();
            }
        }
    });
}

// ============================================================
//  BOOT
// ============================================================
checkAuth();