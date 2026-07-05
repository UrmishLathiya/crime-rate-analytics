/* ============================================================
   CrimeRate AI — Shared JavaScript
   Navigation, Auth Guard, Utilities & Layout Shell Renderer
   ============================================================ */

// ---- Navigation Configuration ----
const NAV_CONFIG = [
    {
        section: 'Overview',
        items: [
            { id: 'dashboard',   label: 'Dashboard',      icon: 'grid',        href: 'dashboard.html' },
            { id: 'analytics',   label: 'Analytics',      icon: 'bar-chart',   href: 'analytics.html' },
        ]
    },
    {
        section: 'Intelligence',
        items: [
            { id: 'forecasting', label: 'Forecasting',    icon: 'trending-up', href: 'forecasting.html' },
            { id: 'heatmap',     label: 'Crime Heatmap',  icon: 'map',         href: 'heatmap.html' },
            { id: 'alerts',      label: 'Alert Center',   icon: 'bell',        href: 'alerts.html',      badge: '3' },
        ]
    },
    {
        section: 'Management',
        items: [
            { id: 'data',        label: 'Data Management',icon: 'database',    href: 'data-management.html' },
            { id: 'models',      label: 'ML Models',      icon: 'cpu',         href: 'models.html' },
            { id: 'reports',     label: 'Reports',        icon: 'file-text',   href: 'reports.html' },
        ]
    },
    {
        section: 'System',
        items: [
            { id: 'admin',       label: 'Admin Panel',    icon: 'shield',      href: 'admin.html' },
            { id: 'settings',    label: 'Settings',       icon: 'settings',    href: 'settings.html' },
        ]
    }
];

// ---- SVG Icon Map ----
const ICONS = {
    'grid': '<rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/><rect x="14" y="14" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/>',
    'bar-chart': '<line x1="12" y1="20" x2="12" y2="10"/><line x1="18" y1="20" x2="18" y2="4"/><line x1="6" y1="20" x2="6" y2="16"/>',
    'trending-up': '<polyline points="23 6 13.5 15.5 8.5 10.5 1 18"/><polyline points="17 6 23 6 23 12"/>',
    'map': '<polygon points="1 6 1 22 8 18 16 22 23 18 23 2 16 6 8 2 1 6"/><line x1="8" y1="2" x2="8" y2="18"/><line x1="16" y1="6" x2="16" y2="22"/>',
    'bell': '<path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.73 21a2 2 0 0 1-3.46 0"/>',
    'database': '<ellipse cx="12" cy="5" rx="9" ry="3"/><path d="M21 12c0 1.66-4 3-9 3s-9-1.34-9-3"/><path d="M3 5v14c0 1.66 4 3 9 3s9-1.34 9-3V5"/>',
    'cpu': '<rect x="4" y="4" width="16" height="16" rx="2" ry="2"/><rect x="9" y="9" width="6" height="6"/><line x1="9" y1="1" x2="9" y2="4"/><line x1="15" y1="1" x2="15" y2="4"/><line x1="9" y1="20" x2="9" y2="23"/><line x1="15" y1="20" x2="15" y2="23"/><line x1="20" y1="9" x2="23" y2="9"/><line x1="20" y1="14" x2="23" y2="14"/><line x1="1" y1="9" x2="4" y2="9"/><line x1="1" y1="14" x2="4" y2="14"/>',
    'file-text': '<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/><polyline points="10 9 9 9 8 9"/>',
    'shield': '<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>',
    'settings': '<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06A1.65 1.65 0 0 0 4.68 15a1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06A1.65 1.65 0 0 0 9 4.68a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z"/>',
    'search': '<circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/>',
    'menu': '<line x1="3" y1="12" x2="21" y2="12"/><line x1="3" y1="6" x2="21" y2="6"/><line x1="3" y1="18" x2="21" y2="18"/>',
    'chevron-left': '<polyline points="15 18 9 12 15 6"/>',
    'chevron-right': '<polyline points="9 18 15 12 9 6"/>',
    'x': '<line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>',
    'log-out': '<path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" y1="12" x2="9" y2="12"/>',
    'plus': '<line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/>',
    'download': '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/>',
    'upload': '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="17 8 12 3 7 8"/><line x1="12" y1="3" x2="12" y2="15"/>',
    'refresh': '<polyline points="23 4 23 10 17 10"/><polyline points="1 20 1 14 7 14"/><path d="M3.51 9a9 9 0 0 1 14.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0 0 20.49 15"/>',
    'check': '<polyline points="20 6 9 17 4 12"/>',
    'alert-triangle': '<path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/>',
    'activity': '<polyline points="22 12 18 12 15 21 9 3 6 12 2 12"/>',
    'calendar': '<rect x="3" y="4" width="18" height="18" rx="2" ry="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/>',
    'filter': '<polygon points="22 3 2 3 10 12.46 10 19 14 21 14 12.46 22 3"/>',
    'eye': '<path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/>',
    'info': '<circle cx="12" cy="12" r="10"/><line x1="12" y1="16" x2="12" y2="12"/><line x1="12" y1="8" x2="12.01" y2="8"/>',
    'external-link': '<path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/><polyline points="15 3 21 3 21 9"/><line x1="10" y1="14" x2="21" y2="3"/>',
    'zap': '<polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/>',
    'users': '<path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/>',
    'clock': '<circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/>',
    'trash': '<polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/>',
    'edit': '<path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/>',
    'play': '<polygon points="5 3 19 12 5 21 5 3"/>',
    'target': '<circle cx="12" cy="12" r="10"/><circle cx="12" cy="12" r="6"/><circle cx="12" cy="12" r="2"/>',
    'layers': '<polygon points="12 2 2 7 12 12 22 7 12 2"/><polyline points="2 17 12 22 22 17"/><polyline points="2 12 12 17 22 12"/>',
    'globe': '<circle cx="12" cy="12" r="10"/><line x1="2" y1="12" x2="22" y2="12"/><path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/>',
    'server': '<rect x="2" y="2" width="20" height="8" rx="2" ry="2"/><rect x="2" y="14" width="20" height="8" rx="2" ry="2"/><line x1="6" y1="6" x2="6.01" y2="6"/><line x1="6" y1="18" x2="6.01" y2="18"/>',
};

function getIcon(name, size = 20) {
    const paths = ICONS[name] || ICONS['grid'];
    return `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${paths}</svg>`;
}

// ---- Get Current User ----
function getCurrentUser() {
    try {
        const userData = localStorage.getItem('currentUser');
        if (userData) return JSON.parse(userData);
    } catch (e) {}
    return { full_name: 'Admin User', email: 'admin@crimeanalytics.com', role: 'admin', username: 'admin' };
}

function getUserInitials(name) {
    return name.split(' ').map(w => w[0]).join('').toUpperCase().slice(0, 2);
}

// ---- Detect Current Page ----
function getCurrentPage() {
    const path = window.location.pathname;
    const filename = path.split('/').pop().replace('.html', '');
    const pageMap = {
        'dashboard': 'dashboard',
        'analytics': 'analytics',
        'forecasting': 'forecasting',
        'heatmap': 'heatmap',
        'alerts': 'alerts',
        'data-management': 'data',
        'models': 'models',
        'reports': 'reports',
        'admin': 'admin',
        'settings': 'settings',
    };
    return pageMap[filename] || 'dashboard';
}

// ---- Build Sidebar HTML ----
function buildSidebar() {
    const currentPage = getCurrentPage();
    const user = getCurrentUser();

    let navHTML = '';
    NAV_CONFIG.forEach(section => {
        navHTML += `<div class="nav-section">
            <div class="nav-section-title">${section.section}</div>`;
        section.items.forEach(item => {
            const isActive = item.id === currentPage;
            const badgeHTML = item.badge ? `<span class="nav-badge">${item.badge}</span>` : '';
            navHTML += `
            <a href="${item.href}" class="nav-item ${isActive ? 'active' : ''}" id="nav-${item.id}">
                <span class="nav-icon">${getIcon(item.icon)}</span>
                <span>${item.label}</span>
                ${badgeHTML}
            </a>`;
        });
        navHTML += `</div>`;
    });

    return `
    <div class="sidebar-overlay" onclick="toggleSidebar()"></div>
    <aside class="sidebar" id="sidebar">
        <div class="sidebar-header">
            <div class="sidebar-logo">
                <svg width="20" height="20" viewBox="0 0 32 32" fill="none">
                    <path d="M16 2L3 9V23L16 30L29 23V9L16 2Z" fill="white" opacity="0.9"/>
                    <path d="M16 6L7 11V21L16 26L25 21V11L16 6Z" fill="white" opacity="0.3"/>
                    <path d="M16 10L11 13V19L16 22L21 19V13L16 10Z" fill="white" opacity="0.5"/>
                </svg>
            </div>
            <div class="sidebar-brand">Crime<span>Rate</span></div>
        </div>
        <button class="sidebar-collapse-btn" onclick="toggleCollapse()" data-tooltip="Collapse">
            ${getIcon('chevron-left', 14)}
        </button>
        <nav class="sidebar-nav">
            ${navHTML}
        </nav>
        <div class="sidebar-footer">
            <div class="sidebar-user" onclick="window.location.href='settings.html'">
                <div class="user-avatar">${getUserInitials(user.full_name)}</div>
                <div class="user-info">
                    <div class="user-name">${user.full_name}</div>
                    <div class="user-role">${user.role === 'admin' ? 'Administrator' : 'Analyst'}</div>
                </div>
            </div>
        </div>
    </aside>`;
}

// ---- Build Top Header HTML ----
function buildTopHeader(title, subtitle = '') {
    const user = getCurrentUser();
    const subtitleHTML = subtitle ? `<div class="page-subtitle">${subtitle}</div>` : '';

    return `
    <header class="top-header">
        <button class="mobile-menu-btn" onclick="toggleSidebar()">
            ${getIcon('menu', 20)}
        </button>
        <div class="page-title-section">
            <h1 class="page-title">${title}</h1>
            ${subtitleHTML}
        </div>
        <div class="header-actions">
            <div class="header-search">
                <span class="search-icon">${getIcon('search', 16)}</span>
                <input type="text" placeholder="Search..." id="global-search">
                <span class="header-kbd">⌘K</span>
            </div>
            <button class="icon-btn" data-tooltip="Notifications" onclick="showToast('No new notifications')">
                ${getIcon('bell', 18)}
                <span class="notification-dot"></span>
            </button>
            <div class="header-avatar" data-tooltip="${user.full_name}">
                ${getUserInitials(user.full_name)}
            </div>
        </div>
    </header>`;
}

// ---- Initialize Layout Shell ----
function initAppShell(pageTitle, pageSubtitle) {
    // Create sidebar
    const sidebarContainer = document.getElementById('sidebar-container');
    if (sidebarContainer) {
        sidebarContainer.innerHTML = buildSidebar();
    }

    // Create top header
    const headerContainer = document.getElementById('header-container');
    if (headerContainer) {
        headerContainer.innerHTML = buildTopHeader(pageTitle, pageSubtitle);
    }
}

// ---- Sidebar Toggle Functions ----
function toggleSidebar() {
    document.body.classList.toggle('sidebar-open');
}

function toggleCollapse() {
    document.body.classList.toggle('sidebar-collapsed');
    localStorage.setItem('sidebarCollapsed', document.body.classList.contains('sidebar-collapsed'));
}

// Restore sidebar state
document.addEventListener('DOMContentLoaded', () => {
    if (localStorage.getItem('sidebarCollapsed') === 'true') {
        document.body.classList.add('sidebar-collapsed');
    }
});

// ---- Toast Notifications ----
function showToast(message, type = '') {
    const existing = document.querySelectorAll('.toast');
    existing.forEach(t => t.remove());

    const toast = document.createElement('div');
    toast.className = 'toast ' + type;
    toast.innerHTML = `${getIcon('info', 18)} <span>${message}</span>`;
    document.body.appendChild(toast);

    setTimeout(() => {
        toast.style.animation = 'toastOut 0.3s ease forwards';
        setTimeout(() => toast.remove(), 300);
    }, 3500);
}

// ---- Modal Helpers ----
function openModal(id) {
    document.getElementById(id)?.classList.add('open');
    document.body.style.overflow = 'hidden';
}

function closeModal(id) {
    document.getElementById(id)?.classList.remove('open');
    document.body.style.overflow = '';
}

// ---- Utility Functions ----
function formatNumber(num) {
    if (num >= 1000000) return (num / 1000000).toFixed(1) + 'M';
    if (num >= 1000) return (num / 1000).toFixed(1) + 'K';
    return num.toLocaleString();
}

function formatDate(date) {
    return new Date(date).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
}

function formatTime(date) {
    return new Date(date).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });
}

function formatRelativeTime(date) {
    const diff = Date.now() - new Date(date).getTime();
    const minutes = Math.floor(diff / 60000);
    if (minutes < 1) return 'Just now';
    if (minutes < 60) return `${minutes}m ago`;
    const hours = Math.floor(minutes / 60);
    if (hours < 24) return `${hours}h ago`;
    const days = Math.floor(hours / 24);
    if (days < 7) return `${days}d ago`;
    return formatDate(date);
}

function randomBetween(min, max) {
    return Math.floor(Math.random() * (max - min + 1)) + min;
}

function randomFloat(min, max, decimals = 1) {
    return parseFloat((Math.random() * (max - min) + min).toFixed(decimals));
}

// ---- Chart.js Default Config ----
function getChartDefaults() {
    return {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
            legend: {
                display: true,
                position: 'top',
                align: 'end',
                labels: {
                    usePointStyle: true,
                    pointStyle: 'circle',
                    padding: 16,
                    font: { family: 'Inter', size: 12, weight: '500' },
                    color: '#6B7280'
                }
            },
            tooltip: {
                backgroundColor: '#1F2937',
                titleFont: { family: 'Inter', size: 13, weight: '600' },
                bodyFont: { family: 'Inter', size: 12 },
                padding: 12,
                cornerRadius: 8,
                displayColors: true,
                boxPadding: 4
            }
        },
        scales: {
            x: {
                grid: { display: false },
                ticks: { font: { family: 'Inter', size: 11 }, color: '#9CA3AF' },
                border: { display: false }
            },
            y: {
                grid: { color: '#F3F4F6' },
                ticks: { font: { family: 'Inter', size: 11 }, color: '#9CA3AF' },
                border: { display: false }
            }
        }
    };
}

// ---- Simulated Data Generators ----
function generateMonthlyData(months = 12) {
    const labels = [];
    const data = [];
    const now = new Date();
    for (let i = months - 1; i >= 0; i--) {
        const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
        labels.push(d.toLocaleDateString('en-US', { month: 'short', year: '2-digit' }));
        data.push(randomBetween(80, 200));
    }
    return { labels, data };
}

function generateWeeklyData() {
    const labels = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
    const data = labels.map(() => randomBetween(20, 80));
    return { labels, data };
}

function generateCrimeTypes() {
    return {
        labels: ['Theft', 'Assault', 'Burglary', 'Vehicle Theft', 'Vandalism', 'Fraud', 'Drug Offenses'],
        data: [310, 185, 142, 98, 76, 64, 45]
    };
}

// ---- Keyboard Shortcuts ----
document.addEventListener('keydown', (e) => {
    // Cmd/Ctrl + K => Focus search
    if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault();
        const search = document.getElementById('global-search');
        if (search) search.focus();
    }
    // Escape => Close modals
    if (e.key === 'Escape') {
        document.querySelectorAll('.modal-overlay.open').forEach(m => {
            m.classList.remove('open');
        });
        document.body.style.overflow = '';
        document.body.classList.remove('sidebar-open');
    }
});

// ---- Logout ----
function handleLogout() {
    localStorage.removeItem('authToken');
    localStorage.removeItem('currentUser');
    window.location.href = '../auth/login.html';
}
