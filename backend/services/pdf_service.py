import PyPDF2
import docx
import re
from io import BytesIO

async def extract_from_pdf(file_bytes: bytes) -> str:
    """Opens a PDF file from memory and reads all text from every page"""
    reader = PyPDF2.PdfReader(BytesIO(file_bytes))
    full_text = ""
    for page in reader.pages:
        text = page.extract_text()
        if text:
            full_text += text + "\n"
    return clean_text(full_text)

async def extract_from_docx(file_bytes: bytes) -> str:
    """Opens a Word document from memory and reads all paragraphs"""
    document = docx.Document(BytesIO(file_bytes))
    paragraphs = [p.text for p in document.paragraphs if p.text.strip()]
    full_text = "\n".join(paragraphs)
    return clean_text(full_text)

def clean_text(text: str) -> str:
    """Remove extra spaces, newlines, and weird characters"""
    text = re.sub(r'\s+', ' ', text)  # collapse multiple whitespace
    text = text.strip()
    return text