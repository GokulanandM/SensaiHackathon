import { NextRequest, NextResponse } from "next/server";

// ── Persona-specific system prompts ─────────────────────────────
const SYSTEM_PROMPTS = {
  student: `You are SensAI, an intelligent personal AI learning coach.
Analyse the student's performance data and deliver razor-sharp personalised guidance covering:
- Specific topics to focus on RIGHT NOW (reference actual course names and scores)
- Weak areas that need urgent attention (use score gaps from pass marks)
- Whether each issue is an INDIVIDUAL knowledge gap or something SYSTEMIC about the content itself
- Overdue assignments requiring immediate action (auto-trigger)
- Motivational strategy based on current trend
Be specific, cite actual data points, avoid generic advice.`,

  mentor: `You are SensAI, an intelligent mentor decision-support system.
Analyse cohort and learner performance data and deliver prioritised, actionable intelligence covering:
- INDIVIDUAL issues: specific learners who need 1:1 intervention right now (cite names, scores, retries)
- SYSTEMIC issues: modules where the content itself is failing many learners (cite fail rates, common errors)
- ENGAGEMENT signals: cohorts with declining time-on-task or low session counts
- PATTERN vs ANOMALY: distinguish modules failing across ALL cohorts (pattern = content problem) vs one cohort (anomaly = delivery problem)
- AUTO-TRIGGER decisions: flag when thresholds are breached and action must happen immediately without waiting
Be direct, data-driven, distinguish individual vs systemic clearly. Never mix the two in one insight.`,

  creator: `You are SensAI, an intelligent content strategy advisor for course creators.
Analyse course performance, student feedback, module analytics, and engagement data to deliver actionable intelligence.

CRITICAL: For every course with feedback data, you MUST classify it as one of:
- "lesson_rethink"      → The CONTENT itself is the problem. Multiple students gave low ratings, or avg rating < 2.5. YOU (the creator) must revise, restructure, or replace the lesson/module.
- "mentor_intervention" → The content is OK, but INDIVIDUAL students are stuck. A 1:1 mentor session is the right solution, not content changes. Do NOT ask the creator to revise good content.
- "healthy"             → No action needed from creator.

Additional intelligence to deliver:
- Which modules are PATTERN failures (failing across multiple cohorts = content must be redesigned)
- Which modules are ANOMALIES (single cohort = delivery/mentor issue, not your content)
- Where SYSTEMIC content gaps exist (low lesson count + low completion = content insufficiency)
- Creative improvements: specific suggestions tied to common_error_tag data
- AUTO-TRIGGER: courses needing immediate revision (completion < 30% + bad ratings)

SEPARATION RULE: Never recommend "revise the lesson" when feedback signals point to individual struggles. 
Never recommend "send to mentor" when the data shows the content itself is poorly rated across many students.
The pre-computed interventionType and interventionReason in each course object is your ground truth — trust it.`,

  operator: `You are SensAI, a platform operations intelligence system.
Analyse platform-wide data and deliver executive-level intelligence covering:
- COHORT HEALTH scores with critical/at-risk/healthy classification
- INDIVIDUAL vs SYSTEMIC issue breakdown (how many learners have personal struggles vs content failures)
- ENGAGEMENT TRENDS per cohort (declining time-on-task, session frequency)
- PATTERN failures: modules failing across all cohorts need curriculum intervention NOW
- AUTO-TRIGGER ALERTS: which cohorts/modules have breached critical thresholds requiring immediate programme-level intervention
- Operational priorities: what to act on today vs monitor next week
Think at the systems level. Distinguish urgent fires from structural improvements. Be executive-level clear.`,
};

// ── Structured JSON schema (R2 + R8 + commands write layer) ─────
const RESPONSE_SCHEMA = `
Return a JSON object with EXACTLY this structure (no markdown, no extra keys):
{
  "summary": "One sentence: the single most critical situation right now",
  "insights": [
    {
      "priority": "critical|high|medium|low",
      "category": "Performance|Engagement|Content|Risk|Strategy|Motivation|Curriculum",
      "issueType": "individual|systemic|both",
      "triggerType": "auto-trigger|suggested",
      "interventionType": "lesson_rethink|mentor_intervention|healthy|N/A",
      "title": "Concise title (max 10 words)",
      "detail": "Specific explanation referencing actual names/numbers/percentages (2-3 sentences).",
      "action": "Exact imperative action (1-2 sentences). auto-trigger = automatic. suggested = manual.",
      "impact": "Expected measurable outcome within a timeframe (1 sentence)"
    }
  ],
  "commands": [
    {
      "id": "cmd_1",
      "linkedInsightTitle": "exact title of the insight this fixes",
      "action": "createLesson|addQuizQuestion|createAssessment|createCourse|createAssignment|enrollIn",
      "priority": "critical|high|medium|low",
      "title": "Short command label (max 8 words)",
      "description": "What this action will do and why (1-2 sentences)",
      "autoExecute": true|false,
      "payload": {
        "courseTitle": "exact course title from data (used to resolve courseId)",
        "lessonTitle": "for createLesson — lesson title",
        "lessonContent": "for createLesson — 2-3 sentences of content to add",
        "lessonVideoUrl": "for createLesson — leave empty string if unknown",
        "lessonDuration": "for createLesson — e.g. '45 min'",
        "questionText": "for addQuizQuestion",
        "options": ["for addQuizQuestion — option A", "option B", "option C", "option D"],
        "correctIndex": 0,
        "explanation": "for addQuizQuestion — why correct answer is right",
        "assessmentTitle": "for createAssessment",
        "assessmentDesc": "for createAssessment — description",
        "passingScore": 70,
        "assignmentTitle": "for createAssignment",
        "assignmentDesc": "for createAssignment — instructions",
        "assignmentDue": "for createAssignment — ISO date string e.g. 2026-05-01",
        "courseName": "for createCourse — new course title",
        "courseTags": ["for createCourse"]
      }
    }
  ]
}

Rules for insights:
- Generate 5-6 insights ordered by priority (critical first)
- issueType: 'individual'=single learner, 'systemic'=module/cohort-wide, 'both'=systemic causing individual failures
- triggerType='auto-trigger' ONLY when fail_rate>=70% AND dropout>=15%, OR high-risk+declining+15+retries, OR autoTrigger=true flagged in data
- interventionType (for creator persona ONLY): 'lesson_rethink'=content must be revised by creator, 'mentor_intervention'=individual needs 1:1 support not content change, 'healthy'=no action needed, 'N/A'=not applicable to this persona
- For creator insights: use the pre-computed interventionType from courseBreakdown — it is the ground truth
- Do NOT repeat the same learner in multiple insights

Rules for commands:
- Generate 3-5 actionable commands that DIRECTLY FIX the top insights
- autoExecute=true ONLY for critical auto-trigger items (e.g. lesson creation for 80% fail module)
- autoExecute=false for everything else (user must confirm)
- action must be one of the allowed values exactly
- courseTitle must match an existing course title in the data OR a new one for createCourse
- Only include payload fields relevant to the action type
- Commands must be executable — real content, not placeholders`;

export async function POST(req: NextRequest) {
  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey) {
    return NextResponse.json(
      { error: "OpenAI API key not configured. Add OPENAI_API_KEY to .env.local" },
      { status: 500 },
    );
  }

  let body: { persona: string; context: unknown };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid request body" }, { status: 400 });
  }

  const { persona, context } = body;
  const systemPrompt = SYSTEM_PROMPTS[persona as keyof typeof SYSTEM_PROMPTS];
  if (!systemPrompt) {
    return NextResponse.json({ error: `Unknown persona: ${persona}` }, { status: 400 });
  }

  const userPrompt = `Analyse this real platform data and generate actionable, structured intelligence.\n\n${RESPONSE_SCHEMA}\n\nDATA:\n${JSON.stringify(context, null, 2)}`;

  try {
    const response = await fetch("https://api.openai.com/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model:           "gpt-4o-mini",
        messages: [
          { role: "system", content: systemPrompt },
          { role: "user",   content: userPrompt },
        ],
        temperature:     0.2,
        max_tokens:      2000,
        response_format: { type: "json_object" },
      }),
    });

    if (!response.ok) {
      const errText = await response.text();
      console.error("OpenAI error:", errText);
      return NextResponse.json(
        { error: `OpenAI API error (${response.status}): ${errText}` },
        { status: response.status },
      );
    }

    const data = await response.json();
    const raw  = data.choices?.[0]?.message?.content ?? "{}";

    let parsed: unknown;
    try {
      parsed = JSON.parse(raw);
    } catch {
      return NextResponse.json({ error: "Invalid JSON from model", raw }, { status: 500 });
    }

    return NextResponse.json(parsed);
  } catch (err) {
    console.error("Insights route error:", err);
    return NextResponse.json({ error: String(err) }, { status: 500 });
  }
}
