from groq import Groq
import json
import os
from dotenv import load_dotenv

load_dotenv()


def build_prompt(content: str, num_questions: int, difficulty: str, mode: str) -> str:
    if mode == "student_content":
        source_rule = "Use ONLY the provided content. Do NOT use any outside knowledge."
    else:
        source_rule = "Use your knowledge about this topic to generate high-quality questions."

    return f"""You are an expert competitive exam question setter.

TASK: Generate exactly {num_questions} MCQs at {difficulty} difficulty level.

SOURCE RULE: {source_rule}

CONTENT / TOPIC:
{content}

STRICT RULES:
1. Each question must have EXACTLY 4 options.
2. Only ONE option is correct.
3. correct_answer must be the EXACT text of the correct option.
4. Explanation must be 2-3 sentences explaining WHY the answer is correct.
5. topic_tag should be short like "Photosynthesis" or "Indian Economy".
6. Return ONLY valid JSON, no extra text, no markdown, no code fences.

OUTPUT FORMAT:
{{
  "questions": [
    {{
      "question_text": "Question here?",
      "options": ["Option A", "Option B", "Option C", "Option D"],
      "correct_answer": "Option A",
      "explanation": "This is correct because...",
      "difficulty": "{difficulty}",
      "topic_tag": "Topic Name"
    }}
  ]
}}"""


async def generate_questions_ai(content: str, num_questions: int, difficulty: str, mode: str):
    client = Groq(api_key=os.getenv("GROQ_API_KEY"))
    prompt = build_prompt(content, num_questions, difficulty, mode)

    response = client.chat.completions.create(
        model="llama-3.3-70b-versatile",
        messages=[{"role": "user", "content": prompt}],
        temperature=0.7,
        max_tokens=4096
    )

    raw = response.choices[0].message.content.strip()

    if raw.startswith("```"):
        raw = raw.split("```")[1]
        if raw.startswith("json"):
            raw = raw[4:]
    raw = raw.strip()

    data = json.loads(raw)
    return data["questions"]
