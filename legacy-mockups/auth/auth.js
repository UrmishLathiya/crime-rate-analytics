/* ============================================
   CrimeRate Analytics — Auth Shared JavaScript
   Reusable utilities for all auth pages
   ============================================ */

// ---- Alert System ----
function showAlert(elementId, message, type = 'error') {
    const el = document.getElementById(elementId);
    if (!el) return;
    el.textContent = message;
    el.className = 'alert alert-' + type;
    el.style.display = 'flex';

    // Auto-dismiss success/info after 8s
    if (type === 'success' || type === 'info') {
        setTimeout(() => {
            if (el.textContent === message) {
                hideAlert(elementId);
            }
        }, 8000);
    }
}

function hideAlert(elementId) {
    const el = document.getElementById(elementId);
    if (!el) return;
    el.style.display = 'none';
}

// ---- Toggle Password Visibility ----
function togglePassword(inputId, btn) {
    const input = document.getElementById(inputId);
    const eyeOpen = btn.querySelector('.eye-open');
    const eyeClosed = btn.querySelector('.eye-closed');

    if (input.type === 'password') {
        input.type = 'text';
        eyeOpen.style.display = 'none';
        eyeClosed.style.display = 'block';
    } else {
        input.type = 'password';
        eyeOpen.style.display = 'block';
        eyeClosed.style.display = 'none';
    }
}

// ---- Password Strength Calculator ----
function calculatePasswordStrength(password) {
    let score = 0;
    if (password.length >= 8) score++;
    if (/[A-Z]/.test(password)) score++;
    if (/[0-9]/.test(password)) score++;
    if (/[^A-Za-z0-9]/.test(password)) score++;
    return score;
}

function updatePasswordStrength(password) {
    const strengthEl = document.getElementById('password-strength');
    if (!strengthEl) return;

    const score = calculatePasswordStrength(password);
    const labels = ['', 'Weak', 'Fair', 'Good', 'Strong'];
    const classes = ['', 'strength-weak', 'strength-fair', 'strength-good', 'strength-strong'];

    // Update visual
    strengthEl.className = 'password-strength';
    if (password.length > 0 && score > 0) {
        strengthEl.classList.add(classes[score]);
    }

    const textEl = document.getElementById('strength-text');
    if (textEl) {
        textEl.textContent = password.length > 0 ? labels[score] : '';
    }

    // Update requirement checks
    updateRequirement('req-length', password.length >= 8);
    updateRequirement('req-upper', /[A-Z]/.test(password));
    updateRequirement('req-number', /[0-9]/.test(password));
    updateRequirement('req-special', /[^A-Za-z0-9]/.test(password));

    return score;
}

function updateRequirement(id, met) {
    const el = document.getElementById(id);
    if (!el) return;

    if (met) {
        el.classList.add('met');
        el.querySelector('.req-icon').innerHTML = '<polyline points="20 6 9 17 4 12" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" fill="none"/>';
    } else {
        el.classList.remove('met');
        el.querySelector('.req-icon').innerHTML = '<circle cx="12" cy="12" r="10" stroke="currentColor" stroke-width="2.5" fill="none"/>';
    }
}

// ---- Social Login Handlers (Demo) ----
function handleGoogleLogin() {
    // In production, this would redirect to Google OAuth flow
    showTemporaryNotification('Google authentication would open in a new window');
}

function handleMicrosoftLogin() {
    // In production, this would redirect to Microsoft OAuth flow
    showTemporaryNotification('Microsoft authentication would open in a new window');
}

// ---- Temporary Notification Toast ----
function showTemporaryNotification(message) {
    // Remove existing toasts
    const existing = document.querySelector('.toast-notification');
    if (existing) existing.remove();

    const toast = document.createElement('div');
    toast.className = 'toast-notification';
    toast.innerHTML = `
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <circle cx="12" cy="12" r="10"/>
            <path d="M12 16v-4"/>
            <path d="M12 8h.01"/>
        </svg>
        <span>${message}</span>
    `;

    // Add styles dynamically
    toast.style.cssText = `
        position: fixed;
        top: 24px;
        right: 24px;
        display: flex;
        align-items: center;
        gap: 10px;
        padding: 0.85rem 1.25rem;
        background: #1F2937;
        color: white;
        border-radius: 10px;
        font-size: 0.85rem;
        font-family: inherit;
        box-shadow: 0 10px 25px rgba(0,0,0,0.2);
        z-index: 9999;
        animation: toastIn 0.35s cubic-bezier(0.16, 1, 0.3, 1);
        max-width: 400px;
    `;

    document.body.appendChild(toast);

    // Add animation keyframes if not present
    if (!document.getElementById('toast-styles')) {
        const style = document.createElement('style');
        style.id = 'toast-styles';
        style.textContent = `
            @keyframes toastIn {
                from { opacity: 0; transform: translateY(-12px) scale(0.95); }
                to { opacity: 1; transform: translateY(0) scale(1); }
            }
            @keyframes toastOut {
                from { opacity: 1; transform: translateY(0) scale(1); }
                to { opacity: 0; transform: translateY(-12px) scale(0.95); }
            }
        `;
        document.head.appendChild(style);
    }

    // Remove after delay
    setTimeout(() => {
        toast.style.animation = 'toastOut 0.3s ease forwards';
        setTimeout(() => toast.remove(), 300);
    }, 3500);
}

// ---- Input Focus Animations ----
document.addEventListener('DOMContentLoaded', () => {
    // Add subtle input hover animations
    document.querySelectorAll('.input-wrapper input, .input-wrapper select').forEach(input => {
        input.addEventListener('focus', () => {
            input.closest('.input-wrapper').classList.add('focused');
        });
        input.addEventListener('blur', () => {
            input.closest('.input-wrapper').classList.remove('focused');
        });
    });
});
