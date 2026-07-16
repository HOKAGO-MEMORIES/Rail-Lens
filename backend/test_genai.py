import os
import sys
from google import genai

try:
    print("GenAI version: " + genai.__version__)
    from schemas import GeminiResponseWrapper
    print("Schema loaded")
    import pydantic
    print("Pydantic version: " + pydantic.__version__)
except Exception as e:
    print(f"Error: {e}")
