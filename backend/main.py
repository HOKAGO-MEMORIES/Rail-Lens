from fastapi import FastAPI, UploadFile, Form, File, Request
from fastapi.responses import JSONResponse, FileResponse
from fastapi.staticfiles import StaticFiles
from fastapi.exceptions import RequestValidationError
from typing import List
import os

# Load .env manually if it exists in parent directories
env_path = os.path.join(os.path.dirname(__file__), "..", ".env")
if os.path.exists(env_path):
    with open(env_path, "r", encoding="utf-8") as f:
        for line in f:
            line = line.strip()
            if line and not line.startswith("#") and "=" in line:
                key, val = line.split("=", 1)
                os.environ[key.strip()] = val.strip()

from schemas import ErrorResponse
from gemini_service import analyze_images_with_gemini

app = FastAPI(title="Rail Lens API")

@app.get("/api/health")
def health_check():
    return {"status": "ok"}

@app.post("/api/analyze")
async def analyze(
    images: List[UploadFile] = File(...),
    preference: str = Form(...)
):
    valid_preferences = ["EASIEST", "SUBWAY_ONLY", "NO_SEPARATE_TICKET", "FASTEST_VISIBLE"]
    
    if preference not in valid_preferences:
        err = ErrorResponse(
            code="INVALID_PREFERENCE",
            message="We couldn't analyze these screenshots right now. Your images were not saved. Please try again.",
            retryable=False
        )
        return JSONResponse(status_code=400, content=err.model_dump())
        
    if not (1 <= len(images) <= 3):
        err = ErrorResponse(
            code="INVALID_FILE_COUNT",
            message="We couldn't analyze these screenshots right now. Your images were not saved. Please try again.",
            retryable=False
        )
        return JSONResponse(status_code=400, content=err.model_dump())
        
    images_data = []
    mime_types = []
    
    for img in images:
        if img.content_type not in ["image/png", "image/jpeg", "image/webp"]:
            err = ErrorResponse(
                code="INVALID_FILE_TYPE",
                message="We couldn't analyze these screenshots right now. Your images were not saved. Please try again.",
                retryable=False
            )
            return JSONResponse(status_code=400, content=err.model_dump())
            
        data = await img.read()
        if len(data) > 5 * 1024 * 1024:
            err = ErrorResponse(
                code="FILE_TOO_LARGE",
                message="We couldn't analyze these screenshots right now. Your images were not saved. Please try again.",
                retryable=False
            )
            return JSONResponse(status_code=400, content=err.model_dump())
            
        images_data.append(data)
        mime_types.append(img.content_type)
        
    try:
        response_model = analyze_images_with_gemini(images_data, mime_types, preference)
        if isinstance(response_model, ErrorResponse):
            status_code = 502 if response_model.code in ["INVALID_MODEL_RESPONSE", "ANALYSIS_FAILED"] else 500
            if response_model.code == "SERVICE_NOT_CONFIGURED":
                status_code = 500
            return JSONResponse(status_code=status_code, content=response_model.model_dump())
            
        return JSONResponse(status_code=200, content=response_model.model_dump())
    except Exception as e:
        print(f"Exception in main: {e}")
        err = ErrorResponse(
            code="ANALYSIS_FAILED",
            message="We couldn't analyze these screenshots right now. Your images were not saved. Please try again.",
            retryable=True
        )
        return JSONResponse(status_code=500, content=err.model_dump())

@app.exception_handler(RequestValidationError)
async def validation_exception_handler(request: Request, exc: RequestValidationError):
    err = ErrorResponse(
        code="ANALYSIS_FAILED",
        message="We couldn't analyze these screenshots right now. Your images were not saved. Please try again.",
        retryable=False
    )
    return JSONResponse(status_code=400, content=err.model_dump())

# Serve static files and SPA fallback
frontend_dir = os.path.join(os.path.dirname(__file__), "..", "frontend", "dist")

if os.path.isdir(frontend_dir):
    # Serve assets directory if it exists
    assets_dir = os.path.join(frontend_dir, "assets")
    if os.path.isdir(assets_dir):
        app.mount("/assets", StaticFiles(directory=assets_dir), name="assets")
        
    @app.get("/{full_path:path}")
    async def serve_frontend_fallback(full_path: str):
        file_path = os.path.join(frontend_dir, full_path)
        if os.path.isfile(file_path):
            return FileResponse(file_path)
        return FileResponse(os.path.join(frontend_dir, "index.html"))
else:
    @app.get("/{full_path:path}")
    async def fallback(full_path: str):
        return {"message": "Frontend not built yet. Run `npm run build` in frontend directory."}
