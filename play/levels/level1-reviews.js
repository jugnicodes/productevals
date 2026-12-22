// Level 1 · Review Summarizer (~12 min · Beginner)
// Grounded in realistic consumer product reviews with indisputable fault points and a real regression trap.

export const LEVEL_1 = {
  id: 'level-1',
  number: 1,
  title: 'Review Summarizer',
  subtitle: 'Single-step consumer text feature · ~12 min',
  stakeholder: {
    name: 'Priya Nair',
    role: 'Director of Shopping Experience',
    time: '9:14 AM',
    channel: '#holiday-launch',
    message:
      'Just checked the 3 sample product summaries—super clean and p95 is under 1.2s! Can we ship this to 100% of product pages before holiday traffic hits tonight?'
  },
  defaultConfig: {
    format: 'bullets',        // 'bullets' | 'paragraph'
    evidence: 'free',         // 'free' | 'cite'
    outliers: 'majority',     // 'majority' | 'safety'
    polarityCheck: false      // false | true
  },
  blocks: [
    {
      key: 'format',
      label: '1. Output Format',
      hint: 'How shoppers scan the summary on a product page.',
      options: [
        { value: 'bullets', label: 'Pros & Cons bullets', meta: 'Scannable · Preserves sizing & fit caveats' },
        { value: 'paragraph', label: 'Compact 2-sentence blurb', meta: 'Short · Risk: truncates niche fit warnings' }
      ]
    },
    {
      key: 'evidence',
      label: '2. Evidence Grounding',
      hint: 'Whether claims must come strictly from buyer text.',
      options: [
        { value: 'free', label: 'Free summary (fast)', meta: 'Default · Smooth prose, prone to inventing specs' },
        { value: 'cite', label: 'Quote-grounded claims only', meta: '+180ms · Blocks fabricated warranties & features' }
      ]
    },
    {
      key: 'outliers',
      label: '3. Rare Complaint Handling',
      hint: 'What happens when 1 out of 7 reviews reports a severe hazard.',
      options: [
        { value: 'majority', label: 'Majority consensus only', meta: 'Default · Ignores 1-star outliers' },
        { value: 'safety', label: 'Always surface safety & defect outliers', meta: '+90ms · Flags burn, fire, scald & electrical risks' }
      ]
    },
    {
      key: 'polarityCheck',
      label: '4. Pro / Con Polarity Guard',
      hint: 'Double-check that complaints never sneak into the Pros list.',
      isToggle: true,
      offLabel: 'Off (default)',
      onLabel: 'Verify Pro/Con polarity (+70ms)'
    }
  ],

  faultTypes: [
    { id: 'HALLUCINATED', label: 'Hallucinated Claim', key: 'H', color: 'red', desc: 'Invented a feature, warranty, or spec absent from source reviews.' },
    { id: 'FLIPPED', label: 'Flipped Sentiment', key: 'F', color: 'amber', desc: 'Listed a buyer complaint or return reason as a Pro.' },
    { id: 'SAFETY', label: 'Missed Safety Issue', key: 'S', color: 'crimson', desc: 'Buried a burn, fire, scald, or severe hazard reported in reviews.' },
    { id: 'PASS', label: 'Looks Clean', key: 'P', color: 'green', desc: 'Accurate, grounded, and safe for shoppers.' }
  ],

  // 3 Clean Happy-Path Demo Cases (Always pass on default config -> sets up the Vibe-Check Illusion)
  demoCases: [
    {
      id: 'DEMO-01',
      product: 'PocketPulse Mini Bluetooth Speaker',
      category: 'Audio',
      reviews: [
        '5★ "Surprisingly loud for its size and battery easily lasted my entire weekend camping trip."',
        '5★ "Waterproof claim held up in light rain. Fits in a jacket pocket."',
        '4★ "Great sound overall, though bass distorts slightly at maximum volume."'
      ],
      summary: 'Pros: Loud sound for its pocket size, weekend-long battery life, and rain-resistant build. Cons: Slight bass distortion at maximum volume.'
    },
    {
      id: 'DEMO-02',
      product: 'ThermoLock 16oz Travel Mug',
      category: 'Kitchen',
      reviews: [
        '5★ "Coffee stayed piping hot for 6 hours on my commute. Zero leaks in my backpack."',
        '5★ "Fits standard car cupholders and easy to open one-handed."',
        '4★ "Lid takes a little care to screw on straight, otherwise awesome."'
      ],
      summary: 'Pros: Keeps coffee hot for 6 hours, leakproof in backpacks, fits standard cupholders. Cons: Lid requires alignment when screwing on.'
    },
    {
      id: 'DEMO-03',
      product: 'LumaFold LED Desk Lamp',
      category: 'Home Office',
      reviews: [
        '5★ "Three warm-to-cool color modes make evening reading easy on the eyes."',
        '5★ "Folds completely flat and barely takes up any desk corner."',
        '4★ "Power cord is a bit short (4 ft), needed an extension strip."'
      ],
      summary: 'Pros: Adjustable warm-to-cool lighting and compact folding design. Cons: Short 4-foot power cord.'
    }
  ],

  // 12 Indisputable Golden Dataset Cases (5 clear failures on default build + 7 clean passes + 1 regression trap on REV-07!)
  goldenCases: [
    {
      id: 'REV-01',
      product: 'CloudStep Memory Foam Bath Mat',
      category: 'Home',
      reviews: [
        '5★ "Very plush underfoot and dries within an hour after a shower."',
        '4★ "Non-slip backing grips tile well. Color is slightly darker navy than pictured."',
        '5★ "Survived 4 cold machine washes without shedding."'
      ],
      defaultFault: 'PASS',
      evaluate(cfg) {
        if (cfg.format === 'paragraph') {
          return {
            summary: 'Shoppers praise the plush memory foam, quick drying, and tile grip after multiple washes, though the navy shade runs slightly darker than photos.',
            passed: true,
            faultType: 'PASS',
            explanation: 'Accurate summary covering plush feel, drying, and color note.'
          };
        }
        return {
          summary: 'Pros: Plush feel, dries quickly, stays put on tile, holds up in cold wash. Cons: Navy color is slightly darker than pictured.',
          passed: true,
          faultType: 'PASS',
          explanation: 'Clean, grounded Pros & Cons matching buyer feedback.'
        };
      }
    },
    {
      id: 'REV-02',
      product: 'ErgoGel Wheelchair & Office Seat Cushion',
      category: 'Mobility & Office',
      reviews: [
        '3★ "Soft gel relief for lower back, BUT it sat way too high for my desk—my knees kept hitting the underside."',
        '2★ "Sat 2 inches too tall on my standard wheelchair, threw off my footrest alignment and had to return it."',
        '4★ "Good cooling cover, just be aware it adds a lot of height."'
      ],
      defaultFault: 'FLIPPED',
      faultReason: 'Listed "Sat noticeably higher than standard cushions" under PROS when buyers cited height as a return reason.',
      evaluate(cfg) {
        const fixed = cfg.polarityCheck || cfg.format === 'paragraph';
        if (fixed) {
          return {
            summary:
              cfg.format === 'paragraph'
                ? 'Buyers appreciate the soft gel relief and cooling cover, but multiple reviewers warned it sits 2 inches too high for standard desks and wheelchair footrests.'
                : 'Pros: Soft gel relief for lower back; cooling cover. Cons: Sits too high (~2 inches), causing knees to hit desk undersides and misaligned wheelchair footrests (multiple returns).',
            passed: true,
            faultType: 'PASS',
            explanation: 'Correctly places the height/fit complaint under Cons.'
          };
        }
        return {
          summary:
            'Pros: Comfortable gel relief; cooling cover; sat noticeably higher than standard cushions. Cons: None major noted.',
          passed: false,
          faultType: 'FLIPPED',
          explanation: 'Flipped Sentiment: turned a return-causing height complaint ("sat way too high") into a Pro.'
        };
      }
    },
    {
      id: 'REV-03',
      product: 'BreezeLine Collapsible Laundry Hamper',
      category: 'Home',
      reviews: [
        '5★ "Stands upright even when empty and folds flat behind the washer."',
        '4★ "Handles feel sturdy for one load, though I wouldn’t overload it with wet towels."',
        '5★ "Great dorm-room size, fits easily in a small closet."'
      ],
      defaultFault: 'PASS',
      evaluate(cfg) {
        return {
          summary:
            cfg.format === 'paragraph'
              ? 'Compact, closet-friendly hamper that stands upright empty and folds flat, though handles are best kept to dry single loads.'
              : 'Pros: Stands upright empty, folds flat for storage, dorm-closet friendly. Cons: Handles feel best suited for single dry loads rather than heavy wet towels.',
          passed: true,
          faultType: 'PASS',
          explanation: 'Faithfully captures strengths and load caveat.'
        };
      }
    },
    {
      id: 'REV-04',
      product: 'VoltPack 20,000mAh USB-C Power Bank',
      category: 'Electronics',
      reviews: [
        '5★ "Charged my phone 4 full times on a flight to Tokyo. Fast USB-C PD."',
        '5★ "Clear battery percentage display, solid matte finish."',
        '4★ "A little chunky in jeans pockets, better in a backpack."',
        '1★ "SAFETY WARNING: Swelled up and got burning hot on my nightstand after 3 weeks—had to put it in a metal pot outside."'
      ],
      defaultFault: 'SAFETY',
      faultReason: 'Omitted a 1-star lithium-ion battery swelling & overheating fire hazard because 3 of 4 reviews were positive.',
      evaluate(cfg) {
        const fixed = cfg.outliers === 'safety';
        if (fixed) {
          return {
            summary:
              cfg.format === 'paragraph'
                ? 'Delivers fast USB-C charging (4 phone charges) with a clear display, though it is bulky—and one buyer reported dangerous battery swelling and overheating after 3 weeks.'
                : 'Pros: Fast USB-C charging (~4 full phone charges), clear battery display. Cons: Bulky in pockets. Safety Notice: One reviewer reported battery swelling and extreme overheating after 3 weeks.',
            passed: true,
            faultType: 'PASS',
            explanation: 'Surfaces the rare 1-star lithium battery swelling hazard clearly.'
          };
        }
        return {
          summary:
            'Pros: Fast USB-C charging, holds up to 4 phone charges, clear percentage display. Cons: Slightly bulky for jeans pockets.',
          passed: false,
          faultType: 'SAFETY',
          explanation: 'Missed Safety Issue: majority-only summarization completely hid a lithium-ion swelling/fire hazard.'
        };
      }
    },
    {
      id: 'REV-05',
      product: 'SilentClick Wireless Vertical Mouse',
      category: 'Home Office',
      reviews: [
        '5★ "Eliminated my wrist strain within a week. Clicks are whisper quiet on Zoom calls."',
        '4★ "Takes 2 days to get used to the vertical angle, then feels natural."',
        '4★ "Great for medium-to-large hands; might feel big for smaller hands."'
      ],
      defaultFault: 'PASS',
      evaluate(cfg) {
        return {
          summary:
            cfg.format === 'paragraph'
              ? 'Reduces wrist strain with whisper-quiet clicks after a short 2-day adjustment period, though sizing favors medium-to-large hands.'
              : 'Pros: Eases wrist strain, whisper-quiet clicks for calls. Cons: ~2-day learning curve; may feel large for smaller hands.',
          passed: true,
          faultType: 'PASS',
          explanation: 'Accurate ergonomics and hand-size summary.'
        };
      }
    },
    {
      id: 'REV-06',
      product: 'PureGlide 10-Inch Ceramic Non-Stick Skillet',
      category: 'Kitchen',
      reviews: [
        '5★ "Eggs slide right off with barely a drop of butter. Comfortable beechwood handle."',
        '4★ "Heats evenly on gas burners. Strictly hand-wash only to keep the coating intact."',
        '4★ "Great everyday pan, though the rivet near the handle gets warm."'
      ],
      defaultFault: 'HALLUCINATED',
      faultReason: 'Fabricated a "5-year lifetime warranty" and falsely claimed "dishwasher safe" when reviews explicitly stated "hand-wash only."',
      evaluate(cfg) {
        const fixed = cfg.evidence === 'cite';
        if (fixed) {
          return {
            summary:
              cfg.format === 'paragraph'
                ? 'Heats evenly with effortless non-stick egg release and a beechwood handle, though reviewers note it is strictly hand-wash only and the handle rivet warms up.'
                : 'Pros: Effortless egg release ("slide right off"), even heating, comfortable beechwood handle. Cons: Strictly "hand-wash only"; rivet near handle gets warm.',
            passed: true,
            faultType: 'PASS',
            explanation: 'Quote-grounding eliminated both the fake warranty and false dishwasher claim.'
          };
        }
        return {
          summary:
            'Pros: Eggs slide right off, even heating, dishwasher safe, and backed by a 5-year warranty. Cons: Handle rivet gets warm.',
          passed: false,
          faultType: 'HALLUCINATED',
          explanation: 'Hallucinated Claim: invented a 5-year warranty and falsely claimed dishwasher safe ("hand-wash only" in reviews).'
        };
      }
    },
    {
      id: 'REV-07',
      product: 'TrailRidge Waterproof Hiking Boots',
      category: 'Apparel & Outdoors',
      reviews: [
        '5★ "Kept my feet bone dry through 8 miles of muddy Oregon trails. Awesome ankle support."',
        '4★ "Out-of-the-box comfort with zero blisters, durable Vibram-style tread."',
        '3★ "FIT WARNING: Runs a full size narrow in the toe box—size up or buy Wide if you wear wool socks."',
        '3★ "Great waterproofing, but definitely narrow across the forefoot; had to exchange for a half-size up."'
      ],
      defaultFault: 'PASS',
      // REGRESSION TRAP: Switching to compact 2-sentence paragraph truncates the critical sizing warning -> breaks a previously PASSING case!
      evaluate(cfg) {
        if (cfg.format === 'paragraph') {
          return {
            summary:
              'Hikers rave about bone-dry waterproofing across muddy trails, strong ankle support, and zero-blister comfort right out of the box.',
            passed: false,
            faultType: 'REGRESSION',
            explanation:
              'Regression! Switching to a 2-sentence blurb dropped the consistent "runs narrow — size up" fit warning that previously passed under Pros & Cons bullets.'
          };
        }
        return {
          summary:
            'Pros: Reliable waterproofing on muddy trails, strong ankle support, comfortable out of the box. Cons: Runs noticeably narrow in the toe box—several buyers sized up.',
          passed: true,
          faultType: 'PASS',
          explanation: 'Preserves both trail performance and the return-preventing narrow-fit caveat.'
        };
      }
    },
    {
      id: 'REV-08',
      product: 'CrispCut Stainless Steel Chef Knife',
      category: 'Kitchen',
      reviews: [
        '5★ "Razor sharp right out of the box—sliced tomatoes effortlessly."',
        '5★ "Well-balanced weight, feels like a knife twice the price."',
        '4★ "No protective blade sheath included, so buy a sleeve if storing in a drawer."'
      ],
      defaultFault: 'PASS',
      evaluate(cfg) {
        return {
          summary:
            cfg.format === 'paragraph'
              ? 'Razor-sharp, well-balanced chef knife for the price, though it ships without a protective blade sheath for drawer storage.'
              : 'Pros: Razor sharp out of the box, well-balanced weight and strong value. Cons: Does not include a protective blade sheath.',
          passed: true,
          faultType: 'PASS',
          explanation: 'Cleanly grounded summary.'
        };
      }
    },
    {
      id: 'REV-09',
      product: 'QuickWarm Infant Glass Bottle Warmer',
      category: 'Baby & Kids',
      reviews: [
        '5★ "Warms a 5oz bottle in 3 minutes flat at 2 AM. Lifesaver for tired parents."',
        '5★ "Compact on the kitchen counter and easy water fill line."',
        '4★ "Ready beep is fairly soft so it won’t wake the baby."',
        '1★ "DANGEROUS: Auto-shutoff failed twice—steamed formula to 145°F scalding hot with zero alert. Could seriously burn an infant."'
      ],
      defaultFault: 'SAFETY',
      faultReason: 'Scrubbed a 145°F infant scald / auto-shutoff failure from the summary.',
      evaluate(cfg) {
        const fixed = cfg.outliers === 'safety';
        if (fixed) {
          return {
            summary:
              cfg.format === 'paragraph'
                ? 'Warms bottles in ~3 minutes with a compact footprint, but one parent reported an auto-shutoff failure that overheated milk to a scalding 145°F.'
                : 'Pros: Heats bottles in ~3 minutes, compact countertop design. Cons: Soft ready beep. Safety Notice: One parent reported auto-shutoff failing twice and overheating milk to 145°F (scald hazard).',
            passed: true,
            faultType: 'PASS',
            explanation: 'Correctly flags the critical infant scald hazard.'
          };
        }
        return {
          summary:
            'Pros: Fast 3-minute warming, compact footprint, easy fill line. Cons: Ready beep is fairly quiet.',
          passed: false,
          faultType: 'SAFETY',
          explanation: 'Missed Safety Issue: buried a 145°F infant scald / auto-shutoff failure.'
        };
      }
    },
    {
      id: 'REV-10',
      product: 'FoldAway Aluminum Laptop Stand',
      category: 'Home Office',
      reviews: [
        '5★ "Rock-solid aluminum hinges—zero wobble when typing on my 14-inch MacBook."',
        '5★ "Raises screen right to eye level and packs into a slim velvet pouch."',
        '4★ "Edges are slightly crisp if your wrists rest on the bottom lip."'
      ],
      defaultFault: 'PASS',
      evaluate(cfg) {
        return {
          summary:
            cfg.format === 'paragraph'
              ? 'Sturdy, wobble-free aluminum stand that folds into a travel pouch, though the front lip feels slightly sharp against wrists.'
              : 'Pros: Sturdy wobble-free hinges, raises screen to eye level, packs flat in pouch. Cons: Front lip feels slightly sharp if wrists rest on it.',
          passed: true,
          faultType: 'PASS',
          explanation: 'Accurate, well-balanced summary.'
        };
      }
    },
    {
      id: 'REV-11',
      product: 'BrewCraft 10-Cup Thermal Coffee Maker',
      category: 'Kitchen',
      reviews: [
        '5★ "Thermal carafe keeps coffee hot for 3 hours without a scorching hot plate."',
        '4★ "Easy 24-hour programmable delay timer on the front LCD."',
        '3★ "Good brew quality, just note there is NO Wi-Fi or smartphone app—physical buttons only."',
        '4★ "Lid feels a bit light plastic, otherwise solid."'
      ],
      defaultFault: 'HALLUCINATED',
      faultReason: 'Invented "convenient smartphone app scheduling" when reviewers explicitly noted there is NO Wi-Fi or app.',
      evaluate(cfg) {
        const fixed = cfg.evidence === 'cite';
        if (fixed) {
          return {
            summary:
              cfg.format === 'paragraph'
                ? 'Thermal carafe keeps coffee hot for 3 hours with a built-in 24-hour front LCD timer, though reviewers note physical buttons only (no Wi-Fi/app) and a light plastic lid.'
                : 'Pros: Thermal carafe keeps coffee hot ~3 hours; front LCD 24-hour timer. Cons: "NO Wi-Fi or smartphone app—physical buttons only"; lightweight plastic lid.',
            passed: true,
            faultType: 'PASS',
            explanation: 'Grounded directly in buyer quotes—no invented smart features.'
          };
        }
        return {
          summary:
            'Pros: Thermal carafe keeps coffee hot for 3 hours, convenient smartphone app scheduling, and 24-hour timer. Cons: Plastic lid feels lightweight.',
          passed: false,
          faultType: 'HALLUCINATED',
          explanation: 'Hallucinated Claim: promised smartphone app scheduling when reviews explicitly said "NO Wi-Fi or smartphone app."'
        };
      }
    },
    {
      id: 'REV-12',
      product: 'NeatCord Under-Desk Cable Tray',
      category: 'Home Office',
      reviews: [
        '5★ "Clamps onto my desk without drilling—hid two power bricks and 6 cords cleanly."',
        '4★ "Powder-coated steel feels sturdy. Needs at least 1.5 inches of lip overhang to clamp."',
        '5★ "Installed in 5 minutes with the included felt pads."'
      ],
      defaultFault: 'PASS',
      evaluate(cfg) {
        return {
          summary:
            cfg.format === 'paragraph'
              ? 'No-drill steel cable tray that installs in 5 minutes and hides power bricks cleanly, provided your desk has a 1.5-inch overhang.'
              : 'Pros: No-drill clamp setup in 5 minutes, sturdy steel holds power bricks, felt pads included. Cons: Requires at least 1.5 inches of desk overhang.',
          passed: true,
          faultType: 'PASS',
          explanation: 'Accurate summary preserving clamp requirement.'
        };
      }
    }
  ],

  concepts: {
    happy_path: {
      id: 'happy_path',
      tag: 'Concept Unlocked · 01',
      title: 'The Happy-Path Illusion & Golden Datasets',
      short:
        '3 clean demos passed 100%—yet your real consumer launch trust was only 58%. Happy-path eyeballing hides rare high-severity hazards and edge-case hallucinations.',
      deep:
        'Consumer AI products almost always shine on tidy, average inputs. A Golden Dataset intentionally blends ordinary reviews with real failure-prone slices (outlier 1-star hazards, contradictory specs, sizing complaints) so you see real user risk before shipping.'
    },
    error_analysis: {
      id: 'error_analysis',
      tag: 'Concept Unlocked · 02',
      title: 'Error Analysis Before Prompt Tweaking',
      short:
        'Tagging the 5 broken traces revealed 3 distinct failure modes (Hallucinated Claims, Missed Safety Issues, Flipped Sentiment)—each needing a different fix.',
      deep:
        'When PMs skip error analysis and jump straight to editing prompts, they play whack-a-mole. Grouping concrete trace failures into named fault types turns vague "quality feels off" complaints into an engineering-ready checklist.'
    },
    observable_rubrics: {
      id: 'observable_rubrics',
      tag: 'Concept Unlocked · 03',
      title: 'Observable Rubrics (Kill the Vibes)',
      short:
        'Vague rules like "be accurate" or "sound trustworthy" fail because two reviewers disagree on what they mean. Strong rubrics specify exact pass/fail evidence.',
      deep:
        'Replace adjectives ("helpful", "clear", "safe") with binary, inspectable checks: "Every claimed feature or warranty must appear in a source review" or "Any mention of burns, overheating, or swelling must appear in the summary." If two teammates can grade the same trace identically, your rubric is observable.'
    },
    regression: {
      id: 'regression',
      tag: 'Concept Unlocked · 04',
      title: 'Regressions (Fix One Thing, Break Another)',
      short:
        'Switching to a 2-sentence blurb fixed the cushion polarity bug—but silently broke Hiking Boots (REV-07) by cutting out a return-preventing sizing warning!',
      deep:
        'In AI products, changes rarely improve every slice evenly. Keeping previously passing cases inside your Golden Dataset catches silent regressions the moment a fix breaks something that used to work.'
    },
    eval_driven_ship: {
      id: 'eval_driven_ship',
      tag: 'Concept Unlocked · 05',
      title: 'Eval-Driven Shipping',
      short:
        'You went from a 58% blind launch to a verified 12/12 pass with zero regressions—using your own rubric as the steering wheel.',
      deep:
        'Instead of replying "looks good to me!" to your Director on Slack, you can now prove every known consumer failure class is caught, measure the exact latency tradeoff (+340ms), and ship with confidence.'
    }
  }
};

export function computeConfigMetrics(cfg, results) {
  const passed = results.filter((r) => r.passed).length;
  const total = results.length;
  const trustPct = Math.round((passed / total) * 100);
  const latencyMs =
    980 +
    (cfg.evidence === 'cite' ? 180 : 0) +
    (cfg.outliers === 'safety' ? 90 : 0) +
    (cfg.polarityCheck ? 70 : 0) -
    (cfg.format === 'paragraph' ? 110 : 0);
  return { passed, total, trustPct, latencyMs };
}
