# from fastapi import FastAPI, HTTPException
# from fastapi.middleware.cors import CORSMiddleware
# from pydantic import BaseModel
# from typing import Optional
# import uvicorn
# from database import engine, Base
# from agent import run_agent
# import models

# Base.metadata.create_all(bind=engine)

# app = FastAPI(title="AIVOA CRM API")

# app.add_middleware(
#     CORSMiddleware,
#     allow_origins=["http://localhost:3000"],
#     allow_credentials=True,
#     allow_methods=["*"],
#     allow_headers=["*"],
# )

# class ChatMessage(BaseModel):
#     message: str
#     interaction_id: Optional[int] = None

# @app.post("/chat")
# async def chat(body: ChatMessage):
#     try:
#         result = await run_agent(body.message, body.interaction_id)
#         return result
#     except Exception as e:
#         raise HTTPException(status_code=500, detail=str(e))

# @app.get("/interactions")
# def get_interactions():
#     from database import SessionLocal
#     from models import Interaction
#     db = SessionLocal()
#     interactions = db.query(Interaction).order_by(Interaction.id.desc()).all()
#     db.close()
#     return interactions

# @app.get("/interactions/{hcp_name}")
# def get_hcp_history(hcp_name: str):
#     from database import SessionLocal
#     from models import Interaction
#     db = SessionLocal()
#     interactions = db.query(Interaction).filter(
#         Interaction.hcp_name.ilike(f"%{hcp_name}%")
#     ).order_by(Interaction.id.desc()).all()
#     db.close()
#     return interactions

# if __name__ == "__main__":
#     uvicorn.run("main:app", host="0.0.0.0", port=8000, reload=True)


from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import Optional
import uvicorn
from database import engine, Base
from agent import run_agent
import models

Base.metadata.create_all(bind=engine)

app = FastAPI(title="AIVOA CRM API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

class ChatMessage(BaseModel):
    message: str
    interaction_id: Optional[int] = None
    current_form_data: Optional[dict] = None

@app.post("/chat")
def chat(body: ChatMessage):
    try:
        result = run_agent(body.message, body.interaction_id, body.current_form_data)
        return result
    except Exception as e:
        import traceback
        traceback.print_exc()
        raise HTTPException(status_code=500, detail=str(e))

@app.get("/interactions")
def get_interactions():
    from database import SessionLocal
    from models import Interaction
    db = SessionLocal()
    interactions = db.query(Interaction).order_by(Interaction.id.desc()).all()
    db.close()
    return interactions

@app.get("/interactions/{hcp_name}")
def get_hcp_history(hcp_name: str):
    from database import SessionLocal
    from models import Interaction
    db = SessionLocal()
    interactions = db.query(Interaction).filter(
        Interaction.hcp_name.ilike(f"%{hcp_name}%")
    ).order_by(Interaction.id.desc()).all()
    db.close()
    return interactions

if __name__ == "__main__":
    uvicorn.run("main:app", host="0.0.0.0", port=8000, reload=True)