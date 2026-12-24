import plotly.graph_objects as go
from plotly.subplots import make_subplots
import plotly.express as px
import json

# 1. USE CASE DIAGRAM (Mermaid)
mermaid_usecase = '''
graph LR
    R[Researcher] --> UC1((Analyze Bridge Nodes))
    R --> UC3((Export GEPHI))
    S[Security Team] --> UC2((Detect Misinfo))
    S --> UC4((Live Dashboard))
    A[Admin] --> UC5((Research Mode))
    subgraph System ["Multi-Layer Analysis System"]
        UC1
        UC2
        UC3
        UC4
        UC5
    end
'''

# 2. CLASS DIAGRAM (Mermaid)
mermaid_class = '''
classDiagram
    class SocialPlatform {
        -name: String
        -api_url: String
        +fetchPosts()
        +getHandles()
    }
    class NetworkAnalyzer {
        -G: MultiDiGraph
        -f1_score: float
        +buildLayers()
        +detectBridges()
        +exportGEPHI()
    }
    class BridgeDetector {
        -threshold: float
        +urlMatch()
        +handleMatch()
        +semanticOverlap()
    }
    class ATProtocol {
        +getPosts()
    }
    class ActivityPub {
        +getToots()
    }
    SocialPlatform <|-- ATProtocol
    SocialPlatform <|-- ActivityPub
    NetworkAnalyzer *-- BridgeDetector
'''

# 3. SEQUENCE DIAGRAM (Mermaid)
mermaid_sequence = '''
sequenceDiagram
    participant U as User
    participant R as ReactUI
    participant F as FlaskAPI
    participant N as NetworkX
    participant A as APIs
    U->>R: analyze_research()
    R->>F: POST /analyze
    F->>A: fetch Bluesky
    A-->>F: 5000 posts
    F->>A: fetch Mastodon
    A-->>F: 5000 posts
    F->>N: build MultiGraph
    N->>N: Louvain Detection
    N-->>F: 9 Bridge Nodes
    F-->>R: JSON Network
    R-->>U: Live Canvas
'''

# 4. DEPLOYMENT DIAGRAM (Mermaid)
mermaid_deployment = '''
graph TB
    subgraph Client ["Client Browser"]
        React[React Dashboard]
    end
    subgraph Server ["Railway.app"]
        Flask[Flask API]
        DB[(PostgreSQL)]
    end
    subgraph External ["External APIs"]
        AT[AT Protocol]
        AP[ActivityPub]
    end
    React -->|HTTPS| Flask
    Flask --> AT
    Flask --> AP
    Flask --> DB
'''

def create_mermaid_diagram(code, filename):
    fig = go.Figure()
    fig.add_annotation(
        text=code,
        xref="paper", yref="paper",
        x=0.5, y=0.5, showarrow=False,
        align="center", font=dict(size=12, family="monospace"),
        bgcolor="white", bordercolor="black", borderwidth=2
    )
    fig.update_layout(
        title=dict(text=f"{filename.replace('.png', '')}", font=dict(size=16)),
        width=1000, height=600,
        paper_bgcolor='white', plot_bgcolor='white'
    )
    fig.write_image(f"output/{filename}")
    with open(f"output/{filename}.meta.json", "w") as f:
        json.dump({"caption": f"UML {filename.replace('.png', '').title()}", 
                  "description": f"Professional UML diagram for Multi-Layer Network Analysis project"}, f)

# Generate all 4 UML diagrams
create_mermaid_diagram(mermaid_usecase, "uml_usecase.png")
create_mermaid_diagram(mermaid_class, "uml_class.png")
create_mermaid_diagram(mermaid_sequence, "uml_sequence.png")
create_mermaid_diagram(mermaid_deployment, "uml_deployment.png")

print("✅ 4 UML Diagrams Generated:")
print("- uml_usecase.png")
print("- uml_class.png") 
print("- uml_sequence.png")
print("- uml_deployment.png")