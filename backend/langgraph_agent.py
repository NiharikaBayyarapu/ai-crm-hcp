from langgraph.graph import StateGraph

# Define state
class State(dict):
    pass

# Tool 1: Log Interaction
def log_interaction(state):
    text = state["input"]
    
    return {
        "doctor": "Dr Extracted",
        "hospital": "Hospital Extracted",
        "notes": text,
    }

# Tool 2: Edit Interaction
def edit_interaction(state):
    return {
        "edited": True
    }

# Tool 3: Summary Tool
def generate_summary(state):
    return {
        "summary": f"Interaction with {state.get('doctor')} at {state.get('hospital')}"
    }

# Tool 4: Suggestion Tool
def suggest_followup(state):
    return {
        "suggestion": "Follow up in 2 weeks"
    }

# Tool 5: Fetch Tool
def fetch_interactions(state):
    return {
        "data": []
    }

# Create graph
builder = StateGraph(State)

builder.add_node("log", log_interaction)
builder.add_node("edit", edit_interaction)
builder.add_node("summary", generate_summary)
builder.add_node("suggest", suggest_followup)
builder.add_node("fetch", fetch_interactions)

# Define flow
builder.set_entry_point("log")
builder.add_edge("log", "summary")
builder.add_edge("summary", "suggest")

graph = builder.compile()

# Run example
if __name__ == "__main__":
    result = graph.invoke({"input": "Met Dr Sharma at Apollo"})
    print(result)