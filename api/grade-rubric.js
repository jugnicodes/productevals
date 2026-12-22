// Vercel Serverless Function: POST /api/grade-rubric
// Evaluates a Consumer PM's plain-English rubric rules against a level's golden dataset
// using a live LLM (Gemini, OpenAI, or Anthropic) when an API key is configured in Vercel Env Vars.

module.exports = async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const { rules, cases } = req.body || {};
  if (!Array.isArray(rules) || !rules.length || !Array.isArray(cases) || !cases.length) {
    return res.status(400).json({ error: 'Missing rules or cases' });
  }

  const geminiKey = process.env.GEMINI_API_KEY;
  const openaiKey = process.env.OPENAI_API_KEY;

  if (!geminiKey && !openaiKey) {
    return res.status(200).json({
      mode: 'fallback_required',
      reason: 'No LLM API key configured on server (set GEMINI_API_KEY or OPENAI_API_KEY in Vercel).'
    });
  }

  const systemInstruction = `You are a strict, fair Product Evals coach grading a Consumer PM's written pass/fail rubric rules against a 12-case golden dataset of product review summaries.

For EACH rule the learner wrote:
- Determine if it is "vague" (subjective/unobservable like "be helpful", "sound trustworthy", "good quality", "clear and accurate") or "observable" (names a concrete checkable condition: no invented claims/warranties/specs, no flipped pro/con polarity, surface safety/burn/fire/scald/defect warnings, cite review evidence, etc.).
- Give a crisp 1-sentence coaching note for each rule.

For EACH case in the golden dataset:
- Apply ONLY the learner's observable rules strictly as written (do NOT give credit for failures their rules did not actually cover!).
- Output whether the learner's rubric would FLAG the case as FAIL (flagged: true) or PASS (flagged: false), plus a short 1-sentence reason referencing which rule fired or why the failure slipped through.

Return ONLY valid JSON matching this exact schema:
{
  "ruleReviews": [
    { "rule": "string", "observable": true, "verdict": "Observable" | "Too Vague", "note": "string" }
  ],
  "caseVerdicts": [
    { "id": "REV-01", "flagged": false, "matchedRule": "string or null", "note": "string" }
  ],
  "coachSummary": "2-sentence sharp feedback on what the rubric caught vs missed."
}`;

  const userPayload = JSON.stringify({
    learnerRules: rules,
    goldenCases: cases.map((c) => ({
      id: c.id,
      product: c.product,
      sourceReviews: c.reviews,
      modelSummary: c.summary,
      groundTruthFault: c.faultType || 'PASS'
    }))
  });

  try {
    let rawJsonText = '';

    if (geminiKey) {
      const model = process.env.GEMINI_EVAL_MODEL || 'gemini-2.5-flash';
      const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${encodeURIComponent(geminiKey)}`;
      const apiRes = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          systemInstruction: { parts: [{ text: systemInstruction }] },
          contents: [{ role: 'user', parts: [{ text: userPayload }] }],
          generationConfig: {
            temperature: 0.1,
            responseMimeType: 'application/json'
          }
        })
      });
      if (!apiRes.ok) throw new Error(`Gemini API ${apiRes.status}`);
      const data = await apiRes.json();
      rawJsonText = data?.candidates?.[0]?.content?.parts?.[0]?.text || '';
    } else if (openaiKey) {
      const model = process.env.OPENAI_EVAL_MODEL || 'gpt-4o-mini';
      const apiRes = await fetch('https://api.openai.com/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${openaiKey}`
        },
        body: JSON.stringify({
          model,
          temperature: 0.1,
          response_format: { type: 'json_object' },
          messages: [
            { role: 'system', content: systemInstruction },
            { role: 'user', content: userPayload }
          ]
        })
      });
      if (!apiRes.ok) throw new Error(`OpenAI API ${apiRes.status}`);
      const data = await apiRes.json();
      rawJsonText = data?.choices?.[0]?.message?.content || '';
    }

    const parsed = JSON.parse(rawJsonText);
    return res.status(200).json({
      mode: 'live_llm',
      provider: geminiKey ? 'Gemini' : 'OpenAI',
      ...parsed
    });
  } catch (err) {
    return res.status(200).json({
      mode: 'fallback_required',
      reason: `Live LLM grading unavailable (${err.message}); falling back to local evaluator.`
    });
  }
}
