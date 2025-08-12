# import os
# import tempfile
# import logging

# from fastapi import FastAPI, HTTPException
# from fastapi.middleware.cors import CORSMiddleware
# from fastapi.responses import FileResponse
# from pydantic import BaseModel
# from typing import List
# import httpx
# from dotenv import load_dotenv
# from reportlab.lib.pagesizes import A4
# from reportlab.platypus import SimpleDocTemplate, Paragraph, Spacer
# from reportlab.lib.styles import getSampleStyleSheet

# # Setup logging
# logging.basicConfig(level=logging.INFO)

# # Load environment variables from .env
# load_dotenv()

# app = FastAPI()

# # Configure CORS
# app.add_middleware(
#     CORSMiddleware,
#     allow_origins=["http://localhost:8081"],  # Adjust to your frontend origin
#     allow_credentials=True,
#     allow_methods=["*"],
#     allow_headers=["*"],
# )

# GROQ_API_KEY = os.getenv("GROQ_API_KEY")
# if not GROQ_API_KEY:
#     raise RuntimeError("GROQ_API_KEY environment variable not set!")

# GROQ_MODEL = "llama3-70b-8192"

# class Technique(BaseModel):
#     id: str
#     name: str
#     tactic: str
#     description: str

# class RiskScore(BaseModel):
#     techniqueId: str
#     score: float
#     likelihood: int
#     impact: int

# class AssetData(BaseModel):
#     id: str
#     name: str
#     type: str

# class ReportRequest(BaseModel):
#     asset: AssetData
#     techniques: List[Technique]
#     riskScores: List[RiskScore]
#     averageRisk: float

# async def generate_ai_mitigation_plan(asset, techniques, riskScores, averageRisk):
#     techniques_list = "\n".join(
#         [f"- {t.name} (Tactic: {t.tactic})" for t in techniques]
#     )
#     risk_summary = f"Average Risk Score: {averageRisk}\n"
#     risk_summary += "\n".join(
#         [f"{r.techniqueId}: {r.score} (Likelihood {r.likelihood}, Impact {r.impact})" for r in riskScores]
#     )

#     prompt = f"""
# You are a cybersecurity analyst specialized in MITRE ATT&CK for ICS.
# Asset: {asset.name}
# Techniques:
# {techniques_list}
# Risk Summary:
# {risk_summary}

# Based on MITRE ATT&CK for ICS, write a detailed mitigation plan.
# Include:
# 1. Recommended mitigations
# 2. Actions required to fully address the issue
# 3. Prioritization of steps
# Provide clear, actionable steps.
# """

#     try:
#         async with httpx.AsyncClient() as client:
#             response = await client.post(
#                 "https://api.groq.com/openai/v1/chat/completions",
#                 headers={"Authorization": f"Bearer {GROQ_API_KEY}"},
#                 json={
#                     "model": GROQ_MODEL,
#                     "messages": [{"role": "user", "content": prompt}],
#                     "temperature": 0.2,
#                 },
#                 timeout=30.0,
#             )
#             response.raise_for_status()
#             data = response.json()
#             return data["choices"][0]["message"]["content"]

#     except httpx.HTTPStatusError as exc:
#         logging.error(f"GROQ API returned an error: {exc.response.status_code} - {exc.response.text}")
#         raise HTTPException(status_code=500, detail=f"GROQ API call failed: {exc.response.text}")
#     except Exception as e:
#         logging.error(f"Unexpected error when calling GROQ API: {e}")
#         raise HTTPException(status_code=500, detail="Failed to generate AI mitigation plan")

# def create_pdf_report(asset, techniques, riskScores, ai_text, filename):
#     styles = getSampleStyleSheet()
#     doc = SimpleDocTemplate(filename, pagesize=A4)
#     story = []

#     story.append(Paragraph(f"Risk Assessment Report - {asset.name}", styles["Title"]))
#     story.append(Spacer(1, 12))
#     story.append(Paragraph("Techniques Assessed:", styles["Heading2"]))
#     for t in techniques:
#         story.append(Paragraph(f"- {t.name} (Tactic: {t.tactic})", styles["Normal"]))

#     story.append(Spacer(1, 12))
#     story.append(Paragraph("Risk Scores:", styles["Heading2"]))
#     for r in riskScores:
#         story.append(Paragraph(f"{r.techniqueId}: {r.score} (Likelihood {r.likelihood}, Impact {r.impact})", styles["Normal"]))

#     story.append(Spacer(1, 12))
#     story.append(Paragraph("AI-Generated Mitigation Plan", styles["Heading2"]))
#     for line in ai_text.split("\n"):
#         story.append(Paragraph(line.strip(), styles["Normal"]))

#     doc.build(story)
#     return filename

# @app.post("/generate-pdf-report")
# async def generate_pdf_report(request: ReportRequest):
#     ai_text = await generate_ai_mitigation_plan(
#         request.asset, request.techniques, request.riskScores, request.averageRisk
#     )
    
#     # Create a temp file for PDF in a cross-platform way
#     with tempfile.NamedTemporaryFile(delete=False, suffix=".pdf") as tmpfile:
#         pdf_path = tmpfile.name

#     create_pdf_report(request.asset, request.techniques, request.riskScores, ai_text, pdf_path)
#     logging.info(f"PDF generated at {pdf_path}")

#     return FileResponse(pdf_path, filename=os.path.basename(pdf_path), media_type="application/pdf")

# @app.post("/generate-mitigation-plan")
# async def generate_mitigation_plan_endpoint(request: ReportRequest):
#     ai_text = await generate_ai_mitigation_plan(
#         request.asset, request.techniques, request.riskScores, request.averageRisk
#     )
#     return {"ai_plan_text": ai_text}



import os
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import FileResponse
from pydantic import BaseModel
from typing import List
import httpx
from dotenv import load_dotenv
from reportlab.lib.pagesizes import A4
from reportlab.platypus import SimpleDocTemplate, Paragraph, Spacer
from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle
from reportlab.lib.enums import TA_JUSTIFY

# Load environment variables from .env
load_dotenv()

app = FastAPI()

# Configure CORS to allow your frontend origin
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:8081"],  # Adjust if frontend runs elsewhere
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

GROQ_API_KEY = os.getenv("GROQ_API_KEY")
if not GROQ_API_KEY:
    raise RuntimeError("GROQ_API_KEY environment variable not set!")

GROQ_MODEL = "llama3-70b-8192"

class Technique(BaseModel):
    id: str
    name: str
    tactic: str
    description: str

class RiskScore(BaseModel):
    techniqueId: str
    score: float
    likelihood: int
    impact: int

class AssetData(BaseModel):
    id: str
    name: str
    type: str

class ReportRequest(BaseModel):
    asset: AssetData
    techniques: List[Technique]
    riskScores: List[RiskScore]
    averageRisk: float

async def generate_ai_mitigation_plan(asset, techniques, riskScores, averageRisk):
    techniques_list = "\n".join(
        [f"- {t.name} (Tactic: {t.tactic})" for t in techniques]
    )
    risk_summary = f"Average Risk Score: {averageRisk}\n"
    risk_summary += "\n".join(
        [f"{r.techniqueId}: {r.score} (Likelihood {r.likelihood}, Impact {r.impact})" for r in riskScores]
    )

    prompt = f"""
You are a cybersecurity analyst specialized in MITRE ATT&CK for ICS.
Asset: {asset.name}
Techniques:
{techniques_list}
Risk Summary:
{risk_summary}

Based on MITRE ATT&CK for ICS, write a detailed mitigation plan.
Include:
1. Recommended mitigations
2. Actions required to fully address the issue
3. Prioritization of steps
Provide clear, actionable steps.
"""

    async with httpx.AsyncClient() as client:
        response = await client.post(
            "https://api.groq.com/openai/v1/chat/completions",
            headers={"Authorization": f"Bearer {GROQ_API_KEY}"},
            json={
                "model": GROQ_MODEL,
                "messages": [{"role": "user", "content": prompt}],
                "temperature": 0.2,
            },
            timeout=30.0,
        )
        if response.status_code != 200:
            detail = f"GROQ API call failed with status {response.status_code}"
            try:
                detail += f": {response.json()}"
            except Exception:
                pass
            raise HTTPException(status_code=500, detail=detail)

        data = response.json()
        return data["choices"][0]["message"]["content"]

def create_pdf_report(asset, techniques, riskScores, ai_text, filename):
    styles = getSampleStyleSheet()

    title_style = styles["Title"]
    heading_style = styles["Heading2"]
    normal_style = styles["Normal"]
    
    justified_style = ParagraphStyle(
        name="Justify",
        parent=normal_style,
        alignment=TA_JUSTIFY,
        spaceAfter=12,
    )
    
    bullet_style = ParagraphStyle(
        name="Bullet",
        parent=normal_style,
        leftIndent=20,
        spaceAfter=6,
    )
    
    doc = SimpleDocTemplate(filename, pagesize=A4)
    story = []
    
    # Title
    story.append(Paragraph(f"Risk Assessment Report - {asset.name}", title_style))
    story.append(Spacer(1, 12))
    
    # Techniques Section
    story.append(Paragraph("Techniques Assessed:", heading_style))
    for t in techniques:
        story.append(Paragraph(f"- {t.name} (Tactic: {t.tactic})", bullet_style))
    story.append(Spacer(1, 12))
    
    # Risk Scores Section
    story.append(Paragraph("Risk Scores:", heading_style))
    for r in riskScores:
        story.append(
            Paragraph(
                f"{r.techniqueId}: {r.score} (Likelihood {r.likelihood}, Impact {r.impact})",
                bullet_style,
            )
        )
    story.append(Spacer(1, 12))
    
    # AI Generated Mitigation Plan Section
    story.append(Paragraph("AI-Generated Mitigation Plan", heading_style))
    
    # Format AI text nicely
    lines = ai_text.split("\n")
    for line in lines:
        stripped = line.strip()
        if not stripped:
            story.append(Spacer(1, 6))
            continue
        # Simple detection of bullet or numbered list items
        if stripped.startswith(("-", "*")) or (
            len(stripped) > 2 and stripped[0:2].isdigit() and (stripped[2] == "." or (len(stripped) > 3 and stripped[3] == "."))
        ):
            story.append(Paragraph(stripped, bullet_style))
        else:
            story.append(Paragraph(stripped, justified_style))
    
    doc.build(story)
    return filename

@app.post("/generate-pdf-report")
async def generate_pdf_report(request: ReportRequest):
    ai_text = await generate_ai_mitigation_plan(
        request.asset, request.techniques, request.riskScores, request.averageRisk
    )
    
    # Use a temp file in a cross-platform safe way
    import tempfile
    with tempfile.NamedTemporaryFile(delete=False, suffix=".pdf") as tmpfile:
        pdf_path = tmpfile.name
    
    create_pdf_report(request.asset, request.techniques, request.riskScores, ai_text, pdf_path)
    
    return FileResponse(pdf_path, filename=os.path.basename(pdf_path), media_type="application/pdf")

@app.post("/generate-mitigation-plan")
async def generate_mitigation_plan_endpoint(request: ReportRequest):
    ai_text = await generate_ai_mitigation_plan(
        request.asset, request.techniques, request.riskScores, request.averageRisk
    )
    return {"ai_plan_text": ai_text}
