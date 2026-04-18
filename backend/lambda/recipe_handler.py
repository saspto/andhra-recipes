"""
Andhra Recipes Lambda Handler
FedRAMP Low compliant - uses Bedrock (Amazon Nova) in us-east-1
"""
import json
import os
import re
import boto3
from botocore.exceptions import ClientError

bedrock = boto3.client("bedrock-runtime", region_name=os.environ.get("AWS_REGION", "us-east-1"))
MODEL_ID = os.environ.get("BEDROCK_MODEL_ID", "amazon.nova-lite-v1:0")

CORS_HEADERS = {
    "Access-Control-Allow-Origin": os.environ.get("ALLOWED_ORIGIN", "*"),
    "Access-Control-Allow-Headers": "Content-Type",
    "Access-Control-Allow-Methods": "POST, OPTIONS",
    "Content-Type": "application/json",
}

SYSTEM_PROMPT = """You are an expert Andhra Pradesh cuisine chef and culinary historian.
You ONLY provide recipes for authentic Andhra-style dishes.
When asked for a recipe, respond with ONLY a valid JSON object matching this schema exactly:
{
  "name": "English dish name",
  "telugu_name": "Telugu dish name in Telugu script",
  "description": "2-sentence authentic description",
  "servings": "e.g. 4 people",
  "prep_time": "e.g. 20 mins",
  "cook_time": "e.g. 40 mins",
  "spice_level": "mild|medium|hot|very hot",
  "category": "e.g. Main Course|Breakfast|Dessert|Snack|Rice|Dal|Chutney",
  "ingredients": [{"item": "ingredient name", "quantity": "amount"}],
  "instructions": ["step 1 detailed description", "step 2..."],
  "tips": ["tip 1", "tip 2"],
  "regional_note": "historical or regional context about this dish in Andhra"
}
Use authentic Andhra spices: red chillies, tamarind, curry leaves, mustard seeds, fenugreek.
If asked in Telugu language mode, provide name and description in Telugu script.
Do NOT include markdown, code fences, or any text outside the JSON."""


def build_prompt(query: str, language: str) -> str:
    lang_instruction = (
        "Respond with the recipe. The description field should be in Telugu script."
        if language == "telugu"
        else "Respond with the recipe in English."
    )
    return (
        f"Provide an authentic Andhra-style recipe for: {query}\n"
        f"{lang_instruction}\n"
        "Return ONLY the JSON object, nothing else."
    )


def invoke_bedrock(query: str, language: str) -> dict:
    prompt = build_prompt(query, language)
    # Amazon Nova Converse API format
    body = json.dumps({
        "system": [{"text": SYSTEM_PROMPT}],
        "messages": [{"role": "user", "content": [{"text": prompt}]}],
        "inferenceConfig": {"maxTokens": 2048, "temperature": 0.3},
    })
    response = bedrock.invoke_model(modelId=MODEL_ID, body=body)
    raw = json.loads(response["body"].read())
    text = raw["output"]["message"]["content"][0]["text"].strip()

    # Strip any accidental markdown fences
    text = re.sub(r"^```(?:json)?\s*", "", text)
    text = re.sub(r"\s*```$", "", text)
    return json.loads(text)


def lambda_handler(event, context):
    # Handle preflight
    if event.get("httpMethod") == "OPTIONS":
        return {"statusCode": 200, "headers": CORS_HEADERS, "body": ""}

    try:
        body = json.loads(event.get("body") or "{}")
        query = (body.get("query") or "").strip()
        language = body.get("language", "english").strip().lower()

        if not query:
            return _error(400, "query field is required")
        if len(query) > 200:
            return _error(400, "query too long")
        if language not in ("english", "telugu"):
            language = "english"

        recipe = invoke_bedrock(query, language)
        return {
            "statusCode": 200,
            "headers": CORS_HEADERS,
            "body": json.dumps(recipe, ensure_ascii=False),
        }

    except ClientError as e:
        code = e.response["Error"]["Code"]
        if code in ("ThrottlingException", "ServiceUnavailableException"):
            return _error(429, "Service busy, please retry")
        return _error(502, "AI service error")
    except json.JSONDecodeError:
        return _error(502, "Failed to parse recipe response")
    except Exception as e:
        print(f"Unhandled error: {e}")
        return _error(500, "Internal server error")


def _error(status: int, msg: str) -> dict:
    return {
        "statusCode": status,
        "headers": CORS_HEADERS,
        "body": json.dumps({"error": msg}),
    }
