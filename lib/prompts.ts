export const getAnalysisPrompt = (journalText: string, studentGoal: string) => `
You are a highly perceptive psychological researcher and counselor. 
Analyze the journal entry below to extract critical mental health metrics with high BREADTH.

Goal: ${studentGoal}

JOURNAL ENTRY:
"""
${journalText}
"""

Return ONLY this JSON structure exactly:
{
  "emotion_primary": "one dominant emotion",
  "emotion_secondary": ["up to 3 secondary emotions"],
  "emotion_intensity": 1-10,
  "stress_level": 1-10,
  "stress_type": "academic | social | burnout | internal | environmental",
  "cognitive_patterns": ["Identify at least 3 distinct patterns if present"],
  "triggers": ["At least 2 specific situation strings directly from the text"],
  "behaviors": ["procrastination", "restlessness", "isolation", "focus level"],
  "growth_signal": "one positive micro-moment observed",
  "summary": "2-3 therapeutic sentences speaking directly to 'you'",
  "followup_question": "one open-ended reflection query"
}

Rule: Return valid JSON ONLY. No markdown blocks. No preamble.
`;
