# ⚡ GroqChat — AI Chatbot with Live Tools

A full-stack AI chatbot powered by **Groq (LLaMA 3.3 70B)** with real-time tools.

## 🛠️ Tools Available
| Tool | Trigger Example |
|------|----------------|
| 🌤️ Live Weather | "weather in Mumbai" |
| 🧮 Calculator | "calculate 25 * 4 + 100" |
| 💱 Currency | "convert 100 USD to INR" |
| 📅 Date & Time | "what is today date" |
| 📰 Live News | "latest news about AI" |
| 📖 Wikipedia | "what is quantum computing" |

## 🚀 Setup

### Backend
```bash
cd backend
pip install -r requirements.txt
cp .env.example .env   # add your GROQ_API_KEY
uvicorn main:app --reload --port 8000
```

### Frontend
```bash
cd frontend
npm install
npm run dev
```

## 🔑 Environment Variables
```
GROQ_API_KEY=your_groq_api_key_here
```
Get your free key at: https://console.groq.com

## 📁 Project Structure
```
groqchat/
├── backend/
│   ├── main.py          # FastAPI routes
│   ├── chat.py          # Groq AI integration
│   ├── tools.py         # Weather, news, currency...
│   └── requirements.txt
└── frontend/
    ├── src/
    │   ├── App.jsx       # Auth + layout
    │   ├── ChatBox.jsx   # Chat UI
    │   ├── App.css       # Styles
    │   └── index.css     # Global styles
    └── package.json
```