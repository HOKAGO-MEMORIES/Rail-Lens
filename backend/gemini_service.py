import os
from typing import List, Optional
from pydantic import BaseModel, Field, ValidationError
from google import genai
from google.genai import types

from schemas import (
    CompleteResponse, NeedsMoreImagesResponse, UnsupportedResponse, ErrorResponse, Preference,
    Trip, Recommendation, VisibleAlternative, TransportExplanation, NeedsMoreImagesRequest,
    GeminiResponseWrapper
)
from prompt import SYSTEM_PROMPT

def analyze_images_with_gemini(
    images_data: List[bytes],
    mime_types: List[str],
    preference: Preference
):
    api_key = os.environ.get("GEMINI_API_KEY")
    model_name = os.environ.get("GEMINI_MODEL", "gemini-2.5-flash")
    
    if not api_key:
        return ErrorResponse(
            code="SERVICE_NOT_CONFIGURED",
            message="We couldn't analyze these screenshots right now. Your images were not saved. Please try again.",
            retryable=False
        )

    client = genai.Client(api_key=api_key)
    
    contents = [
        types.Part.from_bytes(data=img, mime_type=mime)
        for img, mime in zip(images_data, mime_types)
    ]
    contents.append(
        types.Part.from_text(text=f"User preference: {preference}")
    )
    
    config = types.GenerateContentConfig(
        system_instruction=SYSTEM_PROMPT,
        response_mime_type="application/json",
        response_schema=GeminiResponseWrapper,
        temperature=0.0,
    )
    
    try:
        response = client.models.generate_content(
            model=model_name,
            contents=contents,
            config=config,
        )
        
        if not response.text:
            raise ValueError("Empty response from model")
            
        wrapper = GeminiResponseWrapper.model_validate_json(response.text)
        
        if wrapper.status == "COMPLETE":
            if wrapper.recommendation is None:
                raise ValueError("recommendation is missing for COMPLETE status")
            return CompleteResponse(
                trip=wrapper.trip or Trip(),
                recommendation=wrapper.recommendation,
                visibleAlternatives=wrapper.visibleAlternatives or [],
                transportExplanations=wrapper.transportExplanations or [],
                visibleFacts=wrapper.visibleFacts or [],
                interpretation=wrapper.interpretation or [],
                needsConfirmation=wrapper.needsConfirmation or [],
                excludedBusNotice=wrapper.excludedBusNotice or False,
                disclaimer=wrapper.disclaimer or "Rail Lens explains the submitted screenshots. Check official live service information before you travel."
            )
        elif wrapper.status == "NEEDS_MORE_IMAGES":
            if wrapper.request is None:
                raise ValueError("request is missing for NEEDS_MORE_IMAGES status")
            return NeedsMoreImagesResponse(
                trip=wrapper.trip or Trip(),
                request=wrapper.request,
                visibleFacts=wrapper.visibleFacts or [],
                excludedBusNotice=wrapper.excludedBusNotice or False
            )
        elif wrapper.status == "UNSUPPORTED":
            return UnsupportedResponse(
                title=wrapper.title or "No supported rail route found",
                message=wrapper.message or "Rail Lens analyzes subway and railway options in Seoul and the surrounding area.",
                suggestion=wrapper.suggestion or "Upload a Google Maps route screen that includes a subway or railway option."
            )
        else:
            raise ValueError(f"Invalid status: {wrapper.status}")
            
    except ValidationError:
        return ErrorResponse(
            code="INVALID_MODEL_RESPONSE",
            message="We couldn't analyze these screenshots right now. Your images were not saved. Please try again.",
            retryable=True
        )
    except Exception as e:
        print(f"Exception in gemini_service: {e}")
        return ErrorResponse(
            code="ANALYSIS_FAILED",
            message="We couldn't analyze these screenshots right now. Your images were not saved. Please try again.",
            retryable=True
        )
