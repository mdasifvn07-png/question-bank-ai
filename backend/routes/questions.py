from fastapi import APIRouter, File, UploadFile, Form, HTTPException
from services.ai_service import generate_questions_ai
from services.pdf_service import extract_from_pdf, extract_from_docx
from utils.db import get_db
from datetime import datetime
from typing import Optional

router = APIRouter()

@router.post("/generate")
async def generate(
    mode: str = Form(...),                      # required
    num_questions: int = Form(10),
    difficulty: str = Form("Medium"),
    topic: Optional[str] = Form(None),          # for Mode 2
    pasted_text: Optional[str] = Form(None),    # for Mode 1 text paste
    file: Optional[UploadFile] = File(None),    # for Mode 1 file upload
):
    content = ""

    # ── MODE 1: Student uploaded content ──────────────────────
    if mode == "student_content":
        if file:
            # Read the uploaded file bytes
            file_bytes = await file.read()
            if file.filename.endswith(".pdf"):
                content = await extract_from_pdf(file_bytes)
            elif file.filename.endswith(".docx"):
                content = await extract_from_docx(file_bytes)
            else:
                raise HTTPException(400, "Only PDF or DOCX files are supported")
        elif pasted_text:
            content = pasted_text
        else:
            raise HTTPException(400, "Please upload a file or paste text")

    # ── MODE 2: Internet / topic mode ─────────────────────────
    elif mode == "internet":
        if not topic:
            raise HTTPException(400, "Please provide a topic")
        content = topic
    else:
        raise HTTPException(400, "Invalid mode. Use 'student_content' or 'internet'")

    # ── Call AI to generate questions ─────────────────────────
    questions = await generate_questions_ai(content, num_questions, difficulty, mode)

    # ── Save questions to MongoDB ──────────────────────────────
    db = get_db()
    docs_to_insert = []
    for q in questions:
        doc = {
            **q,                                # spread all question fields
            "mode": mode,
            "approved": False,               # needs admin approval
            "created_at": datetime.utcnow()
        }
        docs_to_insert.append(doc)

    await db.questions.insert_many(docs_to_insert)

    # ── Return questions to the frontend ──────────────────────
    return {
        "success": True,
        "count": len(questions),
        "questions": questions
    }