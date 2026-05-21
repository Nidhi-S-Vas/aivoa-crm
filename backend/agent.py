import os
import json
from typing import TypedDict, Optional
from dotenv import load_dotenv
from langchain_groq import ChatGroq
from langchain_core.messages import HumanMessage, SystemMessage
from langgraph.graph import StateGraph, END
from database import SessionLocal
from models import Interaction
from datetime import date as date_today

load_dotenv()

llm = ChatGroq(
    api_key=os.getenv("GROQ_API_KEY"),
    model="llama-3.3-70b-versatile",
    temperature=0,
)

def tool_log_interaction(data: dict) -> dict:
    db = SessionLocal()
    try:
        interaction = Interaction(
            hcp_name=data.get("hcp_name", ""),
            interaction_type=data.get("interaction_type", "Meeting"),
            date=data.get("date", str(date_today.today())),
            time=data.get("time", ""),
            attendees=data.get("attendees", ""),
            topics_discussed=data.get("topics_discussed", ""),
            materials_shared=data.get("materials_shared", ""),
            samples_distributed=data.get("samples_distributed", ""),
            sentiment=data.get("sentiment", "Neutral"),
            outcomes=data.get("outcomes", ""),
            follow_up_actions=data.get("follow_up_actions", ""),
        )
        db.add(interaction)
        db.commit()
        db.refresh(interaction)
        return {"status": "logged", "interaction_id": interaction.id, **data}
    finally:
        db.close()


def tool_edit_interaction(data: dict) -> dict:
    db = SessionLocal()
    try:
        interaction = db.query(Interaction).order_by(Interaction.id.desc()).first()
        if not interaction:
            return {"status": "error", "message": "No interaction found to edit."}
        for field, value in data.items():
            if value and hasattr(interaction, field):
                setattr(interaction, field, value)
        db.commit()
        db.refresh(interaction)
        return {
            "status": "edited",
            "interaction_id": interaction.id,
            "hcp_name": interaction.hcp_name,
            "interaction_type": interaction.interaction_type,
            "date": interaction.date,
            "time": interaction.time,
            "attendees": interaction.attendees,
            "topics_discussed": interaction.topics_discussed,
            "materials_shared": interaction.materials_shared,
            "samples_distributed": interaction.samples_distributed,
            "sentiment": interaction.sentiment,
            "outcomes": interaction.outcomes,
            "follow_up_actions": interaction.follow_up_actions,
        }
    finally:
        db.close()


def tool_suggest_followup(hcp_name: str, sentiment: str, topics: str) -> str:
    if sentiment == "Positive":
        return (
            f"Since {hcp_name} showed a positive response:\n"
            f"• Schedule a follow-up meeting in 7 days with clinical data.\n"
            f"• Send a thank-you email with product brochures.\n"
            f"• Prepare samples for next visit based on: {topics[:80]}."
        )
    elif sentiment == "Negative":
        return (
            f"Since {hcp_name} showed concerns:\n"
            f"• Wait 2 weeks before next visit.\n"
            f"• Prepare responses to objections raised.\n"
            f"• Consult your manager for a revised strategy."
        )
    else:
        return (
            f"For a neutral interaction with {hcp_name}:\n"
            f"• Follow up in 10 days with additional product info.\n"
            f"• Share relevant case studies.\n"
            f"• Check if they have questions about: {topics[:80]}."
        )


def tool_summarize(data: dict) -> str:
    return (
        f"Interaction Summary\n\n"
        f"HCP: {data.get('hcp_name', '')}\n"
        f"Type: {data.get('interaction_type', '')}\n"
        f"Date: {data.get('date', '')}\n"
        f"Topics: {data.get('topics_discussed', '')}\n"
        f"Materials: {data.get('materials_shared', '')}\n"
        f"Sentiment: {data.get('sentiment', '')}\n"
        f"Outcomes: {data.get('outcomes', '')}\n"
        f"Follow-up: {data.get('follow_up_actions', '')}"
    )


def tool_get_history(hcp_name: str) -> str:
    db = SessionLocal()
    try:
        interactions = (
            db.query(Interaction)
            .filter(Interaction.hcp_name.ilike(f"%{hcp_name}%"))
            .order_by(Interaction.id.desc())
            .all()
        )
        if not interactions:
            return f"No previous interactions found for {hcp_name}."
        result = f"Found {len(interactions)} interaction(s) with {hcp_name}:\n\n"
        for i, rec in enumerate(interactions, 1):
            result += (
                f"{i}. Date: {rec.date} | Type: {rec.interaction_type} | Sentiment: {rec.sentiment}\n"
                f"   Topics: {rec.topics_discussed}\n"
                f"   Outcomes: {rec.outcomes}\n\n"
            )
        return result
    finally:
        db.close()


class AgentState(TypedDict):
    message: str
    current_form_data: Optional[dict]
    intent: Optional[str]
    extracted_data: Optional[dict]
    tool_result: Optional[dict]
    response: Optional[str]


def classify_intent(state: AgentState) -> AgentState:
    """Node 1: Classify what the user wants to do"""
    msg = state["message"].lower()
    if any(w in msg for w in ["previous", "history", "past", "last interaction", "last time", "last visit", "what were my"]):
        intent = "history"
    elif any(w in msg for w in ["give me a summary", "summarize this", "summary of", "generate summary", "write a summary"]):
        intent = "summarize"
    elif any(w in msg for w in ["suggest a follow", "can you suggest", "what should i do", "next step", "recommend"]):
        intent = "followup"
    elif any(w in msg for w in ["wrong", "correct", "sorry", "mistake", "should be", "was wrong", "change", "edit", "update", "fix"]):
        intent = "edit"
    else:
        intent = "log"
    return {**state, "intent": intent}


def extract_data(state: AgentState) -> AgentState:
    """Node 2: Use LLM to extract structured data from message"""
    intent = state["intent"]
    if intent in ["followup", "summarize", "history"]:
        return state

    today = str(date_today.today())

    system = f"""Extract interaction details from the rep's message and return ONLY a valid JSON object.
For 'log' intent use these exact keys:
{{"hcp_name":"","interaction_type":"Meeting","date":"{today}","time":"","attendees":"","topics_discussed":"","materials_shared":"","samples_distributed":"","sentiment":"Neutral","outcomes":"","follow_up_actions":""}}

For 'edit' intent, return ONLY the fields that need to be changed with the same keys.

Rules:
- sentiment: must be exactly "Positive", "Negative", or "Neutral"
- interaction_type: must be exactly "Meeting", "Call", "Email", or "Conference"
- today's date is {today} — always use this exact date if date is not mentioned
- do NOT guess or invent dates — use {today} as default
- Return ONLY the JSON object, no explanation, no markdown, no backticks"""

    response = llm.invoke([
        SystemMessage(content=system),
        HumanMessage(content=state["message"])
    ])

    text = response.content.strip().replace("```json", "").replace("```", "").strip()
    try:
        extracted = json.loads(text)
    except:
        extracted = {}

    if not extracted.get("date"):
        extracted["date"] = today

    return {**state, "extracted_data": extracted}


def execute_tool(state: AgentState) -> AgentState:
    """Node 3: Execute the appropriate tool"""
    intent = state["intent"]
    form = state.get("current_form_data") or {}
    data = state.get("extracted_data") or {}

    if intent == "log":
        result = tool_log_interaction(data)
        return {
            **state,
            "tool_result": result,
            "response": f"✅ Interaction with {data.get('hcp_name', '')} logged successfully! The form has been filled automatically."
        }
    elif intent == "edit":
        result = tool_edit_interaction(data)
        return {
            **state,
            "tool_result": result,
            "response": "✅ Interaction updated successfully! The form has been corrected."
        }
    elif intent == "followup":
        hcp = form.get("hcp_name", "the HCP")
        sentiment = form.get("sentiment", "Neutral")
        topics = form.get("topics_discussed", "")
        suggestion = tool_suggest_followup(hcp, sentiment, topics)
        return {**state, "tool_result": None, "response": f"💡 Follow-up suggestion:\n\n{suggestion}"}
    elif intent == "summarize":
        summary = tool_summarize(form)
        return {**state, "tool_result": None, "response": summary}
    elif intent == "history":
        msg = state["message"]
        words = msg.split()
        hcp_name = ""
        for i, word in enumerate(words):
            if word.lower() in ["dr.", "dr", "doctor"]:
                if i + 1 < len(words):
                    hcp_name = "Dr. " + words[i + 1].rstrip("?.,")
                    break
        if not hcp_name:
            hcp_name = form.get("hcp_name", "")
        history = tool_get_history(hcp_name)
        return {**state, "tool_result": None, "response": history}

    return {**state, "response": "Done."}


graph = StateGraph(AgentState)
graph.add_node("classify_intent", classify_intent)
graph.add_node("extract_data", extract_data)
graph.add_node("execute_tool", execute_tool)

graph.set_entry_point("classify_intent")
graph.add_edge("classify_intent", "extract_data")
graph.add_edge("extract_data", "execute_tool")
graph.add_edge("execute_tool", END)

compiled_graph = graph.compile()


def run_agent(message: str, interaction_id: int = None, current_form_data: dict = None) -> dict:
    result = compiled_graph.invoke({
        "message": message,
        "current_form_data": current_form_data or {},
        "intent": None,
        "extracted_data": None,
        "tool_result": None,
        "response": None,
    })
    return {
        "response": result.get("response", "Done."),
        "tool_data": result.get("tool_result"),
    }