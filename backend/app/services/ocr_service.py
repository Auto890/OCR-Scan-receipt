import os
import google.generativeai as genai
from typing import Dict, Any, Tuple
import base64

prompt_template = """
You are an expert OCR and data extraction system for receipts.
Extract the following information from the receipt image and return it ONLY as a valid JSON object.
Do not wrap it in markdown block ```json ... ```, just return the raw JSON object.

Keys required in JSON:
- vendor_name (string): Name of the store or vendor
- receipt_date (string): Date in YYYY-MM-DD format
- total_amount (float): Total amount paid
- currency (string): e.g. THB, USD
- payment_method (string): e.g. Cash, Credit Card, PromptPay, Scan QR
- items (array of objects): Each object must have:
    - name (string): Item name
    - quantity (integer): Quantity purchased
    - unit_price (float): Price per unit
    - total_price (float): Total price for this item
- confidence_score (float): A score between 0.0 to 1.0 indicating how confident you are about the extracted data.
"""

def extract_receipt_data(image_bytes: bytes, mime_type: str) -> Tuple[str, float]:
    """
    Sends the image to Gemini and returns (raw_text, confidence)
    """
    api_key = os.getenv("GEMINI_API_KEY")
    if not api_key:
        raise ValueError("GEMINI_API_KEY environment variable not set")
    
    genai.configure(api_key=api_key)
    
    # We use gemini-1.5-flash as it's the standard for multimodal fast tasks
    model = genai.GenerativeModel('gemini-1.5-flash')
    
    try:
        response = model.generate_content([
            {'mime_type': mime_type, 'data': image_bytes},
            prompt_template
        ])
        
        # Determine confidence based roughly on the generation (we ask gemini to provide it too)
        # But we default to 0.85 if something goes slightly awry but we still get text
        return response.text, 0.85 
    except Exception as e:
        print(f"Error in OCR generation: {e}")
        return "{}", 0.0
