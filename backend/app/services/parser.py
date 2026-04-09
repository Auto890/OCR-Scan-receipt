import json
import re
from typing import Dict, Any

def parse_ocr_response(raw_text: str) -> Dict[str, Any]:
    """
    Cleans up the raw text from Gemini to ensure valid JSON and returns dict.
    """
    # Remove markdown code formatting if the model still included it despite instructions
    cleaned_txt = raw_text.strip()
    if cleaned_txt.startswith("```json"):
        cleaned_txt = cleaned_txt[7:]
    if cleaned_txt.startswith("```"):
        cleaned_txt = cleaned_txt[3:]
    if cleaned_txt.endswith("```"):
        cleaned_txt = cleaned_txt[:-3]
    
    cleaned_txt = cleaned_txt.strip()
    
    try:
        data = json.loads(cleaned_txt)
        return data
    except json.JSONDecodeError as e:
        print(f"Failed to parse JSON: {e}")
        # Return fallback empty dict
        return {
            "vendor_name": "Unknown",
            "receipt_date": None,
            "total_amount": 0.0,
            "currency": "THB",
            "payment_method": "Unknown",
            "items": [],
            "confidence_score": 0.0
        }
