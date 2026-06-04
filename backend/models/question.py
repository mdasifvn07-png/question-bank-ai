from pydantic import BaseModel
from typing import List, Optional

# This is what one MCQ question looks like in our system
class Question(BaseModel):
    question_text: str
    options: List[str]       # exactly 4 options
    correct_answer: str      # the correct option text
    explanation: str         # why this answer is correct
    difficulty: str          # "Easy", "Medium", or "Hard"
    topic_tag: str           # e.g. "Indian History"
    mode: str                # "student_content" or "internet"
    approved: bool = False  # admin must approve before it goes live

# GenerateRequest — what the user sends to trigger question generation
class GenerateRequest(BaseModel):
    mode: str
    content: Optional[str] = None   # pasted text (Mode 1)
    topic: Optional[str] = None    # topic prompt (Mode 2)
    num_questions: int = 10
    difficulty: str = "Medium"