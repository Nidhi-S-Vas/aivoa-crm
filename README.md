# AIVOA CRM – AI-First HCP Module

An AI-powered CRM system for medical sales representatives to log interactions with Healthcare Professionals (HCPs) using natural language.

## Tech Stack
- **Frontend:** React 18, Redux Toolkit, Vite, Google Inter font
- **Backend:** Python, FastAPI
- **AI Agent:** LangGraph with 3 nodes
- **LLM:** Groq llama-3.3-70b-versatile
- **Database:** PostgreSQL

## The 5 LangGraph Tools
1. **Log Interaction** – Extracts HCP interaction details from natural language and saves to database
2. **Edit Interaction** – Corrects mistakes in a logged interaction
3. **Suggest Follow-up** – Suggests next best action based on sentiment
4. **Summarize Interaction** – Generates a professional summary
5. **Get HCP History** – Retrieves past interactions with a specific doctor

## How to Run

### Backend
```bash
cd backend
python -m venv venv
venv\Scripts\activate
pip install fastapi uvicorn sqlalchemy psycopg2-binary python-dotenv langchain-groq langgraph langchain-core pydantic
```

Create `.env` file in backend folder:
```
GROQ_API_KEY=your_groq_api_key
DATABASE_URL=postgresql://postgres:your_password@localhost:5432/aivoa_crm
```

```bash
python main.py
```

### Frontend
```bash
cd frontend
npm install
npm run dev
```

Open browser at `http://localhost:3000`

## Example Prompts
- *"Today I met Dr. Arjun at City Hospital, discussed Product X, sentiment was positive, shared brochures"*
- *"Sorry, the doctor name was wrong, it should be Dr. Smith"*
- *"Can you suggest a follow-up action?"*
- *"Give me a summary of this interaction"*
- *"What were my previous interactions with Dr. Arjun?"*
