import uuid
import re
import os
from fastapi import FastAPI, UploadFile, File, Form
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from pydantic import BaseModel
from dotenv import load_dotenv

from chat import chat_with_ai, clear_history
from tools import (
    web_search, get_weather, get_datetime,
    convert_currency, get_news, wikipedia_search,
    calculate, read_text_file
)

load_dotenv()

app = FastAPI(title="AI Chatbot API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

class ChatRequest(BaseModel):
    session_id: str
    message: str

class ClearRequest(BaseModel):
    session_id: str


# ── Intent detection helpers ──────────────────────────────────────
def extract_location(msg: str) -> str | None:
    for pat in [
        r'weather\s+(?:in|for|at)\s+([a-zA-Z\s,]+)',
        r'temperature\s+in\s+([a-zA-Z\s,]+)',
        r'([a-zA-Z\s]+)\s+weather',
    ]:
        m = re.search(pat, msg, re.IGNORECASE)
        if m:
            return m.group(1).strip().rstrip("?.,!")
    return None

def extract_currency(msg: str):
    # "100 USD to INR" or "convert 50 EUR to GBP"
    m = re.search(
        r'(\d+(?:\.\d+)?)\s*([a-zA-Z]{3})\s+(?:to|in|into)\s+([a-zA-Z]{3})',
        msg, re.IGNORECASE
    )
    if m:
        return float(m.group(1)), m.group(2), m.group(3)
    return None

def extract_math(msg: str) -> str | None:
    # Detect if the message is a math expression
    m = re.search(r'[\d][\d\s\+\-\*/\(\)\.\^%]+[\d\)]', msg)
    if m and any(op in msg for op in ['+', '-', '*', '/', '^', '%', 'sqrt', 'sin', 'cos', 'log']):
        return m.group(0).strip()
    return None

def extract_news_topic(msg: str) -> str:
    for pat in [r'news\s+(?:about|on|regarding)\s+(.+)', r'latest\s+(.+?)\s+news']:
        m = re.search(pat, msg, re.IGNORECASE)
        if m:
            return m.group(1).strip().rstrip("?.,!")
    return "top headlines"

def extract_wiki_topic(msg: str) -> str | None:
    for pat in [
        r'what\s+is\s+(?:a\s+|an\s+|the\s+)?(.+)',
        r'who\s+is\s+(.+)',
        r'tell\s+me\s+about\s+(.+)',
        r'explain\s+(.+)',
        r'wikipedia\s+(.+)',
    ]:
        m = re.search(pat, msg, re.IGNORECASE)
        if m:
            return m.group(1).strip().rstrip("?.,!")
    return None


# ── Routes ────────────────────────────────────────────────────────
@app.get("/")
def root():
    return {"status": "AI Chatbot API is running"}


@app.post("/chat")
async def chat(req: ChatRequest):
    try:
        msg = req.message
        lower = msg.lower()

        # 🌤️ Weather
        if any(w in lower for w in ["weather", "temperature", "forecast", "humid", "rain today"]):
            location = extract_location(msg)
            if location:
                data = await get_weather(location)
                reply = chat_with_ai(req.session_id, f"Present this weather info nicely:\n{data}")
                return {"reply": reply, "session_id": req.session_id, "tool": "weather"}

        # 🧮 Calculator
        if any(w in lower for w in ["calculate", "compute", "what is", "solve", "="]) or extract_math(msg):
            expr = extract_math(msg)
            if expr:
                result = calculate(expr)
                reply = chat_with_ai(req.session_id, f"The calculation result is: {result}. Explain it briefly.")
                return {"reply": reply, "session_id": req.session_id, "tool": "calculator"}

        # 📅 Date & Time
        if any(w in lower for w in ["date", "time", "today", "what day", "day is it", "current time"]):
            tz = ""
            tz_match = re.search(r'time\s+in\s+([a-zA-Z/_]+)', msg, re.IGNORECASE)
            if tz_match:
                tz = tz_match.group(1)
            data = await get_datetime(tz)
            reply = chat_with_ai(req.session_id, f"Tell the user this date/time info:\n{data}")
            return {"reply": reply, "session_id": req.session_id, "tool": "datetime"}

        # 💱 Currency
        currency_data = extract_currency(msg)
        if currency_data or any(w in lower for w in ["currency", "convert", "exchange rate", "usd", "eur", "inr", "gbp"]):
            if currency_data:
                amount, frm, to = currency_data
                data = await convert_currency(amount, frm, to)
                reply = chat_with_ai(req.session_id, f"Present this currency info:\n{data}")
                return {"reply": reply, "session_id": req.session_id, "tool": "currency"}

        # 📰 News
        if any(w in lower for w in ["news", "headline", "latest news", "breaking"]):
            topic = extract_news_topic(msg)
            data = await get_news(topic)
            reply = chat_with_ai(req.session_id, f"Summarize these news headlines for the user:\n{data}")
            return {"reply": reply, "session_id": req.session_id, "tool": "news"}

        # 📖 Wikipedia
        if any(w in lower for w in ["what is", "who is", "tell me about", "explain", "wikipedia", "define"]):
            topic = extract_wiki_topic(msg)
            if topic:
                data = await wikipedia_search(topic)
                reply = chat_with_ai(req.session_id, f"Based on this Wikipedia info, answer the user:\n{data}\n\nUser asked: {msg}")
                return {"reply": reply, "session_id": req.session_id, "tool": "wikipedia"}

        # 💬 Default: plain AI chat
        reply = chat_with_ai(req.session_id, msg)
        return {"reply": reply, "session_id": req.session_id, "tool": "chat"}

    except Exception as e:
        return JSONResponse(status_code=500, content={"error": str(e)})


@app.post("/search")
async def search(req: ChatRequest):
    try:
        result = await web_search(req.message)
        prompt = f"Search result: {result}\n\nUser question: {req.message}"
        reply = chat_with_ai(req.session_id, prompt)
        return {"reply": reply, "session_id": req.session_id, "tool": "search"}
    except Exception as e:
        return JSONResponse(status_code=500, content={"error": str(e)})


@app.post("/upload")
async def upload_file(
    file: UploadFile = File(...),
    session_id: str = Form(...),
    question: str = Form(default="Summarize this file.")
):
    try:
        content = await file.read()
        file_text = read_text_file(content, file.filename)
        reply = chat_with_ai(session_id, f"{file_text}\n\nUser question: {question}")
        return {"reply": reply, "filename": file.filename}
    except Exception as e:
        return JSONResponse(status_code=500, content={"error": str(e)})


@app.post("/clear")
def clear(req: ClearRequest):
    clear_history(req.session_id)
    return {"message": "History cleared"}


@app.get("/new-session")
def new_session():
    return {"session_id": str(uuid.uuid4())}