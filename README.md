# NEON AI – 3D AI Chatbot

NEON AI is an interactive AI chatbot built with a 3D animated interface and a Python backend. It uses Groq-powered LLM inference to generate responses and provides token usage tracking.

## Features

- Interactive 3D chatbot interface using Three.js.
- AI-powered conversations using the Groq API.
- FastAPI backend for handling chat requests.
- Markdown-formatted AI responses.
- Secure Markdown rendering using DOMPurify.
- Input, output, and total token usage tracking.
- Chat reset functionality.
- Responsive dark-themed interface.

## Tech Stack

**Frontend**
- HTML
- CSS
- JavaScript
- Three.js
- Marked.js
- DOMPurify

**Backend**
- Python
- FastAPI
- OpenAI Python SDK
- Groq API
- python-dotenv

## Project Structure

```text
Neon-AI/
│
├── backend/
│   ├── chat_bot.py
│   ├── main.py
│   └── requirements.txt
│
├── frontend/
│   ├── index.html
│   ├── style.css
│   └── script.js
│
├── .gitignore
├── Pipfile
├── Pipfile.lock
└── README.md
```

## Getting Started

### 1. Clone the repository

```bash
git clone https://github.com/Manya-M-11/Neon-AI.git
cd Neon-AI
```

### 2. Set up the backend

```bash
cd backend
python -m venv .venv
```

Activate the environment:

**Windows PowerShell**
```powershell
.venv\Scripts\Activate.ps1
```

Install dependencies:

```bash
pip install -r requirements.txt
```

### 3. Configure environment variables

Create a `.env` file inside the `backend` folder:

```env
GROQ_API_KEY=your_groq_api_key
GROQ_MODEL=openai/gpt-oss-20b
```

Replace the placeholder with your actual Groq API key. Never upload this file to GitHub.

### 4. Start the backend

From the `backend` folder, run:

```bash
python -m uvicorn main:app --reload --port 8000
```

Backend API: `http://127.0.0.1:8000`

API documentation: `http://127.0.0.1:8000/docs`

### 5. Start the frontend

Open another terminal:

```bash
cd frontend
python -m http.server 5500
```

Open `http://localhost:5500` in your browser.

## API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| GET | `/` | Backend welcome message |
| GET | `/health` | Backend health check |
| POST | `/chat` | Send a chat message |
| GET | `/usage` | Retrieve token usage |
| POST | `/reset` | Reset conversation |

## Token Usage Tracking

NEON AI tracks:
- Input tokens
- Output tokens
- Total tokens

Usage information is retrieved from the backend and displayed in the frontend.

## Security

- API credentials are stored in environment variables.
- `.env` files are excluded from Git using `.gitignore`.
- Never expose API keys in frontend JavaScript or public repositories.

## Future Improvements

- User authentication and individual chat sessions.
- Persistent conversation history.
- Streaming AI responses.
- Production deployment.
- Improved error handling and rate limiting.

## Author

**Manya M**

GitHub: [Manya-M-11](https://github.com/Manya-M-11)

Project Repository: [NEON AI](https://github.com/Manya-M-11/Neon-AI)
