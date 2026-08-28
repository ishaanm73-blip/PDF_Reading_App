from fastapi import APIRouter
from backend.app.ser import embeddings

router = APIRouter()

@router.post("/reset")
def reset_collection():
    try:
        embeddings.client.delete_collection("documents")
    except:
        pass

    embeddings.collection = embeddings.client.get_or_create_collection("documents")
    return {"message": "Vector database cleared!"}
