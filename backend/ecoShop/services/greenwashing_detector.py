import os
import json
import requests


SUSPICIOUS_TERMS = [
    "eco-friendly",
    "green",
    "sustainable",
    "planet-friendly",
    "good for the planet",
    "environmentally safe",
    "all natural",
    "100% sustainable",
    "zero impact",
    "guilt-free",
]


def fallback_greenwashing_analysis(product):
    """
    Basic local fallback if API is unavailable.
    """
    text = f"{product.name} {product.description or ''}".lower()

    found_flags = []
    score = 0

    for term in SUSPICIOUS_TERMS:
        if term in text:
            found_flags.append(f"Uses vague or unsupported claim: '{term}'")
            score += 15

    if not product.certifications or product.certifications == 0:
        found_flags.append("No certification score provided to support sustainability claims.")
        score += 10

    if not product.description or len(product.description.strip()) < 40:
        found_flags.append("Product description is too short to justify sustainability claims clearly.")
        score += 10

    score = min(score, 100)

    if score >= 70:
        explanation = (
            "This product description shows a high risk of greenwashing because it uses broad sustainability language "
            "without enough specific supporting evidence."
        )
    elif score >= 40:
        explanation = (
            "This product description shows some greenwashing risk because parts of the sustainability wording are vague "
            "or not clearly supported."
        )
    else:
        explanation = (
            "This product description shows low greenwashing risk, although sustainability claims should still be supported "
            "with specific evidence where possible."
        )

    return {
        "score": score,
        "flags": found_flags,
        "explanation": explanation,
    }


def detect_greenwashing(product):
    """
    Uses an OpenAI-compatible API to analyse product copy for possible greenwashing.
    Falls back to local heuristics if unavailable.
    """
    api_key = os.getenv("OPENAI_API_KEY")

    if not api_key:
        return fallback_greenwashing_analysis(product)

    prompt = f"""
You are reviewing an ecommerce product listing for possible greenwashing.

Analyse this product and return JSON only.

Product:
- Name: {product.name}
- Description: {product.description or ""}
- Material type: {product.material_type}
- Category: {product.category.name if product.category else "Unknown"}
- Carbon footprint score: {product.carbon_footprint}
- Material sustainability score: {product.material_sustainability}
- Longevity score: {product.longevity}
- Certification score: {product.certifications}
- Eco score: {product.eco_score}
- CO2 saved: {product.co2_saved}

Task:
Evaluate whether the wording makes vague, exaggerated, unsupported, or misleading sustainability claims.

Return ONLY valid JSON in this format:
{{
  "score": 0,
  "flags": ["flag 1", "flag 2"],
  "explanation": "short explanation"
}}

Rules:
- score must be from 0 to 100
- higher score means higher greenwashing risk
- flags must be short strings
- explanation must be 2 to 4 sentences
- use British English
- do not use markdown
- if the text is specific and evidence-based, use a low score
""".strip()

    try:
        response = requests.post(
            "https://api.openai.com/v1/chat/completions",
            headers={
                "Authorization": f"Bearer {api_key}",
                "Content-Type": "application/json",
            },
            json={
                "model": os.getenv("OPENAI_MODEL", "gpt-4o-mini"),
                "messages": [
                    {
                        "role": "system",
                        "content": (
                            "You detect greenwashing in ecommerce sustainability claims and return strict JSON."
                        ),
                    },
                    {
                        "role": "user",
                        "content": prompt,
                    },
                ],
                "temperature": 0.2,
                "max_tokens": 250,
            },
            timeout=20,
        )

        response.raise_for_status()
        data = response.json()
        content = data["choices"][0]["message"]["content"].strip()

        parsed = json.loads(content)

        return {
            "score": float(parsed.get("score", 0)),
            "flags": parsed.get("flags", []),
            "explanation": parsed.get("explanation", ""),
        }

    except Exception as exc:
        print("Greenwashing detection failed:", exc)
        return fallback_greenwashing_analysis(product)
