// productevals.co — Interactive Stage Explorer & Founding Beta Waitlist

function hydrateConfig() {
  const cfg = window.PRODUCT_EVALS_CONFIG;
  if (!cfg) return;

  if (cfg.instructor) {
    const nameEl = document.getElementById('instructor-name');
    const roleEl = document.getElementById('instructor-role');
    const linksEl = document.getElementById('instructor-links');
    if (nameEl && cfg.instructor.name) nameEl.textContent = cfg.instructor.name;
    if (roleEl && cfg.instructor.roleLine) roleEl.textContent = cfg.instructor.roleLine;

    if (linksEl) {
      const links = [];
      if (cfg.instructor.linkedinUrl) {
        links.push(`<a class="instructor-link" href="${cfg.instructor.linkedinUrl}" target="_blank" rel="noopener noreferrer">LinkedIn ↗</a>`);
      }
      if (cfg.instructor.xUrl) {
        links.push(`<a class="instructor-link" href="${cfg.instructor.xUrl}" target="_blank" rel="noopener noreferrer">X / Twitter ↗</a>`);
      }
      linksEl.innerHTML = links.join('');
    }
  }
}

function initStageExplorer() {
  const tabs = document.querySelectorAll('.flow-tab[data-stage]');
  const panes = document.querySelectorAll('.stage-pane[data-stage-panel]');
  if (!tabs.length || !panes.length) return;

  function renderStage(idx) {
    tabs.forEach((t, i) => {
      const active = i === idx;
      t.classList.toggle('active', active);
      t.setAttribute('aria-selected', String(active));
    });

    panes.forEach((pane, i) => {
      const active = i === idx;
      pane.classList.toggle('is-active', active);
      pane.hidden = !active;
    });
  }

  tabs.forEach((tab) => {
    tab.addEventListener('click', () => {
      renderStage(Number(tab.dataset.stage));
    });
  });

  renderStage(0);
}

function initWaitlistForms() {
  const forms = document.querySelectorAll('[data-waitlist-form]');
  const cfg = window.PRODUCT_EVALS_CONFIG || {};
  const endpoint = cfg.waitlist?.formEndpoint?.trim() || '';

  forms.forEach((form) => {
    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      const emailInput = form.querySelector('input[name="email"]');
      const roleSelect = form.querySelector('select[name="role"]');
      const buildingInput = form.querySelector('input[name="building"]');
      const gotchaInput = form.querySelector('input[name="_gotcha"]');
      const submitBtn = form.querySelector('button[type="submit"]');
      const feedback = form.querySelector('.form-feedback');

      if (gotchaInput && gotchaInput.value) {
        return;
      }

      const email = (emailInput?.value || '').trim();
      const role = roleSelect?.value || 'pm-transitioning-ai';
      const building = (buildingInput?.value || '').trim();
      const formLocation = form.dataset.formLocation || 'page';
      const targetEndpoint = endpoint || form.getAttribute('action') || '';

      if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        feedback.className = 'form-feedback err';
        feedback.textContent = 'Please enter a valid work or personal email address.';
        emailInput?.focus();
        return;
      }

      const origText = submitBtn.textContent;
      submitBtn.disabled = true;
      submitBtn.textContent = 'Submitting...';

      const payload = {
        email,
        pm_stage: role,
        building: building || '(not provided)',
        form_location: formLocation,
        source: cfg.domain || 'productevals.co',
        _subject: `Founding Beta Signup (${role}) — productevals.co`,
        submitted_at: new Date().toISOString()
      };

      try {
        if (targetEndpoint) {
          const res = await fetch(targetEndpoint, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
            body: JSON.stringify(payload)
          });
          if (!res.ok) {
            const errData = await res.json().catch(() => null);
            const msg =
              errData && Array.isArray(errData.errors)
                ? errData.errors.map((item) => item.message).join(' ')
                : 'Could not submit right now. Please try again in a moment.';
            throw new Error(msg);
          }
        } else {
          // Local preview fallback until Formspree/webhook endpoint is configured in config.js
          const existing = JSON.parse(localStorage.getItem('productevals_waitlist_preview') || '[]');
          existing.push(payload);
          localStorage.setItem('productevals_waitlist_preview', JSON.stringify(existing));
        }

        feedback.className = 'form-feedback ok';
        feedback.textContent = `You're on the Founding Beta list (${email}). We'll reach out with early access to the first break-and-fix labs.`;
        form.reset();
      } catch (err) {
        feedback.className = 'form-feedback err';
        feedback.textContent = err?.message || 'Could not submit right now. Please try again in a moment.';
      } finally {
        submitBtn.disabled = false;
        submitBtn.textContent = origText;
      }
    });
  });
}

document.addEventListener('DOMContentLoaded', () => {
  hydrateConfig();
  initStageExplorer();
  initWaitlistForms();
});
