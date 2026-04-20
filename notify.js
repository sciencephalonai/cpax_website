/* ==========================================================================
   CPAx — Waitlist form (notify.html)
   Prefill email from ?email=, render state chips, submit to Formbold
   ========================================================================== */

(() => {
    'use strict';

    const STATES = [
        ['AL','Alabama'],['AK','Alaska'],['AZ','Arizona'],['AR','Arkansas'],
        ['CA','California'],['CO','Colorado'],['CT','Connecticut'],['DE','Delaware'],
        ['DC','DC'],['FL','Florida'],['GA','Georgia'],['HI','Hawaii'],
        ['ID','Idaho'],['IL','Illinois'],['IN','Indiana'],['IA','Iowa'],
        ['KS','Kansas'],['KY','Kentucky'],['LA','Louisiana'],['ME','Maine'],
        ['MD','Maryland'],['MA','Massachusetts'],['MI','Michigan'],['MN','Minnesota'],
        ['MS','Mississippi'],['MO','Missouri'],['MT','Montana'],['NE','Nebraska'],
        ['NV','Nevada'],['NH','New Hampshire'],['NJ','New Jersey'],['NM','New Mexico'],
        ['NY','New York'],['NC','North Carolina'],['ND','North Dakota'],['OH','Ohio'],
        ['OK','Oklahoma'],['OR','Oregon'],['PA','Pennsylvania'],['RI','Rhode Island'],
        ['SC','South Carolina'],['SD','South Dakota'],['TN','Tennessee'],['TX','Texas'],
        ['UT','Utah'],['VT','Vermont'],['VA','Virginia'],['WA','Washington'],
        ['WV','West Virginia'],['WI','Wisconsin'],['WY','Wyoming'],
    ];

    /* ---------- Prefill email from ?email= ---------- */
    const params = new URLSearchParams(window.location.search);
    const emailFromQS = (params.get('email') || '').trim();
    const emailField = document.getElementById('email');
    if (emailField && emailFromQS) {
        emailField.value = emailFromQS;
    }

    /* ---------- Render state chips ---------- */
    const grid = document.getElementById('states-grid');
    const hidden = document.getElementById('states_served');
    const count = document.getElementById('states-count');
    const toggleAllBtn = document.getElementById('states-toggle-all');

    const selected = new Set();

    function syncHidden() {
        hidden.value = Array.from(selected).join(',');
        const n = selected.size;
        count.textContent = n === 0
            ? '0 selected'
            : (n === STATES.length ? 'All states selected' : `${n} selected`);
        toggleAllBtn.textContent = n === STATES.length ? 'Clear all' : 'Select all';
    }

    if (grid) {
        STATES.forEach(([code, name]) => {
            const btn = document.createElement('button');
            btn.type = 'button';
            btn.className = 'chip';
            btn.dataset.code = code;
            btn.setAttribute('aria-pressed', 'false');
            btn.title = name;
            btn.textContent = code;
            btn.addEventListener('click', () => {
                if (selected.has(code)) {
                    selected.delete(code);
                    btn.classList.remove('chip--on');
                    btn.setAttribute('aria-pressed', 'false');
                } else {
                    selected.add(code);
                    btn.classList.add('chip--on');
                    btn.setAttribute('aria-pressed', 'true');
                }
                syncHidden();
            });
            grid.appendChild(btn);
        });
        syncHidden();
    }

    if (toggleAllBtn && grid) {
        toggleAllBtn.addEventListener('click', () => {
            const allOn = selected.size === STATES.length;
            selected.clear();
            grid.querySelectorAll('.chip').forEach((btn) => {
                if (!allOn) {
                    selected.add(btn.dataset.code);
                    btn.classList.add('chip--on');
                    btn.setAttribute('aria-pressed', 'true');
                } else {
                    btn.classList.remove('chip--on');
                    btn.setAttribute('aria-pressed', 'false');
                }
            });
            syncHidden();
        });
    }

    /* ---------- Custom validation: SE-branded inline error popup (replaces browser's native popup) ---------- */
    const form = document.getElementById('waitlist-form');
    const privacyEl = form ? form.querySelector('.form-privacy') : null;
    const defaultPrivacy = privacyEl ? privacyEl.textContent : '';

    const REQUIRED_FIELDS = [
        { id: 'first_name',  type: 'text'  },
        { id: 'last_name',   type: 'text'  },
        { id: 'email',       type: 'email' },
        { id: 'firm_name',   type: 'text'  },
    ];

    function buildPopover(msg) {
        const p = document.createElement('div');
        p.className = 'field-popover';
        p.setAttribute('role', 'alert');
        p.innerHTML =
            '<img src="assets/icon_sciencephalon.svg" alt="" class="field-popover-icon" aria-hidden="true">' +
            '<span class="field-popover-msg"></span>';
        p.querySelector('.field-popover-msg').textContent = msg;
        return p;
    }

    function attachPopover(host, msg) {
        // Remove any existing popover on this host
        const existing = host.querySelector(':scope > .field-popover');
        if (existing) existing.remove();
        host.appendChild(buildPopover(msg));
    }

    function clearFieldError(el) {
        el.classList.remove('field-error');
        const host = el.closest('.field');
        if (host) {
            const p = host.querySelector(':scope > .field-popover');
            if (p) p.remove();
        }
    }

    function clearStatesError() {
        if (grid) grid.classList.remove('states-error');
        const host = grid ? grid.closest('.field') : null;
        if (host) {
            const p = host.querySelector(':scope > .field-popover');
            if (p) p.remove();
        }
    }

    if (form) {
        form.addEventListener('submit', (e) => {
            let firstInvalid = null;
            let allValid = true;

            // Reset all errors before revalidating
            form.querySelectorAll('.field-popover').forEach((p) => p.remove());
            form.querySelectorAll('.field-error').forEach((el) => el.classList.remove('field-error'));
            if (grid) grid.classList.remove('states-error');

            REQUIRED_FIELDS.forEach(({ id, type }) => {
                const el = document.getElementById(id);
                if (!el) return;
                const value = (el.value || '').trim();
                let msg = null;
                if (!value) {
                    msg = 'Please fill out this field.';
                } else if (type === 'email' && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) {
                    msg = 'Please enter a valid email address.';
                }
                if (msg) {
                    allValid = false;
                    el.classList.add('field-error');
                    const host = el.closest('.field');
                    if (host) attachPopover(host, msg);
                    if (!firstInvalid) firstInvalid = el;
                }
            });

            // Require at least one state
            if (!selected || selected.size === 0) {
                allValid = false;
                if (grid) {
                    grid.classList.add('states-error');
                    const host = grid.closest('.field');
                    if (host) attachPopover(host, 'Please select at least one state you serve.');
                    if (!firstInvalid) firstInvalid = grid;
                }
            }

            if (!allValid) {
                e.preventDefault();
                if (firstInvalid) {
                    if (typeof firstInvalid.focus === 'function') firstInvalid.focus({ preventScroll: true });
                    firstInvalid.scrollIntoView({ behavior: 'smooth', block: 'center' });
                }
                if (privacyEl) {
                    privacyEl.textContent = 'A few fields need attention.';
                    privacyEl.classList.add('error');
                }
            }
        });

        // Clear a field's error as soon as the user edits it
        form.addEventListener('input', (e) => {
            if (e.target && e.target.classList && e.target.classList.contains('field-error')) {
                clearFieldError(e.target);
            }
            if (privacyEl && privacyEl.classList.contains('error')) {
                privacyEl.textContent = defaultPrivacy;
                privacyEl.classList.remove('error');
            }
        });

        // Clear states error as soon as the user picks any chip
        if (grid) {
            grid.addEventListener('click', (e) => {
                if (e.target && e.target.classList && e.target.classList.contains('chip')) {
                    clearStatesError();
                }
            });
        }
    }
})();
