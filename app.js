// productevals.co — Interactive Stage Explorer & Founding Beta Waitlist

const HERO_APP_STAGES = [
  {
    kicker: 'Stage 01 · Prototype & Break',
    title: 'Design the flow—then watch messy reality break it.',
    desc: 'Start with a working Photo-to-Listing agentic flow (upload photo → visual extraction → catalog & comp lookup → draft listing & pricing). Run ugly real-world consumer photos through it before reading any eval theory.',
    whatYouDo: 'Configure the agent flow, predict which consumer listings will succeed, and inspect the exact moment a confident-looking listing invents a condition grade or misreads a card edition.',
    whatYouLearn: 'Why 5 happy-path demo wins tell you almost nothing about consumer reliability—and how agentic errors compound across visual extraction, retrieval, and pricing.',
    feedbackSample:
      'TRACE BREAKDOWN · listing_draft_04\n• vision.extract(): missed corner wear on dimly lit photo\n• comps.lookup(): matched Rookie Parallel ($240) instead of Base ($38)\n• product_impact: High buyer return / trust risk — do not tune prompt yet; classify root cause first.'
  },
  {
    kicker: 'Stage 02 · Error Analysis & Quality Bars',
    title: 'Turn user complaints into observable product criteria.',
    desc: 'Instead of vague PM wishes ("make titles catchy and accurate"), inspect real traces and build a failure taxonomy separating data/catalog gaps from model hallucinations and UX friction.',
    whatYouDo: 'Annotate real listing traces, group failures by consumer severity (financial loss, wrong variant, missing defect, copy noise), and write a testable Quality Contract any teammate can grade.',
    whatYouLearn: 'How to distinguish "the catalog lacked the attribute" from "the model ignored it"—so you stop wasting weeks prompt-engineering a retrieval or data problem.',
    feedbackSample:
      'REVIEW FEEDBACK · Quality Contract v1\n✗ Criterion #3 ("Description should feel trustworthy") is too vague — two reviewers disagreed on 7/20 cases.\n✓ Revise to: "Every condition claim (Mint/Used/Damaged) must cite visible photo evidence or abstain for seller confirmation."'
  },
  {
    kicker: 'Stage 03 · Evals & Calibrated AI Judges',
    title: 'Write real evaluators—then catch your judge lying to you.',
    desc: 'Combine fast deterministic checks (price bounds, valid category IDs, required fields) with an AI judge for nuanced listing quality. Then test your judge against independently adjudicated human labels.',
    whatYouDo: 'Author a real LLM-judge rubric, diagnose why an 88%-agreement judge can silently miss 40% of real failures, refine your wording, and validate on a protected held-out set.',
    whatYouLearn: 'Failure-detection recall vs. precision, false acceptance, abstention ("insufficient evidence"), and exactly where automated judges stop being trustworthy.',
    feedbackSample:
      'JUDGE CALIBRATION · Protected Split (80 Fresh Listings)\n• Baseline Judge: 88% agreement, but 60% failure recall (missed 8/20 bad listings!)\n• Your Revised Judge: 92% failure recall · 84% precision · 9% routed to human review.\n• Blind spot remaining: subtle counterfeit stitching still requires human inspection.'
  },
  {
    kicker: 'Stage 04 · Human-in-the-Loop (HITL) Systems',
    title: 'Design where humans stay in the loop—and why.',
    desc: 'Almost no eval course teaches PMs how HITL actually works in production. Learn how human review powers golden datasets, resolves subjective ambiguity, and protects high-stakes consumer actions.',
    whatYouDo: 'Design confidence-based escalation rules (e.g., high-value items >$100, blurry photos, conflicting comps), write clear reviewer guidelines, and balance review cost against buyer return risk.',
    whatYouLearn: 'How to turn Human-in-the-Loop from an expensive manual crutch into a compounding data flywheel that improves both your agent and your evals over time.',
    feedbackSample:
      'HITL SIMULATION · 1,000 Incoming Seller Listings\n• Escalation Rate: 11.4% routed to seller/human confirmation (within 15% ops budget)\n• High-Value Return Risk Caught: 94% of >$100 mispriced or damaged items intercepted\n• Flywheel Output: 42 newly adjudicated edge cases queued for next week’s regression suite.'
  },
  {
    kicker: 'Stage 05 · Experiments, Tradeoffs & Launch Call',
    title: 'Prove your fix worked—and defend Ship, Canary, or Hold.',
    desc: 'Run paired before/after experiments across slices. Discover when an "improved" model secretly slows checkout or hurts budget sellers, then make an evidence-backed release call.',
    whatYouDo: 'Compare candidate interventions (vision prompt vs. comp filter vs. seller-clarification UX) on quality by slice, user effort, p95 latency, and cost per published listing—then defend your rollout.',
    whatYouLearn: 'Release gates, slice regressions, monitoring post-launch drift when user behavior shifts, and when a justified "Hold Launch" is the highest-leverage PM decision.',
    feedbackSample:
      'RELEASE REVIEW · Candidate v2.3\n• Overall listing accuracy: +14pp (71% → 85%)\n• Watchout: Vintage electronics slice regressed -6pp; p95 latency +420ms.\n• Verdict: Canary 10% on trading cards & apparel; hold vintage electronics until comp filter ships.'
  }
];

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
  const panel = document.getElementById('flow-stage-panel');
  if (!tabs.length || !panel) return;

  function renderStage(idx) {
    const st = HERO_APP_STAGES[idx] || HERO_APP_STAGES[0];
    tabs.forEach((t, i) => {
      const active = i === idx;
      t.classList.toggle('active', active);
      t.setAttribute('aria-selected', String(active));
    });

    panel.innerHTML = `
      <div>
        <div class="stage-kicker">${st.kicker}</div>
        <h3 class="stage-title">${st.title}</h3>
        <p class="stage-desc">${st.desc}</p>
        <div class="stage-grid">
          <div class="stage-box">
            <span class="mono-label">WHAT YOU ACTUALLY DO</span>
            <p>${st.whatYouDo}</p>
          </div>
          <div class="stage-box">
            <span class="mono-label">WHAT YOU LEARN BY DOING</span>
            <p>${st.whatYouLearn}</p>
          </div>
        </div>
      </div>
      <div class="stage-feedback-preview">
        <span class="fb-label">Example Lab Feedback You Receive</span>
        <div style="white-space:pre-line;">${st.feedbackSample}</div>
      </div>
    `;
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
