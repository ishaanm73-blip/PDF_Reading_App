import chromadb
from backend.app.ser.pdf import extract_text_from_pdf
from sentence_transformers import SentenceTransformer
from pathlib import Path
from uuid import uuid4
import os


DB_PATH = Path(__file__).resolve().parents[3] / "chroma_store"
os.makedirs(DB_PATH, exist_ok=True)
client = chromadb.PersistentClient(path=DB_PATH)
collection = client.get_or_create_collection(name="documents")

model = SentenceTransformer("all-MiniLM-L6-v2")

def chunk_text(text,size=800):
        return [text[i:i+size] for i in range(0,len(text),size)]
def process_pdf(path:str):
    text = extract_text_from_pdf(path)
    chunks = chunk_text(text)
    for i, chunk in enumerate(chunks):
        emb = model.encode([chunk]).tolist()[0]
        collection.add(
            documents=[chunk],
            embeddings=[emb],
            ids=[f"{uuid4()}_chunk_{i}"])
    return len(chunks)
def search(query:str,top_k=3):
    if collection.count() == 0:
        return []

    q_emb = model.encode([query]).tolist()[0]
    results = collection.query(query_embeddings=[q_emb],
                               n_results=top_k)
    return results["documents"][0]