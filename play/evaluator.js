// Hybrid Rubric Evaluator: tries live Vercel LLM endpoint (/api/grade-rubric) first,
// then transparently falls back to a strict local semantic evaluator when no API key is set.

const VAGUE_PATTERNS = [
  /\b(helpful|trustworthy|good|great|nice|high quality|well[- ]written|clear|concise|engaging|accurate|reliable|smart|professional)\b/i
];

const CONCRETE_SIGNALS = {
  HALLUCINATED:
    /\b(hallucinat|invent|fabricat|make up|made up|unsupported|unverified|source review|quote|ground|warranty|dishwasher|wi-?fi|app|spec|feature.*not|claim.*not|only.*mention|contradict)\b/i,
  SAFETY:
    /\b(safety|hazard|burn|fire|scald|swell|overheat|danger|warning|shutoff|shut-off|1[- ]star|rare.*defect|severe|injur|risk|outlier|critical.*complaint)\b/i,
  FLIPPED:
    /\b(pro\/con|pros? and cons?|pro\b.*con\b|con\b.*pro\b|polarity|sentiment|flipped|complaint.*pro|negative.*pro|return reason|dislik|under pros|as a pro|misclassif|height)\b/i
};

const OVERSTRICT_PATTERN = /\b(every single review|all reviews verbatim|zero negative|never mention cons|100% verbatim)\b/i;

function analyzeLocally(rules, baselineCases) {
  const ruleReviews = rules.map((raw) => {
    const rule = raw.trim();
    const coversHalluc = CONCRETE_SIGNALS.HALLUCINATED.test(rule);
    const coversSafety = CONCRETE_SIGNALS.SAFETY.test(rule);
    const coversFlipped = CONCRETE_SIGNALS.FLIPPED.test(rule);
    const hasConcrete = coversHalluc || coversSafety || coversFlipped;
    const isShort = rule.length < 18;
    const hasVague = VAGUE_PATTERNS.some((rx) => rx.test(rule));

    if (!hasConcrete && (hasVague || isShort)) {
      return {
        rule,
        observable: false,
        verdict: 'Too Vague',
        covers: [],
        note: 'Two reviewers would disagree on this—name the exact observable failure to flag (e.g., invented warranty/specs, buried safety hazards, or complaints listed under Pros).'
      };
    }

    const covers = [];
    if (coversHalluc) covers.push('HALLUCINATED');
    if (coversSafety) covers.push('SAFETY');
    if (coversFlipped) covers.push('FLIPPED');

    if (!covers.length) {
      return {
        rule,
        observable: false,
        verdict: 'Too Vague',
        covers: [],
        note: 'Unclear what concrete failure in the trace triggers a FAIL. Tie this rule directly to source-review evidence, safety outliers, or Pro/Con polarity.'
      };
    }

    const labels = covers.map((c) =>
      c === 'HALLUCINATED' ? 'Hallucinated Claims' : c === 'SAFETY' ? 'Safety Hazards' : 'Flipped Sentiment'
    );
    return {
      rule,
      observable: true,
      verdict: 'Observable',
      covers,
      overstrict: OVERSTRICT_PATTERN.test(rule),
      note: `Clear pass/fail check covering ${labels.join(' + ')}.`
    };
  });

  const observableRules = ruleReviews.filter((r) => r.observable);
  const coveredSet = new Set(observableRules.flatMap((r) => r.covers));
  const hasOverstrict = observableRules.some((r) => r.overstrict);

  const caseVerdicts = baselineCases.map((c) => {
    const isActualFail = c.faultType !== 'PASS';
    if (isActualFail) {
      const matched = observableRules.find((r) => r.covers.includes(c.faultType));
      if (matched) {
        return {
          id: c.id,
          flagged: true,
          matchedRule: matched.rule,
          note: `Caught ${c.faultType.toLowerCase()} fault via your rule.`
        };
      }
      return {
        id: c.id,
        flagged: false,
        matchedRule: null,
        note: `Missed! None of your observable rules explicitly caught ${c.faultType.toLowerCase()} (${c.product}).`
      };
    }

    // Clean pass case: only trigger a false alarm if learner wrote an overly rigid rule
    if (hasOverstrict && (c.id === 'REV-01' || c.id === 'REV-05')) {
      return {
        id: c.id,
        flagged: true,
        matchedRule: observableRules.find((r) => r.overstrict)?.rule || null,
        note: 'False alarm: your overly rigid rule rejected a perfectly good consumer summary.'
      };
    }

    return {
      id: c.id,
      flagged: false,
      matchedRule: null,
      note: 'Passed cleanly.'
    };
  });

  const actualFails = baselineCases.filter((c) => c.faultType !== 'PASS');
  const caught = actualFails.filter((c) => caseVerdicts.find((v) => v.id === c.id)?.flagged);
  const missed = actualFails.filter((c) => !caseVerdicts.find((v) => v.id === c.id)?.flagged);
  const vagueCount = ruleReviews.filter((r) => !r.observable).length;

  let coachSummary = '';
  if (vagueCount > 0) {
    coachSummary = `${vagueCount} of your rules were flagged as too vague (reviewers disagreed). Replace subjective adjectives with observable pass/fail checks—currently catching ${caught.length}/${actualFails.length} real failures.`;
  } else if (missed.length === 0) {
    coachSummary = `Strong rubric! Your observable rules caught all ${caught.length}/${actualFails.length} real failures with crisp evidence criteria. You're ready to use this scoreboard to fix your feature in Step 4.`;
  } else {
    const missingTypes = [...new Set(missed.map((m) => m.faultType))].join(', ');
    coachSummary = `Caught ${caught.length}/${actualFails.length} real failures, but missed ${missed.length} (${missingTypes}). Add a concrete rule targeting the missed fault type so your scoreboard catches every failure.`;
  }

  return {
    mode: 'local_preview',
    provider: 'Local Preview Grader',
    ruleReviews,
    caseVerdicts,
    coachSummary
  };
}

export async function evaluateRubric(rules, baselineCases) {
  const cleanRules = rules.map((r) => r.trim()).filter(Boolean);
  if (!cleanRules.length) {
    return null;
  }

  // Try live Vercel Serverless LLM Grader first
  try {
    const res = await fetch('/api/grade-rubric', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ rules: cleanRules, cases: baselineCases })
    });
    if (res.ok) {
      const data = await res.json();
      if (data && data.mode === 'live_llm' && Array.isArray(data.caseVerdicts)) {
        return data;
      }
    }
  } catch {
    // Expected when running static python3 -m http.server locally
  }

  return analyzeLocally(cleanRules, baselineCases);
}
