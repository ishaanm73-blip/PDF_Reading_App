from fastapi import APIRouter
from pydantic import BaseModel, Field

from backend.app.ser.llm import answer
from backend.app.ser.embeddings import search


class AskRequest(BaseModel):
    question: str
    history: list[str] = Field(default_factory=list)


router = APIRouter()
@router.post("/ask")
def ask(request: AskRequest):
    question = request.question.strip()
    if not question:
        return {"answer": "Please provide a question.", "context": ""}

    docs = search(question)
    context = "\n".join(docs)
    conversation_text=""
    for msg in request.history:
        conversation_text += msg + "\n"
    prompt = f"You are a helpful AI assistant who reads the information given, draws conclusions and provides accurate answers based on the context provided.\n\nContext:\n{context}\n\nConversation_History:\n{conversation_text}\n\nQuestion: {question}\n\nAnswer:"
    ans = answer(prompt)
    return {"answer":ans,"context":context}