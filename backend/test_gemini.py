from pydantic import BaseModel
from google.genai import types

class MySchema(BaseModel):
    name: str

config = types.GenerateContentConfig(
    response_schema=MySchema,
    response_mime_type="application/json"
)
print("OK")
