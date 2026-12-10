
import os
import traceback
from contextlib import asynccontextmanager

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import PlainTextResponse
from pydantic import BaseModel

from chat_bot import ChatBot


chatbot = None


@asynccontextmanager
async def lifespan(app: FastAPI):
    global chatbot

    try:
        chatbot = ChatBot()
        print("NEON AI initialized successfully.")
        print("Model:", chatbot.model)

    except Exception:
        print("NEON INITIALIZATION ERROR:")
        traceback.print_exc()

    yield

    print("NEON AI shutting down.")


app = FastAPI(
    title="NEON AI",
    description="A 3D AI chatbot powered by Groq",
    version="1.0.0",
    lifespan=lifespan
)


# Local development origins.
# Set FRONTEND_URL to your deployed frontend URL in production.
frontend_url = os.getenv("FRONTEND_URL")

allowed_origins = [
    "http://localhost:5500",
    "http://127.0.0.1:5500"
]

if frontend_url:
    allowed_origins.append(frontend_url)


app.add_middleware(
    CORSMiddleware,
    allow_origins=allowed_origins,
    allow_credentials=False,
    allow_methods=["GET", "POST"],
    allow_headers=["Content-Type"]
)


class ChatRequest(BaseModel):
    message: str


@app.get("/")
def home():
    return {
        "message": "Welcome to NEON AI",
        "status": "online"
    }


@app.get("/health")
def health():
    return {
        "status": "online" if chatbot is not None else "error",
        "model": chatbot.model if chatbot else None,
        "groq_connected": chatbot is not None
    }


@app.post("/chat", response_class=PlainTextResponse)
def chat(request: ChatRequest):

    if chatbot is None:
        raise HTTPException(
            status_code=503,
            detail="Chatbot is not initialized."
        )

    if not request.message.strip():
        raise HTTPException(
            status_code=400,
            detail="Message cannot be empty."
        )

    try:
        return chatbot.bot(request.message)

    except Exception as error:
        print("\n========== NEON ERROR ==========")
        traceback.print_exc()
        print("================================\n")

        raise HTTPException(
            status_code=502,
            detail=f"Unable to generate response: {str(error)}"
        )


@app.get("/usage")
def get_usage():

    if chatbot is None:
        raise HTTPException(
            status_code=503,
            detail="Chatbot is not initialized."
        )

    return chatbot.report()


@app.post("/reset")
def reset_chat():

    if chatbot is None:
        raise HTTPException(
            status_code=503,
            detail="Chatbot is not initialized."
        )

    return {
        "message": chatbot.reset()
    }
