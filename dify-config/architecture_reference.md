# Xiao Yi "End-Cloud-Brain" Architecture Reference

## Core Concept
**Router Pattern**: "Triage" user intent to specialist agents.

## Component Mapping (FastAPI -> NestJS/Dify)

| Component | User's Design (FastAPI) | Current Implementation (NestJS + Dify) |
| :--- | :--- | :--- |
| **Frontend** | WeChat Miniprogram | WeChat Miniprogram (Taro) |
| **Gateway** | FastAPI (API, Auth, State) | NestJS (API, DifySDK, VolcengineProxy) |
| **Router** | `router.py` (Code) | Dify Workflow (Question Classifier / IF-ELSE) |
| **PolicyAgent**| `agent_a.py` (RAG) | Dify LLM Node + Knowledge Retrieval |
| **CreditAgent**| `agent_b.py` (Task) | Dify Workflow Branch (Vision Node -> Code Node) |

## Reference Schemas (Logic Skeleton)

```python
# Based on provided schema.py
class AgentResponse(BaseModel):
    answer: str
    source_documents: List[str] = []
    suggested_actions: List[str] = []
```

## Workflow Design (The "5-Step Method")
1.  **Define Roles**: Policy Expert (RAG), Tool Expert (Calc/OCR).
2.  **Define Schema**: Use JSON outputs in Dify nodes.
3.  **Prompts & Tools**: Separate System Prompts for each branch.
4.  **Router Logic**: "Intent Recognition" step in Dify.
5.  **API**: NestJS exposes `POST /dify/chat` to Frontend.
