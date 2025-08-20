from fastapi import FastAPI, UploadFile, File, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from langchain_community.chat_models import ChatOpenAI
import PyPDF2
from dotenv import load_dotenv
import os

# Load environment variables from .env
load_dotenv()

OPENAI_API_KEY = os.getenv("OPENAI_API_KEY")
if not OPENAI_API_KEY:
    raise ValueError("OPENAI_API_KEY not found in .env file")
os.environ["OPENAI_API_KEY"] = OPENAI_API_KEY

app = FastAPI()

app = FastAPI()

# CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000", "http://127.0.0.1:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Root route
@app.get("/")
def root():
    return {"message": "AI Career Advisor Backend running!"}

# Career advice endpoint
@app.post("/career-advice")
async def career_advice(resume: UploadFile = File(...)):

    # Check if uploaded file is a PDF
    if resume.content_type != "application/pdf":
        raise HTTPException(status_code=400, detail="File must be a PDF resume or CV.")

    # Read PDF content
    try:
        pdf_reader = PyPDF2.PdfReader(resume.file)
        resume_text = ""
        for page in pdf_reader.pages:
            text = page.extract_text()
            if text:
                resume_text += text + "\n"

        if not resume_text.strip():
            raise HTTPException(status_code=400, detail="Uploaded PDF does not contain readable text. Please upload a valid resume.")
    except Exception as e:
        raise HTTPException(status_code=400, detail=f"Error reading PDF: {str(e)}")

    # Prepare prompt
    prompt = f"""
    You are an expert career advisor.
    At first greet the user with his/her full name and explain that you will analyze their resume to provide career advice.
    Then, analyze the resume text provided and give detailed advice on:

    1. Recommended job roles based on the resume content
    2. Skills the user should learn to improve their career prospects
    3. Suggested career path or next steps for the user

    Use a friendly and professional tone. Provide actionable insights.

    Example format:
    - Recommended Job Roles: [List of roles]
    - Skills to Learn: [List of skills]
    - Suggested Career Path: [Description of career path]
    - Recommended Companies: [List of 5–10 companies in the candidate's country relevant to their skills]


    (No need Warm regards, at bottom)

    Resume:
    {resume_text}
    """

    llm = ChatOpenAI(model_name="gpt-3.5-turbo", temperature=0.7)
    advice = llm.predict(prompt)

    return {"result": advice}
