import json
import os
from groq import Groq
from dotenv import load_dotenv

load_dotenv()

client = Groq(api_key=os.getenv("GROQ_API_KEY"))

HISTORY_FILE = "chat_history.json"

def load_history(session_id: str) -> list:
    if not os.path.exists(HISTORY_FILE):
        return []
    with open(HISTORY_FILE, "r") as f:
        content = f.read().strip()          # ← read as string first
        if not content:                     # ← if file is empty, return []
            return []
        all_history = json.loads(content)
    return all_history.get(session_id, [])

def save_history(session_id: str, messages: list):
    all_history = {}
    if os.path.exists(HISTORY_FILE):
        with open(HISTORY_FILE, "r") as f:
            content = f.read().strip()
            if content:
                all_history = json.loads(content)
    all_history[session_id] = messages
    with open(HISTORY_FILE, "w") as f:
        json.dump(all_history, f, indent=2)

def chat_with_ai(session_id: str, user_message: str) -> str:
    history = load_history(session_id)

    system_prompt = {
        "role": "system",
        "content": (
            "You are a smart, helpful AI assistant. "
            "You remember the full conversation. "
            "Be concise, clear, and friendly."
        )
    }

    history.append({"role": "user", "content": user_message})

    try:
        response = client.chat.completions.create(
            model="llama-3.3-70b-versatile",
            messages=[system_prompt] + history,
            temperature=0.7,
            max_tokens=1000,
        )
        assistant_reply = response.choices[0].message.content

    except Exception as e:
        print(f"[Groq ERROR] {e}")
        raise e

    history.append({"role": "assistant", "content": assistant_reply})
    save_history(session_id, history)
    return assistant_reply

def clear_history(session_id: str):
    all_history = {}
    if os.path.exists(HISTORY_FILE):
        with open(HISTORY_FILE, "r") as f:
            content = f.read().strip()
            if content:
                all_history = json.loads(content)
    all_history[session_id] = []
    with open(HISTORY_FILE, "w") as f:
        json.dump(all_history, f, indent=2)