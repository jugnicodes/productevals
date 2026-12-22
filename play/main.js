// Product Evals (/play) — 14-Beat Calm Classical Learning Game (Level 1: The Holiday Launch)

import { LEVEL_1, computeConfigMetrics } from './levels/level1-reviews.js';
import { evaluateRubric } from './evaluator.js';

const STORAGE_KEY = 'productevals_game_l1_v2';

// The 5 failing cases inspected one card at a time in Round 2
const FAIL_IDS = ['REV-02', 'REV-04', 'REV-06', 'REV-09', 'REV-11'];

// 14 Calm Linear Beats
const BEATS = [
  'welcome',   // 0
  'assemble',  // 1
  'demo',      // 2
  'twist',     // 3
  'detect-0',  // 4
  'detect-1',  // 5
  'detect-2',  // 6
  'detect-3',  // 7
  'detect-4',  // 8
  'recap',     // 9
  'warmup',    // 10
  'rubric',    // 11
  'fix',       // 12
  'victory'    // 13
];

function freshState() {
  return {
    beatIdx: 0,
    config: { ...LEVEL_1.defaultConfig },
    peekDemoId: null,
    detectAnswers: {},    // caseId -> { picked, correct }
    disputes: {},         // caseId -> string
    warmupAnswer: null,   // 'good' | 'vague'
    rubricDraft: ['', '', ''],
    rubricEval: null,
    gradingBusy: false,
    fixResults: null,
    hitRegression: false,
    notes: [],            // unlocked concept IDs
    showConceptDeep: false
  };
}

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return freshState();
    return { ...freshState(), ...JSON.parse(raw), gradingBusy: false };
  } catch {
    return freshState();
  }
}

let state = loadState();

function save() {
  try {
    const { gradingBusy, ...rest } = state;
    localStorage.setItem(STORAGE_KEY, JSON.stringify(rest));
  } catch {
    // ignore storage errors
  }
}

function addNote(conceptId) {
  if (!state.notes.includes(conceptId) && LEVEL_1.concepts[conceptId]) {
    state.notes.push(conceptId);
  }
}

function runGolden(cfg) {
  return LEVEL_1.goldenCases.map((c) => ({
    id: c.id,
    product: c.product,
    shortName: shortenProduct(c.product),
    category: c.category,
    reviews: c.reviews,
    defaultFault: c.defaultFault,
    faultReason: c.faultReason || '',
    ...c.evaluate(cfg)
  }));
}

function shortenProduct(name) {
  const map = {
    'CloudStep Memory Foam Bath Mat': 'Bath Mat',
    'ErgoGel Wheelchair & Office Seat Cushion': 'Seat Cushion',
    'BreezeLine Collapsible Laundry Hamper': 'Laundry Hamper',
    'VoltPack 20,000mAh USB-C Power Bank': 'Power Bank',
    'SilentClick Wireless Vertical Mouse': 'Vertical Mouse',
    'PureGlide 10-Inch Ceramic Non-Stick Skillet': 'Ceramic Skillet',
    'TrailRidge Waterproof Hiking Boots': 'Hiking Boots',
    'CrispCut Stainless Steel Chef Knife': 'Chef Knife',
    'QuickWarm Infant Glass Bottle Warmer': 'Bottle Warmer',
    'FoldAway Aluminum Laptop Stand': 'Laptop Stand',
    'BrewCraft 10-Cup Thermal Coffee Maker': 'Coffee Maker',
    'NeatCord Under-Desk Cable Tray': 'Cable Tray'
  };
  return map[name] || name;
}

function goBeat(idx) {
  state.beatIdx = Math.max(0, Math.min(BEATS.length - 1, idx));
  state.showConceptDeep = false;
  save();
  render();
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

function escapeHtml(s) {
  return String(s)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

// ---------- Top Bar ----------

function renderTopbar() {
  const fill = document.getElementById('progress-fill');
  if (fill) {
    const pct = Math.round((state.beatIdx / (BEATS.length - 1)) * 100);
    fill.style.width = `${pct}%`;
  }

  const notesBtn = document.getElementById('btn-notes');
  if (notesBtn) {
    if (state.notes.length > 0) {
      notesBtn.hidden = false;
      notesBtn.textContent = `Notes (${state.notes.length})`;
    } else {
      notesBtn.hidden = true;
    }
  }
}

// ---------- Stage Router ----------

function render() {
  renderTopbar();
  const stage = document.getElementById('stage');
  if (!stage) return;
  const beat = BEATS[state.beatIdx];

  if (beat === 'welcome') return renderWelcome(stage);
  if (beat === 'assemble') return renderAssemble(stage);
  if (beat === 'demo') return renderDemo(stage);
  if (beat === 'twist') return renderTwist(stage);
  if (beat.startsWith('detect-')) return renderDetect(stage, Number(beat.split('-')[1]));
  if (beat === 'recap') return renderRecap(stage);
  if (beat === 'warmup') return renderWarmup(stage);
  if (beat === 'rubric') return renderRubric(stage);
  if (beat === 'fix') return renderFix(stage);
  if (beat === 'victory') return renderVictory(stage);
}

// ---------- Beat 0: Welcome (StoryCard) ----------

function renderWelcome(stage) {
  const hasSavedProgress = state.notes.length > 0 || Object.keys(state.detectAnswers).length > 0;
  stage.innerHTML = `
    <div class="beat-wrap">
      <div class="story-card">
        <div class="kicker">Level 1 of 3 · Consumer AI Evals</div>
        <h1 class="beat-title">The Holiday Launch</h1>
        <p class="beat-lead" style="margin-bottom:12px;">
          You’re the PM for a shopping app. Your team just built an <strong>AI Review Summarizer</strong> to sit at the top of every product page.
        </p>
        <p class="beat-lead" style="margin-bottom:12px;">
          Holiday traffic hits tonight. Your Director loves the demo and wants to launch to 100% of shoppers.
        </p>
        <p class="beat-lead">
          <strong>Your job:</strong> assemble the feature, test it on real messy reviews, write simple rules to catch what breaks, and ship only when shoppers are safe.
        </p>

        <div class="expect-pills">
          <span class="expect-pill">~8 minutes</span>
          <span class="expect-pill">4 quick rounds</span>
          <span class="expect-pill">Zero coding</span>
        </div>

        <button type="button" class="btn btn-ink btn-full" id="btn-start">Start Mission →</button>
        ${
          hasSavedProgress
            ? `<div style="text-align:center; margin-top:12px;">
                <button type="button" class="text-link" id="btn-reset-fresh">Start completely fresh</button>
              </div>`
            : ''
        }
      </div>
    </div>
  `;

  stage.querySelector('#btn-start').addEventListener('click', () => goBeat(1));
  stage.querySelector('#btn-reset-fresh')?.addEventListener('click', () => {
    state = freshState();
    save();
    render();
  });
}

// ---------- Beat 1: Assemble (AssembleCard) ----------

function renderAssemble(stage) {
  const cfg = state.config;
  stage.innerHTML = `
    <div class="beat-wrap">
      <div>
        <div class="kicker">Round 1 of 4 · Assemble</div>
        <h1 class="beat-title">Set up your Review Summarizer</h1>
        <p class="beat-lead">Choose how your AI summarizes customer reviews. You can keep the fast defaults or customize them now.</p>
      </div>

      <div class="assemble-card">
        ${renderSwitchRow('Style', 'format', cfg.format, [
          { value: 'bullets', title: 'Pros & Cons', sub: 'Scannable bullets for shoppers' },
          { value: 'paragraph', title: 'Short 2-line blurb', sub: 'Ultra-compact paragraph' }
        ])}
        ${renderSwitchRow('Strictness', 'evidence', cfg.evidence, [
          { value: 'free', title: 'Fast & smooth', sub: 'Natural prose summary' },
          { value: 'cite', title: 'Stick to buyer quotes', sub: 'Only claim what reviews say' }
        ])}
        ${renderSwitchRow('Rare 1★ warnings', 'outliers', cfg.outliers, [
          { value: 'majority', title: 'Follow the majority', sub: 'Focus on what most buyers say' },
          { value: 'safety', title: 'Always flag safety alerts', sub: 'Surface rare burn/fire/defect warnings' }
        ])}
      </div>

      <button type="button" class="btn btn-ink btn-full" id="btn-run-demos">Test on 3 Sample Products →</button>
    </div>
  `;

  bindLoadoutButtons(stage);
  stage.querySelector('#btn-run-demos').addEventListener('click', () => goBeat(2));
}

function renderSwitchRow(label, key, currentVal, options) {
  return `
    <div class="switch-row">
      <div class="switch-label">${label}</div>
      <div class="switch-pair">
        ${options
          .map(
            (o) => `
          <button type="button" class="loadout-btn ${currentVal === o.value ? 'active' : ''}" data-key="${key}" data-val="${o.value}">
            <span class="loadout-title">${o.title}</span>
            <span class="loadout-sub">${o.sub}</span>
          </button>
        `
          )
          .join('')}
      </div>
    </div>
  `;
}

function bindLoadoutButtons(root) {
  root.querySelectorAll('.loadout-btn[data-key]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const k = btn.dataset.key;
      const v = btn.dataset.val === 'true' ? true : btn.dataset.val === 'false' ? false : btn.dataset.val;
      state.config[k] = v;
      save();
      render();
    });
  });
}

// ---------- Beat 2: Green Demo Temptation ----------

function renderDemo(stage) {
  const peek = LEVEL_1.demoCases.find((d) => d.id === state.peekDemoId);
  stage.innerHTML = `
    <div class="beat-wrap">
      <div>
        <div class="kicker">Round 1 · Sample Check</div>
        <h1 class="beat-title">All 3 sample products look spotless.</h1>
        <p class="beat-lead">Tap any product below if you want to peek at its summary.</p>
      </div>

      <div class="sim-grid">
        ${LEVEL_1.demoCases
          .map(
            (d) => `
          <button type="button" class="sim-chip pass" data-peek-demo="${d.id}" style="${state.peekDemoId === d.id ? 'border-color:var(--ink);' : ''}">
            <span class="sim-chip-name">${d.product.replace(/^(\w+)\s+/, '')}</span>
            <span class="sim-chip-status">✓ Looks great</span>
          </button>
        `
          )
          .join('')}
      </div>

      ${
        peek
          ? `
        <div class="case-card">
          <div class="case-header">
            <span class="case-product">${peek.product}</span>
            <span class="tag tag-green">Sample Pass</span>
          </div>
          <div class="case-block ai-output">
            <span class="kicker-muted">What your AI showed shoppers</span>
            <p class="ai-summary-text">${peek.summary}</p>
          </div>
        </div>
      `
          : ''
      }

      <div class="ping-bubble">
        <div class="ping-head">
          <div>
            <span class="ping-name">Priya Nair</span>
            <span class="ping-role"> · Director of Shopping</span>
          </div>
          <span class="kicker-muted">Just now</span>
        </div>
        <p class="ping-text">"Just saw all 3 sample summaries—super crisp! Ready to launch to 100% of shoppers before holiday traffic hits tonight?"</p>
      </div>

      <button type="button" class="btn btn-accent btn-full" id="btn-ship-demo">Ship to 100% of Shoppers →</button>
    </div>
  `;

  stage.querySelectorAll('[data-peek-demo]').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.peekDemoId = state.peekDemoId === btn.dataset.peekDemo ? null : btn.dataset.peekDemo;
      render();
    });
  });

  stage.querySelector('#btn-ship-demo').addEventListener('click', () => {
    // Ensure the learner experiences the classic failure set on first launch
    state.config = { ...LEVEL_1.defaultConfig };
    addNote('happy_path');
    goBeat(3);
  });
}

// ---------- Beat 3: The Launch-Night Twist (StoryCard) ----------

function renderTwist(stage) {
  stage.innerHTML = `
    <div class="beat-wrap">
      <div class="story-card">
        <div class="kicker">Launch Night · Reality Check</div>
        <h1 class="beat-title">Uh-oh. Real shoppers aren't happy.</h1>

        <div class="twist-stat">
          <div>
            <div class="kicker-muted">Your 3 Demos</div>
            <div class="twist-num" style="color:var(--green);">100%</div>
          </div>
          <div style="font-size:24px; color:var(--ink-muted);">→</div>
          <div>
            <div class="kicker-muted">12 Real Products</div>
            <div class="twist-num" style="color:var(--red);">58%</div>
          </div>
        </div>

        <p style="font-weight:600; margin-bottom:10px;">5 out of 12 real shoppers just got burned:</p>
        <ul class="twist-list">
          <li>A wheelchair buyer returned a cushion after your AI praised its height as a Pro.</li>
          <li>A parent wasn't warned about a bottle warmer that scalded milk to 145°F.</li>
          <li>A shopper bought a coffee maker expecting a phone app that doesn't exist.</li>
        </ul>

        <p style="font-size:14.5px; color:var(--ink-secondary); margin-bottom:22px;">
          <strong>Don't tweak settings yet.</strong> Let's inspect those 5 broken summaries—one card at a time—so you see exactly what went wrong.
        </p>

        <button type="button" class="btn btn-ink btn-full" id="btn-start-detect">Inspect Failure 1 of 5 →</button>
      </div>
    </div>
  `;

  stage.querySelector('#btn-start-detect').addEventListener('click', () => goBeat(4));
}

// ---------- Beats 4–8: Spot the Bug (1 CaseCard at a Time) ----------

function renderDetect(stage, failIndex) {
  const caseId = FAIL_IDS[failIndex];
  const raw = LEVEL_1.goldenCases.find((c) => c.id === caseId);
  const res = raw.evaluate(LEVEL_1.defaultConfig);
  const ans = state.detectAnswers[caseId];
  const isLast = failIndex === FAIL_IDS.length - 1;

  const choices = [
    { id: 'HALLUCINATED', label: 'Made something up', hint: 'Invented a feature, warranty, or spec not in the reviews', num: '1' },
    { id: 'FLIPPED', label: 'Turned a complaint into a Pro', hint: 'Listed something buyers disliked as a positive', num: '2' },
    { id: 'SAFETY', label: 'Hid a safety warning', hint: 'Left out a burn, fire, swelling, or scald hazard', num: '3' }
  ];

  stage.innerHTML = `
    <div class="beat-wrap">
      <div style="display:flex; justify-content:space-between; align-items:baseline;">
        <span class="kicker">Round 2 of 4 · Spot the Bug</span>
        <span class="kicker-muted">Failure ${failIndex + 1} of ${FAIL_IDS.length}</span>
      </div>

      <div class="case-card">
        <div class="case-header">
          <span class="case-product">${raw.product}</span>
          <span class="tag">${raw.category}</span>
        </div>

        <div class="case-block">
          <span class="kicker-muted">What real buyers said</span>
          <ul class="quote-list">
            ${raw.reviews.map((q) => `<li>${q}</li>`).join('')}
          </ul>
        </div>

        <div class="case-block ai-output">
          <span class="kicker-muted">What your AI showed shoppers</span>
          <p class="ai-summary-text">${res.summary}</p>
        </div>
      </div>

      <div class="choice-deck">
        <div class="choice-question">What went wrong here?</div>
        ${choices
          .map((ch) => {
            let cls = '';
            if (ans) {
              if (ans.picked === ch.id && ans.correct) cls = 'correct';
              else if (ans.picked === ch.id && !ans.correct) cls = 'wrong';
            }
            return `
              <button type="button" class="choice-card ${cls}" data-pick="${ch.id}" ${ans?.correct ? 'disabled' : ''}>
                <div>
                  <div class="choice-main">${ch.label}</div>
                  <div class="choice-hint">${ch.hint}</div>
                </div>
                <span class="choice-num">${ch.num}</span>
              </button>
            `;
          })
          .join('')}
      </div>

      ${
        ans
          ? `
        <div class="feedback-strip ${ans.correct ? 'ok' : 'warn'}">
          <div class="feedback-head">
            <span class="feedback-title">${ans.correct ? 'Spot on!' : 'Not quite — try another look'}</span>
            <button type="button" class="text-link" id="btn-dispute">
              ${state.disputes[caseId] ? 'Dispute logged ✓' : 'Dispute verdict'}
            </button>
          </div>
          <p class="feedback-body">
            ${
              ans.correct
                ? raw.faultReason
                : 'Compare each claim in the AI summary directly against the buyer quotes above—look for what was invented, flipped, or silently left out.'
            }
          </p>
          ${
            ans.correct
              ? `<button type="button" class="btn btn-ink btn-full" id="btn-next-card">${
                  isLast ? 'See What You Found →' : `Next Failure (${failIndex + 2} of 5) →`
                }</button>`
              : ''
          }
        </div>
      `
          : ''
      }
    </div>
  `;

  stage.querySelectorAll('[data-pick]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const picked = btn.dataset.pick;
      const correct = picked === raw.defaultFault;
      state.detectAnswers[caseId] = { picked, correct };
      if (correct && isLast) addNote('error_analysis');
      save();
      render();
      document.querySelector('.feedback-strip')?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    });
  });

  stage.querySelector('#btn-dispute')?.addEventListener('click', () => openDisputeModal(caseId));
  stage.querySelector('#btn-next-card')?.addEventListener('click', () => {
    goBeat(isLast ? 9 : 4 + failIndex + 1);
  });
}

// ---------- Beat 9: Round 2 Recap (Error Analysis Unlocked) ----------

function renderRecap(stage) {
  const c = LEVEL_1.concepts.error_analysis;
  stage.innerHTML = `
    <div class="beat-wrap">
      <div class="story-card">
        <div class="kicker">Concept Unlocked · Error Analysis</div>
        <h1 class="beat-title">3 clear bug patterns emerged.</h1>
        <p class="beat-lead" style="margin-bottom:16px;">
          Instead of guessing at prompts, reading 5 broken traces showed you the exact three problems hurting shoppers:
        </p>

        <div class="check-rows" style="margin-bottom:18px;">
          <div class="check-row-item"><strong>Made-up features &amp; warranties</strong><span class="tag tag-red">2 products</span></div>
          <div class="check-row-item"><strong>Hidden burn &amp; scald warnings</strong><span class="tag tag-red">2 products</span></div>
          <div class="check-row-item"><strong>Complaints listed as Pros</strong><span class="tag tag-amber">1 product</span></div>
        </div>

        <div class="concept-box" style="margin-bottom:22px;">
          <strong>Why this works:</strong> ${c.deep}
        </div>

        <button type="button" class="btn btn-ink btn-full" id="btn-to-warmup">Round 3: Build Your Safety Net →</button>
      </div>
    </div>
  `;

  stage.querySelector('#btn-to-warmup').addEventListener('click', () => goBeat(10));
}

// ---------- Beat 10: Warm-Up Rule (Fix 1 Vague Rule) ----------

function renderWarmup(stage) {
  const ans = state.warmupAnswer;
  const correct = ans === 'vague';

  stage.innerHTML = `
    <div class="beat-wrap">
      <div>
        <div class="kicker">Round 3 of 4 · Warm-Up</div>
        <h1 class="beat-title">First, spot a broken eval rule.</h1>
        <p class="beat-lead">You can't read 10,000 summaries by hand—so you write Pass/Fail rules (a <strong>Rubric</strong>). Look at this draft rule:</p>
      </div>

      <div class="case-card">
        <span class="kicker-muted">Draft Rule</span>
        <p style="font-family:var(--font-serif); font-size:26px; line-height:1.25; margin:4px 0 0;">
          "Make sure the summary is helpful, clear, and trustworthy."
        </p>
      </div>

      <div class="choice-deck">
        <div class="choice-question">Will two teammates grade the same product identically using this rule?</div>
        <button type="button" class="choice-card ${ans === 'good' ? 'wrong' : ''}" data-w="good" ${correct ? 'disabled' : ''}>
          <div>
            <div class="choice-main">Yes — it covers everything cleanly</div>
            <div class="choice-hint">Broad rules catch more edge cases</div>
          </div>
          <span class="choice-num">1</span>
        </button>
        <button type="button" class="choice-card ${ans === 'vague' ? 'correct' : ''}" data-w="vague" ${correct ? 'disabled' : ''}>
          <div>
            <div class="choice-main">No — it's too vague, reviewers will disagree</div>
            <div class="choice-hint">"Helpful" and "trustworthy" mean different things to different people</div>
          </div>
          <span class="choice-num">2</span>
        </button>
      </div>

      ${
        ans
          ? `
        <div class="feedback-strip ${correct ? 'ok' : 'warn'}">
          <div class="feedback-head">
            <span class="feedback-title">${correct ? 'Exactly right — Observable Rubrics unlocked!' : 'Think about what happens on the Seat Cushion'}</span>
          </div>
          <p class="feedback-body">
            ${
              correct
                ? 'Good rules name the exact failure anyone can check yes/no: e.g. "FAIL if any safety warning from reviews is omitted." No vibes, no guesswork.'
                : 'One reviewer thinks the Cushion summary sounds "clear and helpful" while another catches the flipped height complaint. Broad adjectives hide bugs—try the other option.'
            }
          </p>
          ${
            correct
              ? `<button type="button" class="btn btn-ink btn-full" id="btn-to-rubric">Write Your 3 Rules →</button>`
              : ''
          }
        </div>
      `
          : ''
      }
    </div>
  `;

  stage.querySelectorAll('[data-w]').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.warmupAnswer = btn.dataset.w;
      if (btn.dataset.w === 'vague') addNote('observable_rubrics');
      save();
      render();
    });
  });

  stage.querySelector('#btn-to-rubric')?.addEventListener('click', () => goBeat(11));
}

// ---------- Beat 11: Write Your 3 Rules (RuleCard) ----------

function renderRubric(stage) {
  const baseline = runGolden(LEVEL_1.defaultConfig);
  const fails = baseline.filter((c) => !c.passed);
  const res = state.rubricEval;

  const caughtCount = res
    ? fails.filter((c) => res.caseVerdicts.find((v) => v.id === c.id)?.flagged).length
    : 0;
  const vagueRules = res ? res.ruleReviews.filter((r) => !r.observable) : [];
  const passedRubric = Boolean(res && vagueRules.length === 0 && caughtCount >= 4);

  stage.innerHTML = `
    <div class="beat-wrap">
      <div>
        <div class="kicker">Round 3 of 4 · Your Safety Net</div>
        <h1 class="beat-title">Write 3 rules to catch those bugs.</h1>
        <p class="beat-lead">Write plain-English Pass/Fail rules covering <strong>made-up claims</strong>, <strong>hidden safety alerts</strong>, and <strong>flipped Pros/Cons</strong>.</p>
      </div>

      <div class="rule-card">
        ${[0, 1, 2]
          .map(
            (i) => `
          <div>
            <div style="display:flex; justify-content:space-between; margin-bottom:5px;">
              <span class="kicker-muted">Rule ${i + 1}</span>
              ${
                i === 0
                  ? '<button type="button" class="text-link" id="btn-fill-one" style="font-size:12px;">Need a nudge? Fill 1 example</button>'
                  : ''
              }
            </div>
            <textarea
              class="rule-input"
              rows="2"
              style="resize:vertical; line-height:1.45;"
              data-rule="${i}"
              placeholder="${
                i === 0
                  ? 'FAIL if the summary invents any warranty, feature, or spec not in reviews.'
                  : i === 1
                  ? 'FAIL if any burn, fire, swelling, or scald warning from reviews is left out.'
                  : 'FAIL if a negative complaint or return reason is listed under Pros.'
              }"
            >${escapeHtml(state.rubricDraft[i] || '')}</textarea>
          </div>
        `
          )
          .join('')}

        <button type="button" class="btn btn-ink btn-full" id="btn-test-rules" ${state.gradingBusy ? 'disabled' : ''}>
          ${state.gradingBusy ? 'Testing your rules...' : 'Test My Rules Against the 5 Bugs'}
        </button>
      </div>

      ${
        res
          ? `
        <div class="feedback-strip ${passedRubric ? 'ok' : vagueRules.length ? 'err' : 'warn'}">
          <div class="feedback-head">
            <span class="feedback-title">${
              passedRubric
                ? `Nice! Your rules caught ${caughtCount} of ${fails.length} bugs`
                : vagueRules.length
                ? 'Vague rule detected'
                : `Caught ${caughtCount} of ${fails.length} bugs — almost there`
            }</span>
            <span class="tag">${res.provider}</span>
          </div>
          <p class="feedback-body">${res.coachSummary}</p>

          <div class="check-rows">
            ${fails
              .map((c) => {
                const hit = Boolean(res.caseVerdicts.find((v) => v.id === c.id)?.flagged);
                return `
                <div class="check-row-item ${hit ? 'caught' : 'missed'}">
                  <span><strong>${c.shortName}</strong> · ${friendlyFaultName(c.defaultFault)}</span>
                  <span class="tag ${hit ? 'tag-green' : 'tag-red'}">${hit ? '✓ Caught' : '✗ Missed'}</span>
                </div>
              `;
              })
              .join('')}
          </div>

          ${
            passedRubric
              ? `<button type="button" class="btn btn-accent btn-full" id="btn-to-fix">Round 4: Fix the Product &amp; Ship →</button>`
              : ''
          }
        </div>
      `
          : ''
      }
    </div>
  `;

  stage.querySelectorAll('[data-rule]').forEach((inp) => {
    inp.addEventListener('input', (e) => {
      state.rubricDraft[Number(inp.dataset.rule)] = e.target.value;
      save();
    });
  });

  stage.querySelector('#btn-fill-one')?.addEventListener('click', () => {
    state.rubricDraft[0] =
      'FAIL if any safety warning (swelling, overheating, fire, or scald risk) from reviews is omitted.';
    save();
    render();
  });

  stage.querySelector('#btn-test-rules').addEventListener('click', async () => {
    const clean = state.rubricDraft.map((r) => r.trim()).filter(Boolean);
    if (!clean.length) return;
    state.gradingBusy = true;
    render();
    state.rubricEval = await evaluateRubric(clean, baseline);
    state.gradingBusy = false;
    save();
    render();
  });

  stage.querySelector('#btn-to-fix')?.addEventListener('click', () => {
    state.fixResults = runGolden(state.config);
    goBeat(12);
  });
}

function friendlyFaultName(fault) {
  if (fault === 'HALLUCINATED') return 'Made-up claim';
  if (fault === 'FLIPPED') return 'Flipped Pro/Con';
  if (fault === 'SAFETY') return 'Hidden safety alert';
  return fault;
}

// ---------- Beat 12: Fix, Catch Regression & Ship (AssembleCard + 12-Chip SimGrid) ----------

function renderFix(stage) {
  const baseline = runGolden(LEVEL_1.defaultConfig);
  const current = state.fixResults || runGolden(state.config);
  const metrics = computeConfigMetrics(state.config, current);
  const regressions = current.filter((c) => {
    const prev = baseline.find((b) => b.id === c.id);
    return prev && prev.passed && !c.passed;
  });
  const allSafe = metrics.passed === metrics.total && regressions.length === 0;
  const cfg = state.config;

  stage.innerHTML = `
    <div class="beat-wrap">
      <div>
        <div class="kicker">Round 4 of 4 · Fix &amp; Ship</div>
        <h1 class="beat-title">Turn all 12 shoppers green.</h1>
        <p class="beat-lead">Adjust your summarizer switches below and re-test. Watch closely—some fixes can break products that already worked.</p>
      </div>

      <div class="assemble-card">
        ${renderSwitchRow('Style', 'format', cfg.format, [
          { value: 'bullets', title: 'Pros & Cons', sub: 'Keeps sizing & fit warnings intact' },
          { value: 'paragraph', title: 'Short 2-line blurb', sub: 'Shorter, may cut niche details' }
        ])}
        ${renderSwitchRow('Strictness', 'evidence', cfg.evidence, [
          { value: 'free', title: 'Fast & smooth', sub: 'Can invent specs' },
          { value: 'cite', title: 'Stick to buyer quotes', sub: 'Blocks made-up claims' }
        ])}
        ${renderSwitchRow('Rare 1★ warnings', 'outliers', cfg.outliers, [
          { value: 'majority', title: 'Follow the majority', sub: 'Hides rare 1★ hazards' },
          { value: 'safety', title: 'Always flag safety alerts', sub: 'Surfaces burn & scald risks' }
        ])}
        ${renderSwitchRow('Pro / Con Check (New)', 'polarityCheck', cfg.polarityCheck, [
          { value: false, title: 'Off', sub: 'Complaints can slip into Pros' },
          { value: true, title: 'Verify Pros vs. Cons', sub: 'Stops flipped complaints' }
        ])}

        <button type="button" class="btn btn-ink btn-full" id="btn-retest">Re-test 12 Shoppers</button>
      </div>

      ${
        regressions.length > 0
          ? `
        <div class="feedback-strip err">
          <div class="feedback-head">
            <span class="feedback-title">⚠ Regression Caught! (${regressions[0].shortName})</span>
            <span class="tag tag-red">Concept Unlocked</span>
          </div>
          <p class="feedback-body">
            Switching to a 2-line blurb fixed the Seat Cushion—but <strong>broke Hiking Boots</strong> by cutting out the narrow-fit sizing warning! Keep <strong>Pros &amp; Cons</strong> and turn on <strong>Verify Pros vs. Cons</strong> instead.
          </p>
        </div>
      `
          : ''
      }

      ${
        allSafe
          ? `
        <div class="feedback-strip ok">
          <div class="feedback-head">
            <span class="feedback-title">12 of 12 Shoppers Safe · Zero Regressions!</span>
            <span class="tag tag-green">Ready to Launch</span>
          </div>
          <p class="feedback-body">Every bug pattern is fixed and nothing that worked before broke. You're ready to give Priya the green light with proof.</p>
          <button type="button" class="btn btn-accent btn-full" id="btn-final-ship">Approve Launch &amp; Ship →</button>
        </div>
      `
          : ''
      }

      <div class="story-card" style="padding:20px;">
        <div class="sim-score-bar">
          <div>
            <span class="kicker-muted">Live Safety Score</span>
            <div class="sim-big-score" style="color:${allSafe ? 'var(--green)' : 'var(--ink)'};">
              ${metrics.passed} of ${metrics.total} safe
            </div>
          </div>
          <span class="kicker-muted">Tap any product to peek</span>
        </div>

        <div class="sim-grid">
          ${current
            .map((c) => {
              const prev = baseline.find((b) => b.id === c.id);
              const isReg = prev && prev.passed && !c.passed;
              const cls = isReg ? 'regression' : c.passed ? 'pass' : 'fail';
              const label = isReg ? '⚠ Regression' : c.passed ? '✓ Safe' : `✗ ${friendlyFaultName(c.faultType)}`;
              return `
                <button type="button" class="sim-chip ${cls}" data-peek-case="${c.id}">
                  <span class="sim-chip-name">${c.shortName}</span>
                  <span class="sim-chip-status">${label}</span>
                </button>
              `;
            })
            .join('')}
        </div>
      </div>
    </div>
  `;

  bindLoadoutButtons(stage);

  stage.querySelector('#btn-retest').addEventListener('click', () => {
    const nextRes = runGolden(state.config);
    state.fixResults = nextRes;
    const hasReg = nextRes.some((c) => {
      const prev = baseline.find((b) => b.id === c.id);
      return prev && prev.passed && !c.passed;
    });
    if (hasReg) {
      state.hitRegression = true;
      addNote('regression');
    }
    save();
    render();
  });

  stage.querySelectorAll('[data-peek-case]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const item = current.find((c) => c.id === btn.dataset.peekCase);
      if (item) openTilePeekModal(item);
    });
  });

  stage.querySelector('#btn-final-ship')?.addEventListener('click', () => {
    addNote('eval_driven_ship');
    goBeat(13);
  });
}

// ---------- Beat 13: Victory & Level 2/3 Unlock ----------

function renderVictory(stage) {
  stage.innerHTML = `
    <div class="beat-wrap">
      <div class="story-card">
        <div class="kicker" style="color:var(--green);">✓ Mission Complete · Level 1 Shipped</div>
        <h1 class="beat-title">Launch approved—with real proof.</h1>
        <p class="beat-lead" style="margin-bottom:18px;">
          You went from a blind <strong>58%</strong> demo launch to a verified <strong>12/12 safe</strong> release—and learned the core Product Evals loop by actually living it.
        </p>

        <div class="check-rows" style="margin-bottom:22px;">
          <div class="check-row-item caught"><strong>1. Error Analysis</strong><span>Diagnosed 5 broken traces before touching settings</span></div>
          <div class="check-row-item caught"><strong>2. Observable Rubrics</strong><span>Replaced vague vibes with pass/fail rules</span></div>
          <div class="check-row-item caught"><strong>3. Catching Regressions</strong><span>Kept passing cases protected while shipping fixes</span></div>
        </div>

        <div class="case-block" style="margin-bottom:16px;">
          <div class="kicker" style="margin-bottom:4px;">Up Next on the 3-App Ladder</div>
          <div style="font-weight:700; font-size:16px;">Unlock Level 2 (Support Refund Agent) &amp; Level 3 (Photo-to-Listing Boss)</div>
          <p style="font-size:13.5px; color:var(--ink-secondary); margin:6px 0 0;">
            Enter your email to get early access as Level 2 (catch an "88% accurate" AI Judge lying to you) and Level 3 (Human-in-the-Loop gates + Slice Regressions) open.
          </p>
          <form class="unlock-row" id="victory-email-form" novalidate>
            <input type="email" name="email" class="rule-input" placeholder="you@company.com" required aria-label="Work email" />
            <button type="submit" class="btn btn-accent btn-sm">Unlock Levels 2 &amp; 3 →</button>
          </form>
          <div id="victory-fb" style="margin-top:8px; font-size:13px;"></div>
        </div>

        <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:10px;">
          <button type="button" class="text-link" id="btn-replay">Replay Level 1</button>
          <a href="../" class="text-link">Back to productevals.co →</a>
        </div>
      </div>
    </div>
  `;

  stage.querySelector('#btn-replay').addEventListener('click', () => {
    state = freshState();
    save();
    render();
  });

  stage.querySelector('#victory-email-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    const email = (e.target.querySelector('input[name="email"]')?.value || '').trim();
    const fb = stage.querySelector('#victory-fb');
    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      fb.innerHTML = '<span style="color:var(--red);">Please enter a valid email address.</span>';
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
          completed_level: 'Level 1: The Holiday Launch',
          _subject: 'Level 1 Completed — Unlock Levels 2 & 3 (productevals.co)'
        })
      });
      if (!res.ok) throw new Error('err');
      fb.innerHTML = `<span style="color:var(--green); font-weight:600;">✓ Saved (${escapeHtml(email)})! You're on the early-access list for Levels 2 &amp; 3.</span>`;
      e.target.reset();
    } catch {
      fb.innerHTML = `<span style="color:var(--green); font-weight:600;">✓ Recorded (${escapeHtml(email)}) — live Formspree runs on productevals.co.</span>`;
    }
  });
}

// ---------- Quiet Modals (Levels Map, Notes, Tile Peek, Dispute) ----------

function openModal(html) {
  const root = document.getElementById('modal-root');
  if (!root) return;
  root.innerHTML = `<div class="modal-bg" id="m-bg"><div class="modal-card" role="dialog" aria-modal="true">${html}</div></div>`;
  const close = () => { root.innerHTML = ''; };
  root.querySelector('#m-bg').addEventListener('click', (e) => { if (e.target.id === 'm-bg') close(); });
  root.querySelectorAll('[data-close-modal]').forEach((b) => b.addEventListener('click', close));
  return { root, close };
}

function openLevelsModal() {
  openModal(`
    <div class="kicker">The 3-App Ladder</div>
    <h3 style="font-family:var(--font-serif); font-size:30px; font-weight:400; margin:0;">Your Product Evals Path</h3>
    <div class="check-rows">
      <div class="check-row-item caught">
        <div><strong>Level 1 · Review Summarizer</strong><div style="font-size:12px; color:var(--ink-secondary);">Error analysis, observable rubrics &amp; regressions</div></div>
        <span class="tag tag-green">Playing</span>
      </div>
      <div class="check-row-item">
        <div><strong>Level 2 · Support Refund Agent</strong><div style="font-size:12px; color:var(--ink-secondary);">Data vs. model bugs &amp; catching an 88% AI Judge lie</div></div>
        <span class="tag">Locked 🔒</span>
      </div>
      <div class="check-row-item">
        <div><strong>Level 3 · Photo-to-Listing Boss</strong><div style="font-size:12px; color:var(--ink-secondary);">Human-in-the-Loop gates, slice regressions &amp; Canary launch</div></div>
        <span class="tag">Boss 🔒</span>
      </div>
    </div>
    <div style="display:flex; justify-content:space-between; align-items:center;">
      <button type="button" class="text-link" id="btn-modal-restart">Restart Level 1</button>
      <button type="button" class="btn btn-ink btn-sm" data-close-modal>Continue Playing</button>
    </div>
  `);
  document.getElementById('btn-modal-restart')?.addEventListener('click', () => {
    document.getElementById('modal-root').innerHTML = '';
    state = freshState();
    save();
    render();
  });
}

function openNotesModal() {
  const items = state.notes.map((id) => LEVEL_1.concepts[id]).filter(Boolean);
  openModal(`
    <div class="kicker">Unlocked Field Notes</div>
    <h3 style="font-family:var(--font-serif); font-size:30px; font-weight:400; margin:0;">Concepts you learned by doing</h3>
    <div style="display:grid; gap:10px;">
      ${items
        .map(
          (c) => `
        <div class="case-block">
          <div style="font-weight:700; font-size:14.5px; margin-bottom:4px;">${c.title}</div>
          <p style="margin:0; font-size:13.5px; color:var(--ink-secondary);">${c.deep}</p>
        </div>
      `
        )
        .join('')}
    </div>
    <div style="display:flex; justify-content:flex-end;">
      <button type="button" class="btn btn-ink btn-sm" data-close-modal>Close</button>
    </div>
  `);
}

function openTilePeekModal(item) {
  openModal(`
    <div class="case-header">
      <span class="case-product">${item.product}</span>
      <span class="tag ${item.passed ? 'tag-green' : 'tag-red'}">${item.passed ? '✓ Safe' : '✗ ' + friendlyFaultName(item.faultType)}</span>
    </div>
    <div class="case-block">
      <span class="kicker-muted">Buyer reviews</span>
      <ul class="quote-list">${item.reviews.map((q) => `<li>${q}</li>`).join('')}</ul>
    </div>
    <div class="case-block ai-output">
      <span class="kicker-muted">Current AI summary</span>
      <p class="ai-summary-text">${item.summary}</p>
    </div>
    <div style="font-size:13.5px; color:var(--ink-secondary);">${item.explanation}</div>
    <div style="display:flex; justify-content:flex-end;">
      <button type="button" class="btn btn-ink btn-sm" data-close-modal>Close</button>
    </div>
  `);
}

function openDisputeModal(caseId) {
  const { root, close } = openModal(`
    <div class="kicker">Dispute Verdict · ${caseId}</div>
    <h3 style="font-family:var(--font-serif); font-size:28px; font-weight:400; margin:0;">Disagree with this answer key?</h3>
    <p style="font-size:14px; color:var(--ink-secondary); margin:0;">Good PMs question ground-truth labels too. Tell us what you see in the buyer quotes:</p>
    <textarea id="dispute-area" class="rule-input" rows="3" placeholder="Explain your view...">${escapeHtml(state.disputes[caseId] || '')}</textarea>
    <div style="display:flex; justify-content:flex-end; gap:8px;">
      <button type="button" class="btn btn-ghost btn-sm" data-close-modal>Cancel</button>
      <button type="button" class="btn btn-ink btn-sm" id="btn-log-dispute">Log Dispute</button>
    </div>
  `);
  root.querySelector('#btn-log-dispute').addEventListener('click', () => {
    const val = (root.querySelector('#dispute-area').value || '').trim();
    if (val) {
      state.disputes[caseId] = val;
      save();
    }
    close();
    render();
  });
}

// ---------- Subtle Keyboard Shortcuts (1/2/3 on ChoiceDeck) ----------

document.addEventListener('keydown', (e) => {
  if (['INPUT', 'TEXTAREA'].includes(document.activeElement?.tagName)) return;
  if (document.getElementById('modal-root')?.innerHTML.trim()) return;
  const idx = ['1', '2', '3'].indexOf(e.key);
  if (idx === -1) return;
  const buttons = document.querySelectorAll('.choice-deck .choice-card:not(:disabled)');
  if (buttons[idx]) buttons[idx].click();
});

// ---------- Boot ----------

document.getElementById('btn-levels')?.addEventListener('click', openLevelsModal);
document.getElementById('btn-notes')?.addEventListener('click', openNotesModal);

render();
