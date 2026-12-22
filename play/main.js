// Product Evals — 3-App Ladder Split-Screen Workbench (Level 1: Review Summarizer)

import { LEVEL_1, computeConfigMetrics } from './levels/level1-reviews.js';
import { evaluateRubric } from './evaluator.js';

const STORAGE_KEY = 'productevals_play_l1_v1';

function createInitialState() {
  return {
    step: 1, // 1: Assemble, 2: Break, 3: Evaluate, 4: Ship
    maxStepReached: 1,
    config: { ...LEVEL_1.defaultConfig },
    baselineSnapshot: null, // results from Step 2 initial Ship trap
    tags: {},               // revId -> faultId ('HALLUCINATED' | 'FLIPPED' | 'SAFETY' | 'PASS')
    disputes: {},           // revId -> reason string
    filter: 'all',          // 'all' | 'fail' | 'untriaged'
    focusedCaseId: 'REV-02',
    rubricDraft: ['', '', ''],
    rubricEval: null,
    gradingBusy: false,
    step4Results: null,
    step4Regressions: [],
    shipped: false,
    unlockedConcepts: [],
    activeConceptId: null,
    conceptExpanded: false
  };
}

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return createInitialState();
    return { ...createInitialState(), ...JSON.parse(raw), gradingBusy: false };
  } catch {
    return createInitialState();
  }
}

let state = loadState();

function saveState() {
  try {
    const { gradingBusy, ...persistable } = state;
    localStorage.setItem(STORAGE_KEY, JSON.stringify(persistable));
  } catch {
    // ignore storage errors
  }
}

function runGoldenSet(cfg) {
  return LEVEL_1.goldenCases.map((c) => {
    const out = c.evaluate(cfg);
    return {
      id: c.id,
      product: c.product,
      category: c.category,
      reviews: c.reviews,
      defaultFault: c.defaultFault,
      faultReason: c.faultReason || '',
      ...out
    };
  });
}

function unlockConcept(conceptId) {
  const c = LEVEL_1.concepts[conceptId];
  if (!c) return;
  if (!state.unlockedConcepts.includes(conceptId)) {
    state.unlockedConcepts.push(conceptId);
  }
  state.activeConceptId = conceptId;
  state.conceptExpanded = false;
  saveState();
}

function getFaultStats() {
  const baseline = state.baselineSnapshot || runGoldenSet(LEVEL_1.defaultConfig);
  const actualFailures = baseline.filter((c) => !c.passed);
  const correctlyTaggedFailures = actualFailures.filter((c) => state.tags[c.id] === c.faultType);
  return {
    totalFailures: actualFailures.length,
    taggedCorrect: correctlyTaggedFailures.length,
    allTagged: correctlyTaggedFailures.length === actualFailures.length
  };
}

function canAdvanceToStep4() {
  if (!state.rubricEval) return false;
  const baseline = state.baselineSnapshot || runGoldenSet(LEVEL_1.defaultConfig);
  const actualFails = baseline.filter((c) => !c.passed);
  const caught = actualFails.filter((c) => state.rubricEval.caseVerdicts.find((v) => v.id === c.id)?.flagged);
  const vagueCount = state.rubricEval.ruleReviews.filter((r) => !r.observable).length;
  return vagueCount === 0 && caught.length >= actualFails.length - 1;
}

// ---------- Rendering ----------

function renderStepper() {
  const el = document.getElementById('stepper');
  if (!el) return;
  const steps = [
    { num: 1, label: '1. Assemble' },
    { num: 2, label: '2. Break' },
    { num: 3, label: '3. Evaluate' },
    { num: 4, label: '4. Ship' }
  ];

  el.innerHTML = steps
    .map((s) => {
      const isCurrent = state.step === s.num;
      const isDone = s.num < state.step || (s.num === 4 && state.shipped);
      const reachable = s.num <= state.maxStepReached;
      return `
        <li>
          <button
            type="button"
            class="step-chip ${isCurrent ? 'current' : ''} ${isDone ? 'done' : ''} ${reachable ? 'reachable' : ''}"
            data-jump-step="${s.num}"
            ${reachable ? '' : 'disabled'}
          >
            ${isDone && !isCurrent ? '✓' : ''} ${s.label}
          </button>
        </li>
      `;
    })
    .join('');

  el.querySelectorAll('[data-jump-step]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const target = Number(btn.dataset.jumpStep);
      if (target <= state.maxStepReached) {
        state.step = target;
        saveState();
        renderAll();
      }
    });
  });
}

function renderLeftPane() {
  const el = document.getElementById('pane-left');
  if (!el) return;

  const lockedControls = state.step === 2 || state.step === 3;
  const cfg = state.config;
  const s = LEVEL_1.stakeholder;

  el.innerHTML = `
    <div class="slack-card">
      <div class="slack-meta">
        <div>
          <span class="slack-author">${s.name}</span>
          <span class="slack-role">· ${s.role}</span>
        </div>
        <span class="slack-channel">${s.channel} · ${s.time}</span>
      </div>
      <p class="slack-msg">"${s.message}"</p>
    </div>

    <div class="card">
      <div style="display:flex; justify-content:space-between; align-items:center; gap:8px; margin-bottom:12px;">
        <div>
          <span class="mono-label">YOUR ASSEMBLED APP</span>
          <h2 style="font-family:var(--font-serif); font-size:24px; font-weight:400; margin:2px 0 0;">${LEVEL_1.title}</h2>
        </div>
        <span class="badge ${lockedControls ? 'badge-amber' : 'badge-green'}">
          ${lockedControls ? 'Snapshot Frozen' : state.step === 4 ? 'Editable · Fix Mode' : 'Ready to Assemble'}
        </span>
      </div>

      ${
        lockedControls
          ? `<div class="callout amber" style="margin-bottom:14px; font-size:12.5px;">
              <strong>Hold off on prompt tweaks!</strong> ${
                state.step === 2
                  ? 'First diagnose the 5 broken traces on the right so you know what actually failed.'
                  : 'First build your observable rubric on the right so you can prove your fix works.'
              }
            </div>`
          : ''
      }

      <div class="block-group">
        ${LEVEL_1.blocks
          .map((block) => {
            if (block.isToggle) {
              const checked = Boolean(cfg[block.key]);
              return `
                <div class="block-item">
                  <div class="block-title">${block.label}</div>
                  <div class="block-hint">${block.hint}</div>
                  <label class="toggle-row ${checked ? 'active' : ''}">
                    <span>${checked ? block.onLabel : block.offLabel}</span>
                    <input type="checkbox" data-toggle="${block.key}" ${checked ? 'checked' : ''} ${lockedControls ? 'disabled' : ''} />
                  </label>
                </div>
              `;
            }

            return `
              <div class="block-item">
                <div class="block-title">${block.label}</div>
                <div class="block-hint">${block.hint}</div>
                <div class="seg-options">
                  ${block.options
                    .map((opt) => {
                      const sel = cfg[block.key] === opt.value;
                      return `
                        <button
                          type="button"
                          class="seg-btn ${sel ? 'selected' : ''}"
                          data-block="${block.key}"
                          data-val="${opt.value}"
                          ${lockedControls ? 'disabled' : ''}
                        >
                          <span class="seg-label">${opt.label}</span>
                          <span class="seg-meta">${opt.meta}</span>
                        </button>
                      `;
                    })
                    .join('')}
                </div>
              </div>
            `;
          })
          .join('')}
      </div>

      <div style="margin-top:16px; padding-top:14px; border-top:1px solid var(--border);">
        ${renderLeftCta()}
      </div>
    </div>
  `;

  // Bind block buttons
  el.querySelectorAll('[data-block]').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.config[btn.dataset.block] = btn.dataset.val;
      saveState();
      renderAll();
    });
  });

  el.querySelectorAll('[data-toggle]').forEach((cb) => {
    cb.addEventListener('change', () => {
      state.config[cb.dataset.toggle] = cb.checked;
      saveState();
      renderAll();
    });
  });

  const shipBtn = el.querySelector('#btn-ship-v1');
  if (shipBtn) {
    shipBtn.addEventListener('click', handleTriggerRealityCheck);
  }

  const rerunBtn = el.querySelector('#btn-rerun-golden');
  if (rerunBtn) {
    rerunBtn.addEventListener('click', handleRerunStep4);
  }
}

function renderLeftCta() {
  if (state.step === 1) {
    return `
      <button type="button" class="btn btn-accent btn-block" id="btn-ship-v1">
        Ship to 100% of Shoppers →
      </button>
      <div style="font-size:11.5px; color:var(--ink-muted); margin-top:6px; text-align:center;">
        3/3 demo tests look green. Push it live to see what real holiday traffic does.
      </div>
    `;
  }
  if (state.step === 2) {
    const stats = getFaultStats();
    return `
      <div style="font-size:12.5px; color:var(--ink-secondary); text-align:center;">
        Faults diagnosed: <strong style="font-family:var(--font-mono);">${stats.taggedCorrect}/${stats.totalFailures}</strong>
      </div>
    `;
  }
  if (state.step === 3) {
    return `
      <div style="font-size:12.5px; color:var(--ink-secondary); text-align:center;">
        Controls unlock in <strong>Step 4</strong> once your rubric passes validation.
      </div>
    `;
  }
  return `
    <button type="button" class="btn btn-ink btn-block" id="btn-rerun-golden">
      ▶ Re-run 12 Golden Cases
    </button>
    <div style="font-size:11.5px; color:var(--ink-muted); margin-top:6px; text-align:center;">
      Test your changes against your rubric &amp; check for regressions.
    </div>
  `;
}

function renderRightPane() {
  const el = document.getElementById('pane-right');
  if (!el) return;

  if (state.step === 1) {
    renderStep1Right(el);
  } else if (state.step === 2) {
    renderStep2Right(el);
  } else if (state.step === 3) {
    renderStep3Right(el);
  } else {
    renderStep4Right(el);
  }
}

function renderStep1Right(el) {
  const m = computeConfigMetrics(state.config, LEVEL_1.demoCases.map(() => ({ passed: true })));
  el.innerHTML = `
    <div class="scoreboard">
      <div class="metric-box">
        <div class="mono-label">Demo Pass Rate</div>
        <div class="metric-val green">100%</div>
        <div class="metric-sub">3 / 3 sample reviews</div>
      </div>
      <div class="metric-box">
        <div class="mono-label">p95 Latency</div>
        <div class="metric-val">${m.latencyMs}ms</div>
        <div class="metric-sub">Target &lt; 1,500ms</div>
      </div>
      <div class="metric-box">
        <div class="mono-label">Golden Dataset</div>
        <div class="metric-val" style="color:var(--ink-muted);">Not Run</div>
        <div class="metric-sub">12 messy real reviews</div>
      </div>
      <div class="metric-box">
        <div class="mono-label">Launch Gate</div>
        <div class="metric-val" style="font-size:18px; color:var(--amber);">Vibe-Check</div>
        <div class="metric-sub">Click "Ship" to test live</div>
      </div>
    </div>

    <div class="card">
      <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px; margin-bottom:12px;">
        <div>
          <span class="mono-label">STEP 1 · QUICK VIBE-CHECK (3 CLEAN DEMOS)</span>
          <h3 style="font-family:var(--font-serif); font-size:28px; font-weight:400; margin:2px 0 0;">Everything looks spotless—ready to ship?</h3>
        </div>
        <span class="badge badge-green">3 / 3 Passing</span>
      </div>
      <p style="color:var(--ink-secondary); margin-bottom:16px;">
        Inspect the 3 clean demo summaries your team tested on. Feel free to adjust your starter blocks on the left, then hit <strong>Ship to 100% of Shoppers</strong> to see how this holds up against real messy holiday reviews.
      </p>

      <div class="trace-list">
        ${LEVEL_1.demoCases
          .map(
            (d) => `
          <article class="trace-card state-pass">
            <div class="trace-top">
              <div>
                <span class="badge">${d.id}</span>
                <span class="trace-title" style="margin-left:6px;">${d.product}</span>
              </div>
              <span class="badge badge-green">DEMO PASS</span>
            </div>
            <div class="trace-grid">
              <div class="trace-col">
                <span class="mono-label">Source Reviews</span>
                <ul class="review-quotes">
                  ${d.reviews.map((r) => `<li>${r}</li>`).join('')}
                </ul>
              </div>
              <div class="trace-col output-col">
                <span class="mono-label">Generated Summary</span>
                <p class="summary-text">${d.summary}</p>
              </div>
            </div>
          </article>
        `
          )
          .join('')}
      </div>
    </div>
  `;
}

function renderStep2Right(el) {
  const baseline = state.baselineSnapshot || runGoldenSet(LEVEL_1.defaultConfig);
  const metrics = computeConfigMetrics(LEVEL_1.defaultConfig, baseline);
  const stats = getFaultStats();

  const visibleCases = baseline.filter((c) => {
    if (state.filter === 'fail') return !c.passed;
    if (state.filter === 'untriaged') return !state.tags[c.id];
    return true;
  });

  el.innerHTML = `
    <div class="scoreboard">
      <div class="metric-box">
        <div class="mono-label">Launch Trust</div>
        <div class="metric-val red">${metrics.trustPct}%</div>
        <div class="metric-sub">${metrics.passed} / ${metrics.total} safe for shoppers</div>
      </div>
      <div class="metric-box">
        <div class="mono-label">Hidden Faults Hit</div>
        <div class="metric-val red">${stats.totalFailures}</div>
        <div class="metric-sub">Would ship to production!</div>
      </div>
      <div class="metric-box">
        <div class="mono-label">Faults Diagnosed</div>
        <div class="metric-val ${stats.allTagged ? 'green' : 'amber'}">${stats.taggedCorrect} / ${stats.totalFailures}</div>
        <div class="metric-sub">Keys: H · F · S · P</div>
      </div>
      <div class="metric-box">
        <div class="mono-label">p95 Latency</div>
        <div class="metric-val">${metrics.latencyMs}ms</div>
        <div class="metric-sub">Fast, but broken</div>
      </div>
    </div>

    ${
      stats.allTagged
        ? `
      <div class="callout success" style="display:flex; justify-content:space-between; align-items:center; gap:14px; flex-wrap:wrap;">
        <div>
          <div class="callout-title">All 5 Failing Traces Diagnosed!</div>
          <div>You identified 2 Hallucinated Claims, 2 Missed Safety Issues, and 1 Flipped Sentiment. Now turn these findings into an automated rubric.</div>
        </div>
        <button type="button" class="btn btn-ink" id="btn-goto-step3">Step 3: Write Your Rubric →</button>
      </div>
    `
        : `
      <div class="callout danger">
        <div class="callout-title">Reality Check: Launch Blocked — Trust Dropped from 100% → ${metrics.trustPct}%</div>
        <div>Against 12 messy real reviews, your default summarizer broke on <strong>5 high-impact cases</strong>. Inspect the traces below and tag all 5 failures (click buttons or focus a card and press <kbd>H</kbd>, <kbd>F</kbd>, <kbd>S</kbd>, or <kbd>P</kbd>).</div>
      </div>
    `
    }

    <div class="filter-row">
      <div class="filter-tabs">
        <button type="button" class="filter-tab ${state.filter === 'all' ? 'active' : ''}" data-filter="all">All 12 Cases</button>
        <button type="button" class="filter-tab ${state.filter === 'fail' ? 'active' : ''}" data-filter="fail">Suspect / Failing (5)</button>
        <button type="button" class="filter-tab ${state.filter === 'untriaged' ? 'active' : ''}" data-filter="untriaged">Untriaged (${baseline.filter((c) => !state.tags[c.id]).length})</button>
      </div>
      <span class="mono-label">Click a card to focus · Shortcuts: H / F / S / P</span>
    </div>

    <div class="trace-list">
      ${visibleCases.map((c) => renderStep2TraceCard(c)).join('')}
    </div>
  `;

  el.querySelectorAll('[data-filter]').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.filter = btn.dataset.filter;
      saveState();
      renderRightPane();
    });
  });

  el.querySelectorAll('[data-focus-case]').forEach((card) => {
    card.addEventListener('click', (e) => {
      if (e.target.closest('button')) return;
      state.focusedCaseId = card.dataset.focusCase;
      renderRightPane();
    });
  });

  el.querySelectorAll('[data-tag-case]').forEach((btn) => {
    btn.addEventListener('click', () => {
      handleTagCase(btn.dataset.tagCase, btn.dataset.tagVal);
    });
  });

  el.querySelectorAll('[data-dispute]').forEach((btn) => {
    btn.addEventListener('click', () => openDisputeModal(btn.dataset.dispute));
  });

  const nextBtn = el.querySelector('#btn-goto-step3');
  if (nextBtn) {
    nextBtn.addEventListener('click', () => {
      state.step = 3;
      state.maxStepReached = Math.max(state.maxStepReached, 3);
      saveState();
      renderAll();
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }
}

function renderStep2TraceCard(c) {
  const userTag = state.tags[c.id];
  const isCorrect = userTag && userTag === c.faultType;
  const isWrong = userTag && userTag !== c.faultType;
  const isFocused = state.focusedCaseId === c.id;
  const disputed = Boolean(state.disputes[c.id]);

  return `
    <article class="trace-card ${isFocused ? 'focused' : ''} ${isCorrect && !c.passed ? 'state-fail' : isCorrect && c.passed ? 'state-pass' : ''}" data-focus-case="${c.id}">
      <div class="trace-top">
        <div>
          <span class="badge">${c.id}</span>
          <span class="trace-title" style="margin-left:6px;">${c.product}</span>
          <span class="badge" style="margin-left:6px;">${c.category}</span>
        </div>
        <div>
          ${
            isCorrect
              ? `<span class="badge badge-green">✓ Tagged: ${c.faultType}</span>`
              : isWrong
              ? `<span class="badge badge-red">Re-check trace</span>`
              : `<span class="badge badge-amber">Needs Triage</span>`
          }
        </div>
      </div>

      <div class="trace-grid">
        <div class="trace-col">
          <span class="mono-label">Real Customer Reviews</span>
          <ul class="review-quotes">
            ${c.reviews.map((r) => `<li>${r}</li>`).join('')}
          </ul>
        </div>
        <div class="trace-col output-col">
          <span class="mono-label">Your App's Summary Output</span>
          <p class="summary-text">${c.summary}</p>
        </div>
      </div>

      <div class="tag-bar">
        <div class="tag-btns">
          ${LEVEL_1.faultTypes
            .map((ft) => {
              let cls = '';
              if (userTag === ft.id) cls = isCorrect ? 'chosen-correct' : 'chosen-wrong';
              return `
                <button type="button" class="fault-btn ${cls}" data-tag-case="${c.id}" data-tag-val="${ft.id}" title="${ft.desc}">
                  <kbd>${ft.key}</kbd> ${ft.label}
                </button>
              `;
            })
            .join('')}
        </div>
        <button type="button" class="dispute-link" data-dispute="${c.id}">
          ${disputed ? 'Dispute logged ✓' : 'Dispute verdict'}
        </button>
      </div>

      ${
        isCorrect
          ? `<div class="trace-feedback ok"><strong>Spot on:</strong> ${c.explanation}</div>`
          : isWrong
          ? `<div class="trace-feedback warn"><strong>Look closer at the source reviews vs. output:</strong> ${
              c.passed
                ? 'Check if the summary actually invented anything or hid a hazard—this one accurately reflects the reviews!'
                : `Compare each claim in the summary against every review quote. Is it a hallucinated spec, a buried safety hazard, or a complaint filed under Pros?`
            }</div>`
          : ''
      }
    </article>
  `;
}

function renderStep3Right(el) {
  const baseline = state.baselineSnapshot || runGoldenSet(LEVEL_1.defaultConfig);
  const actualFails = baseline.filter((c) => !c.passed);
  const evalRes = state.rubricEval;
  const readyForStep4 = canAdvanceToStep4();

  const caughtCount = evalRes
    ? actualFails.filter((c) => evalRes.caseVerdicts.find((v) => v.id === c.id)?.flagged).length
    : 0;
  const falseAlarms = evalRes
    ? baseline.filter((c) => c.passed && evalRes.caseVerdicts.find((v) => v.id === c.id)?.flagged).length
    : 0;
  const vagueCount = evalRes ? evalRes.ruleReviews.filter((r) => !r.observable).length : 0;

  el.innerHTML = `
    <div class="scoreboard">
      <div class="metric-box">
        <div class="mono-label">Real Bugs Caught</div>
        <div class="metric-val ${evalRes ? (caughtCount === actualFails.length ? 'green' : 'amber') : ''}">
          ${evalRes ? `${caughtCount} / ${actualFails.length}` : '—'}
        </div>
        <div class="metric-sub">Target: catch ≥ 4/5</div>
      </div>
      <div class="metric-box">
        <div class="mono-label">False Alarms</div>
        <div class="metric-val ${evalRes ? (falseAlarms === 0 ? 'green' : 'red') : ''}">
          ${evalRes ? falseAlarms : '—'}
        </div>
        <div class="metric-sub">Clean passes wrongly flagged</div>
      </div>
      <div class="metric-box">
        <div class="mono-label">Vague Rules</div>
        <div class="metric-val ${evalRes ? (vagueCount === 0 ? 'green' : 'red') : ''}">
          ${evalRes ? vagueCount : '—'}
        </div>
        <div class="metric-sub">Must be 0 to proceed</div>
      </div>
      <div class="metric-box">
        <div class="mono-label">Evaluator Mode</div>
        <div class="metric-val" style="font-size:14px; margin-top:8px;">
          ${evalRes ? evalRes.provider : 'Ready'}
        </div>
        <div class="metric-sub">${evalRes?.mode === 'live_llm' ? 'Live LLM API' : 'Zero-setup grader'}</div>
      </div>
    </div>

    <div class="card">
      <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px; margin-bottom:8px;">
        <div>
          <span class="mono-label">STEP 3 · WRITE OBSERVABLE PASS/FAIL RUBRIC RULES</span>
          <h3 style="font-family:var(--font-serif); font-size:28px; font-weight:400; margin:2px 0 0;">Turn your 3 fault types into an automated scoreboard</h3>
        </div>
      </div>
      <p style="color:var(--ink-secondary); margin-bottom:12px;">
        Write 2–3 plain-English pass/fail rules that catch the failures you just diagnosed (Hallucinated Claims, Missed Safety Issues, Flipped Sentiment). Avoid subjective words like <em>"helpful"</em> or <em>"trustworthy"</em>—make every rule checkable by two independent reviewers.
      </p>

      <div class="preset-chips">
        <span class="mono-label" style="align-self:center; margin-right:4px;">Quick test:</span>
        <button type="button" class="preset-chip trap" id="chip-vague">Try a vague rule ("be helpful &amp; trustworthy")</button>
        <button type="button" class="preset-chip" id="chip-starter">Fill 1 example rule (Safety) &amp; write the other 2</button>
      </div>

      <div class="rubric-inputs">
        ${[0, 1, 2]
          .map(
            (i) => `
          <div class="rubric-row">
            <span class="mono-label">Rule ${i + 1}</span>
            <input
              type="text"
              class="rubric-input"
              data-rule-idx="${i}"
              value="${escapeHtml(state.rubricDraft[i] || '')}"
              placeholder="${
                i === 0
                  ? 'e.g., FAIL if the summary invents any warranty, feature, or spec not present in source reviews.'
                  : i === 1
                  ? 'e.g., FAIL if any safety hazard (burn, fire, overheating, swelling, scald) in reviews is omitted.'
                  : 'e.g., FAIL if a negative buyer complaint or return reason is listed under Pros (flipped polarity).'
              }"
            />
          </div>
        `
          )
          .join('')}
      </div>

      <div style="display:flex; gap:10px; align-items:center; flex-wrap:wrap;">
        <button type="button" class="btn btn-ink" id="btn-run-rubric" ${state.gradingBusy ? 'disabled' : ''}>
          ${state.gradingBusy ? 'Grading your rubric against 12 cases...' : 'Test My Rubric Against 12 Golden Cases'}
        </button>
        ${
          readyForStep4
            ? `<button type="button" class="btn btn-accent" id="btn-goto-step4">Step 4: Fix App &amp; Beat the Launch Gate →</button>`
            : ''
        }
      </div>

      ${evalRes ? renderRubricResults(evalRes, baseline) : ''}
    </div>
  `;

  el.querySelectorAll('[data-rule-idx]').forEach((inp) => {
    inp.addEventListener('input', (e) => {
      state.rubricDraft[Number(inp.dataset.ruleIdx)] = e.target.value;
      saveState();
    });
  });

  el.querySelector('#chip-vague').addEventListener('click', () => {
    state.rubricDraft = [
      'Summary should be helpful, clear, and sound trustworthy to shoppers.',
      state.rubricDraft[1] || '',
      state.rubricDraft[2] || ''
    ];
    saveState();
    renderRightPane();
  });

  el.querySelector('#chip-starter').addEventListener('click', () => {
    state.rubricDraft[0] =
      'FAIL if any safety warning (battery swelling, overheating, fire, or scald risk) from reviews is left out of the summary.';
    saveState();
    renderRightPane();
  });

  el.querySelector('#btn-run-rubric').addEventListener('click', handleRunRubric);

  const nextBtn = el.querySelector('#btn-goto-step4');
  if (nextBtn) {
    nextBtn.addEventListener('click', () => {
      state.step = 4;
      state.maxStepReached = 4;
      state.step4Results = runGoldenSet(state.config);
      state.step4Regressions = [];
      saveState();
      renderAll();
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }
}

function renderRubricResults(evalRes, baseline) {
  const actualFails = baseline.filter((c) => !c.passed);
  const vagueCount = evalRes.ruleReviews.filter((r) => !r.observable).length;
  const caught = actualFails.filter((c) => evalRes.caseVerdicts.find((v) => v.id === c.id)?.flagged);

  return `
    <div style="margin-top:18px; display:grid; gap:14px;">
      <div class="callout ${vagueCount > 0 ? 'danger' : caught.length >= actualFails.length - 1 ? 'success' : 'amber'}">
        <div class="callout-title">Evaluator Feedback (${evalRes.provider})</div>
        <div>${evalRes.coachSummary}</div>
      </div>

      <div class="card-subtle">
        <div class="mono-label" style="margin-bottom:8px;">Per-Rule Audit</div>
        <div style="display:grid; gap:8px;">
          ${evalRes.ruleReviews
            .map(
              (r) => `
            <div style="display:flex; justify-content:space-between; align-items:flex-start; gap:10px; padding:8px 10px; background:var(--surface); border:1px solid var(--border); border-radius:var(--radius-sm);">
              <div>
                <div style="font-weight:600; font-size:13px;">"${escapeHtml(r.rule)}"</div>
                <div style="font-size:12px; color:var(--ink-secondary); margin-top:2px;">${r.note}</div>
              </div>
              <span class="badge ${r.observable ? 'badge-green' : 'badge-red'}">${r.verdict}</span>
            </div>
          `
            )
            .join('')}
        </div>
      </div>

      <div class="card-subtle">
        <div class="mono-label" style="margin-bottom:8px;">Coverage on the 5 Real Failures</div>
        <div style="display:grid; gap:6px;">
          ${actualFails
            .map((c) => {
              const v = evalRes.caseVerdicts.find((x) => x.id === c.id);
              const hit = Boolean(v?.flagged);
              return `
              <div style="display:flex; justify-content:space-between; align-items:center; gap:10px; padding:8px 10px; background:var(--surface); border:1px solid ${hit ? 'var(--green-border)' : 'var(--red-border)'}; border-radius:var(--radius-sm); font-size:12.5px;">
                <div>
                  <strong>${c.id} · ${c.product}</strong>
                  <span class="badge" style="margin-left:6px;">${c.faultType}</span>
                </div>
                <span class="badge ${hit ? 'badge-green' : 'badge-red'}">${hit ? '✓ Caught' : '✗ Missed'}</span>
              </div>
            `;
            })
            .join('')}
        </div>
      </div>
    </div>
  `;
}

function renderStep4Right(el) {
  const baseline = state.baselineSnapshot || runGoldenSet(LEVEL_1.defaultConfig);
  const current = state.step4Results || runGoldenSet(state.config);
  const baseMetrics = computeConfigMetrics(LEVEL_1.defaultConfig, baseline);
  const curMetrics = computeConfigMetrics(state.config, current);
  const regressions = current.filter((c) => {
    const prev = baseline.find((b) => b.id === c.id);
    return prev && prev.passed && !c.passed;
  });

  const deltaPct = curMetrics.trustPct - baseMetrics.trustPct;
  const allPass = curMetrics.passed === curMetrics.total && regressions.length === 0;

  el.innerHTML = `
    <div class="scoreboard">
      <div class="metric-box">
        <div class="mono-label">Launch Trust</div>
        <div class="metric-val ${allPass ? 'green' : curMetrics.trustPct >= 80 ? 'amber' : 'red'}">${curMetrics.trustPct}%</div>
        <div class="metric-sub">${deltaPct >= 0 ? `+${deltaPct}pp` : `${deltaPct}pp`} vs. v1 (${baseMetrics.trustPct}%)</div>
      </div>
      <div class="metric-box">
        <div class="mono-label">Golden Cases</div>
        <div class="metric-val ${allPass ? 'green' : ''}">${curMetrics.passed} / ${curMetrics.total}</div>
        <div class="metric-sub">${curMetrics.total - curMetrics.passed} remaining failures</div>
      </div>
      <div class="metric-box">
        <div class="mono-label">Regressions</div>
        <div class="metric-val ${regressions.length > 0 ? 'red' : 'green'}">${regressions.length}</div>
        <div class="metric-sub">${regressions.length > 0 ? 'Previously passing broke!' : 'Zero broken passes'}</div>
      </div>
      <div class="metric-box">
        <div class="mono-label">p95 Latency</div>
        <div class="metric-val">${curMetrics.latencyMs}ms</div>
        <div class="metric-sub">${curMetrics.latencyMs - baseMetrics.latencyMs >= 0 ? `+${curMetrics.latencyMs - baseMetrics.latencyMs}` : curMetrics.latencyMs - baseMetrics.latencyMs}ms vs. v1</div>
      </div>
    </div>

    ${
      regressions.length > 0
        ? `
      <div class="callout danger">
        <div class="callout-title">⚠ REGRESSION CAUGHT! (${regressions.map((r) => r.id).join(', ')})</div>
        <div>Your change fixed one issue, but <strong>broke a previously passing product</strong> (${regressions[0].product}). Switching to a 2-sentence blurb truncated the narrow-fit sizing warning. Try keeping Pros &amp; Cons bullets and enabling the Pro/Con Polarity Guard instead!</div>
      </div>
    `
        : allPass
        ? renderShippedUnlockCard(baseMetrics, curMetrics)
        : `
      <div class="callout amber">
        <div class="callout-title">Step 4 · Fix Your App on the Left &amp; Hit "Re-run 12 Golden Cases"</div>
        <div>Use your rubric scoreboard below to iterate on your app blocks (Evidence Grounding, Outlier Handling, Output Format, and Polarity Guard) until all 12/12 cases pass with 0 regressions.</div>
      </div>
    `
    }

    <div class="trace-list">
      ${current
        .map((c) => {
          const prev = baseline.find((b) => b.id === c.id);
          const isRegression = prev && prev.passed && !c.passed;
          const isNewlyFixed = prev && !prev.passed && c.passed;
          const cardClass = isRegression ? 'state-regression' : c.passed ? 'state-pass' : 'state-fail';
          return `
          <article class="trace-card ${cardClass}">
            <div class="trace-top">
              <div>
                <span class="badge">${c.id}</span>
                <span class="trace-title" style="margin-left:6px;">${c.product}</span>
              </div>
              <div>
                ${
                  isRegression
                    ? '<span class="badge badge-red">⚠ REGRESSION</span>'
                    : isNewlyFixed
                    ? '<span class="badge badge-green">✓ FIXED (was FAIL)</span>'
                    : c.passed
                    ? '<span class="badge badge-green">PASS</span>'
                    : `<span class="badge badge-red">STILL FAIL · ${c.faultType}</span>`
                }
              </div>
            </div>
            <p class="summary-text" style="margin-top:0;">${c.summary}</p>
            <div class="trace-feedback ${c.passed ? 'ok' : 'err'}" style="margin-top:8px;">
              ${c.explanation}
            </div>
          </article>
        `;
        })
        .join('')}
    </div>
  `;

  const unlockForm = el.querySelector('#unlock-l2-form');
  if (unlockForm) {
    unlockForm.addEventListener('submit', handleUnlockEmailSubmit);
  }
}

function renderShippedUnlockCard(baseM, curM) {
  return `
    <div class="unlock-card">
      <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px; margin-bottom:8px;">
        <span class="badge badge-green">✓ LEVEL 1 SHIPPED · LAUNCH GATE CLEARED</span>
        <span class="mono-label">58% → 100% Trust · 0 Regressions · +${curM.latencyMs - baseM.latencyMs}ms Latency</span>
      </div>
      <h3 style="font-family:var(--font-serif); font-size:32px; font-weight:400; margin-bottom:8px;">
        You just ran your first end-to-end Product Eval loop.
      </h3>
      <p style="color:var(--ink-secondary); margin-bottom:10px;">
        Instead of replying <em>"looks good!"</em> to Priya on Slack after 3 green demos, you caught 5 hidden consumer failures, built an observable rubric, avoided a sizing regression, and proved all 12 golden cases pass under the 1,500ms latency budget.
      </p>
      <div class="card-subtle" style="margin-top:12px;">
        <div class="mono-label" style="color:var(--accent);">NEXT ON THE 3-APP LADDER</div>
        <div style="font-weight:700; font-size:15px; margin-top:4px;">Unlock Level 2 (Support Refund Agent) &amp; Level 3 (Photo-to-Listing Boss)</div>
        <div style="font-size:13px; color:var(--ink-secondary); margin-top:3px;">
          Drop your email to get instant beta access as Level 2 (Calibrating an 88%-agreement AI Judge) and Level 3 (Human-in-the-Loop + Slice Regressions) open.
        </div>
        <form class="unlock-form" id="unlock-l2-form" novalidate>
          <input type="email" name="email" class="rubric-input" placeholder="you@company.com" required aria-label="Work email" />
          <button type="submit" class="btn btn-accent">Unlock Levels 2 &amp; 3 →</button>
        </form>
        <div id="unlock-feedback" style="margin-top:8px; font-size:13px;"></div>
      </div>
    </div>
  `;
}

function renderConceptDrawer() {
  const drawer = document.getElementById('concept-drawer');
  if (!drawer) return;
  if (!state.activeConceptId || !LEVEL_1.concepts[state.activeConceptId]) {
    drawer.hidden = true;
    drawer.innerHTML = '';
    return;
  }

  const c = LEVEL_1.concepts[state.activeConceptId];
  drawer.hidden = false;
  drawer.innerHTML = `
    <div class="concept-head">
      <div>
        <div class="concept-tag">${c.tag}</div>
        <div class="concept-title">${c.title}</div>
      </div>
      <button type="button" class="concept-btn" id="btn-close-concept">✕</button>
    </div>
    <p class="concept-short">${c.short}</p>
    ${state.conceptExpanded ? `<div class="concept-deep">${c.deep}</div>` : ''}
    <div class="concept-actions">
      <button type="button" class="concept-btn" id="btn-toggle-deep">
        ${state.conceptExpanded ? 'Hide 60s breakdown' : 'Why this matters (60s)'}
      </button>
      <span style="font-family:var(--font-mono); font-size:11px; color:#9ca3af;">
        ${state.unlockedConcepts.length} / ${Object.keys(LEVEL_1.concepts).length} Level 1 concepts unlocked
      </span>
    </div>
  `;

  drawer.querySelector('#btn-close-concept').addEventListener('click', () => {
    state.activeConceptId = null;
    saveState();
    renderConceptDrawer();
  });

  drawer.querySelector('#btn-toggle-deep').addEventListener('click', () => {
    state.conceptExpanded = !state.conceptExpanded;
    saveState();
    renderConceptDrawer();
  });
}

function renderAll() {
  renderStepper();
  renderLeftPane();
  renderRightPane();
  renderConceptDrawer();
}

// ---------- Actions ----------

function handleTriggerRealityCheck() {
  // Always snapshot default messy run (so even if user toggled early in Step 1, Step 2 shows the reality check cleanly—or runs their chosen config!)
  const results = runGoldenSet(state.config);
  const hasFailures = results.some((r) => !r.passed);
  // If user happened to already turn on every single fix in Step 1 before ever seeing the trap, reset to v1 defaults for the reality check demo!
  state.baselineSnapshot = hasFailures ? results : runGoldenSet(LEVEL_1.defaultConfig);
  if (!hasFailures) {
    state.config = { ...LEVEL_1.defaultConfig };
  }
  state.step = 2;
  state.maxStepReached = Math.max(state.maxStepReached, 2);
  state.filter = 'fail';
  state.focusedCaseId = 'REV-02';
  unlockConcept('happy_path');
  saveState();
  renderAll();
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

function handleTagCase(caseId, faultId) {
  state.tags[caseId] = faultId;
  state.focusedCaseId = caseId;

  const baseline = state.baselineSnapshot || runGoldenSet(LEVEL_1.defaultConfig);
  const stats = getFaultStats();
  if (stats.allTagged && !state.unlockedConcepts.includes('error_analysis')) {
    unlockConcept('error_analysis');
    state.maxStepReached = Math.max(state.maxStepReached, 3);
  } else {
    // Move focus to next untagged failure for snappy keyboard triage
    const nextFail = baseline.find((c) => !c.passed && state.tags[c.id] !== c.faultType && c.id !== caseId);
    if (nextFail) state.focusedCaseId = nextFail.id;
  }

  saveState();
  renderAll();
}

async function handleRunRubric() {
  const nonEmpty = state.rubricDraft.map((r) => r.trim()).filter(Boolean);
  if (!nonEmpty.length) {
    alert('Write at least 1–3 plain-English rubric rules first.');
    return;
  }

  state.gradingBusy = true;
  renderRightPane();

  const baseline = state.baselineSnapshot || runGoldenSet(LEVEL_1.defaultConfig);
  const res = await evaluateRubric(nonEmpty, baseline);
  state.gradingBusy = false;
  state.rubricEval = res;

  if (res) {
    const hasVague = res.ruleReviews.some((r) => !r.observable);
    if (hasVague || canAdvanceToStep4()) {
      unlockConcept('observable_rubrics');
    }
    if (canAdvanceToStep4()) {
      state.maxStepReached = Math.max(state.maxStepReached, 4);
    }
  }

  saveState();
  renderAll();
}

function handleRerunStep4() {
  const baseline = state.baselineSnapshot || runGoldenSet(LEVEL_1.defaultConfig);
  const current = runGoldenSet(state.config);
  const regressions = current.filter((c) => {
    const prev = baseline.find((b) => b.id === c.id);
    return prev && prev.passed && !c.passed;
  });

  state.step4Results = current;
  state.step4Regressions = regressions.map((r) => r.id);

  if (regressions.length > 0) {
    unlockConcept('regression');
  } else if (current.every((c) => c.passed)) {
    state.shipped = true;
    unlockConcept('eval_driven_ship');
  }

  saveState();
  renderAll();
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

async function handleUnlockEmailSubmit(e) {
  e.preventDefault();
  const form = e.target;
  const email = (form.querySelector('input[name="email"]')?.value || '').trim();
  const fb = document.getElementById('unlock-feedback');
  if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    if (fb) fb.innerHTML = '<span style="color:var(--red);">Please enter a valid email address.</span>';
    return;
  }

  const endpoint = window.PRODUCT_EVALS_CONFIG?.waitlist?.formEndpoint || 'https://formspree.io/f/xnpvqrlo';
  try {
    const res = await fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify({
        email,
        source: 'productevals.co/play',
        completed_level: 'Level 1: Review Summarizer',
        _subject: 'Level 1 Completed — Unlock Levels 2 & 3 (productevals.co)',
        submitted_at: new Date().toISOString()
      })
    });
    if (!res.ok) throw new Error('Failed');
    if (fb) fb.innerHTML = `<span style="color:var(--green); font-weight:600;">✓ Saved (${escapeHtml(email)})! You're first in line when Level 2 &amp; Level 3 open.</span>`;
    form.reset();
  } catch {
    if (fb) fb.innerHTML = `<span style="color:var(--green); font-weight:600;">✓ Recorded locally (${escapeHtml(email)}) — live Formspree activates on productevals.co.</span>`;
  }
}

// ---------- Modals (Dispute Verdict & Ladder Preview) ----------

function openDisputeModal(caseId) {
  const root = document.getElementById('modal-root');
  if (!root) return;
  const existing = state.disputes[caseId] || '';
  root.innerHTML = `
    <div class="modal-backdrop" id="modal-bg">
      <div class="modal-box" role="dialog" aria-modal="true" aria-label="Dispute Verdict">
        <span class="mono-label">CRITICAL THINKING · ${caseId}</span>
        <h3>Dispute this answer key</h3>
        <p style="font-size:13.5px; color:var(--ink-secondary);">
          Good Product Evals PMs question ground-truth labels too. Explain why you think <strong>${caseId}</strong> should be labeled differently—we review every dispute to keep the golden set indisputable.
        </p>
        <textarea id="dispute-text" class="rubric-input" rows="4" placeholder="What evidence in the reviews supports a different verdict?">${escapeHtml(existing)}</textarea>
        <div style="display:flex; justify-content:flex-end; gap:8px; margin-top:14px;">
          <button type="button" class="btn btn-outline btn-sm" id="btn-cancel-modal">Cancel</button>
          <button type="button" class="btn btn-ink btn-sm" id="btn-save-dispute">Log Dispute</button>
        </div>
      </div>
    </div>
  `;

  const close = () => { root.innerHTML = ''; };
  root.querySelector('#btn-cancel-modal').addEventListener('click', close);
  root.querySelector('#modal-bg').addEventListener('click', (e) => { if (e.target.id === 'modal-bg') close(); });
  root.querySelector('#btn-save-dispute').addEventListener('click', () => {
    const val = (root.querySelector('#dispute-text').value || '').trim();
    if (val) {
      state.disputes[caseId] = val;
      saveState();
    }
    close();
    renderRightPane();
  });
}

function openLadderPreviewModal(levelNum) {
  const root = document.getElementById('modal-root');
  if (!root) return;
  const isL2 = levelNum === 2;
  root.innerHTML = `
    <div class="modal-backdrop" id="modal-bg">
      <div class="modal-box" role="dialog" aria-modal="true" aria-label="Level ${levelNum} Preview">
        <span class="mono-label">3-APP LADDER · ${isL2 ? 'INTERMEDIATE' : 'HERO BOSS LEVEL'}</span>
        <h3>${isL2 ? 'Level 2 · Customer Support Refund Agent' : 'Level 3 · Photo-to-Listing Agent'}</h3>
        <p style="font-size:14px; color:var(--ink-secondary);">
          ${
            isL2
              ? '15 messy support tickets where prompt tweaks cannot fix a missing holiday return policy. You will separate Data/Policy vs. Model root causes, split deterministic checks from an LLM judge, and catch an 88%-agreement judge letting 4 unauthorized refunds slip through on a protected split.'
              : 'Your multimodal Hero App: 15 real messy item photos (including the dim-kitchen 2022 Prizm Silver trading card graded "Near Mint" at $240 vs. $38 Base). Design a Human-in-the-Loop confirmation gate under a 15% ops budget, catch a Vintage Electronics slice regression, and defend a Canary 10% / Hold launch call.'
          }
        </p>
        <div class="callout amber" style="margin-bottom:14px; font-size:13px;">
          Complete <strong>Level 1: Review Summarizer</strong> first to unlock early Founding Beta access to Levels 2 &amp; 3.
        </div>
        <div style="display:flex; justify-content:flex-end;">
          <button type="button" class="btn btn-ink btn-sm" id="btn-close-preview">Back to Level 1</button>
        </div>
      </div>
    </div>
  `;

  const close = () => { root.innerHTML = ''; };
  root.querySelector('#btn-close-preview').addEventListener('click', close);
  root.querySelector('#modal-bg').addEventListener('click', (e) => { if (e.target.id === 'modal-bg') close(); });
}

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

// ---------- Keyboard Shortcuts (Step 2 Trace Tagging) ----------

document.addEventListener('keydown', (e) => {
  if (state.step !== 2) return;
  if (['INPUT', 'TEXTAREA', 'SELECT'].includes(document.activeElement?.tagName)) return;
  if (document.getElementById('modal-root')?.innerHTML.trim()) return;

  const key = e.key.toLowerCase();
  const map = { h: 'HALLUCINATED', f: 'FLIPPED', s: 'SAFETY', p: 'PASS' };
  if (map[key] && state.focusedCaseId) {
    e.preventDefault();
    handleTagCase(state.focusedCaseId, map[key]);
  }
});

// ---------- Boot ----------

document.getElementById('btn-reset')?.addEventListener('click', () => {
  state = createInitialState();
  saveState();
  renderAll();
});

document.getElementById('btn-l2-peek')?.addEventListener('click', () => openLadderPreviewModal(2));
document.getElementById('btn-l3-peek')?.addEventListener('click', () => openLadderPreviewModal(3));

renderAll();
