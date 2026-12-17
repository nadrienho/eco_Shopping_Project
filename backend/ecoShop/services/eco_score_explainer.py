# ecoShop/services/eco_score_explainer.py

import os
import requests


def build_fallback_explanation(product):
    """
    Used when the language model API is unavailable.
    Keeps your app working even if the external service fails.
    """
    eco_score = product.eco_score

    if eco_score >= 80:
        rating_text = "This product has a strong EcoScore"
    elif eco_score >= 60:
        rating_text = "This product has a moderate EcoScore"
    elif eco_score >= 40:
        rating_text = "This product has a fair EcoScore"
    else:
        rating_text = "This product has a low EcoScore"

    return (
        f"{rating_text} of {eco_score}/100. "
        f"The score is influenced by its carbon footprint score of "
        f"{product.carbon_footprint}/100, material sustainability score of "
        f"{product.material_sustainability}/100, longevity score of "
        f"{product.longevity}/100, and certification score of "
        f"{product.certifications}/100. "
        f"Its estimated actual CO₂ impact is {product.actual_co2:.2f} kg, "
        f"with approximately {product.co2_saved:.2f} kg CO₂ saved compared with the baseline."
    )


def generate_eco_score_explanation(product):
    """
    Generates a customer-friendly EcoScore explanation.
    Uses OpenAI-compatible chat completions.
    Falls back to a local explanation if API settings are missing or the call fails.
    """
    api_key = os.getenv("OPENAI_API_KEY")

    if not api_key:
        return build_fallback_explanation(product)

    prompt = f"""
Write a short, clear, customer-friendly explanation of this product's EcoScore.

Product:
- Name: {product.name}
- Category: {product.category.name if product.category else "Unknown"}
- EcoScore: {product.eco_score}/100
- Carbon footprint score: {product.carbon_footprint}/100
- Material sustainability score: {product.material_sustainability}/100
- Longevity score: {product.longevity}/100
- Certification score: {product.certifications}/100
- Material type: {product.material_type}
- Weight: {product.weight} kg
- Transport mode: {product.transport_mode}
- Transport distance: {product.transport_distance} km
- Energy usage: {product.energy_usage} kWh
- Grid intensity: {product.grid_intensity} kg CO2 per kWh
- Baseline CO2: {product.co2_baseline:.2f} kg
- Actual CO2: {product.actual_co2:.2f} kg
- CO2 saved: {product.co2_saved:.2f} kg

Requirements:
- Use British English.
- Write 2 to 4 sentences.
- Avoid technical jargon.
- Do not overclaim.
- Mention the strongest positive factor.
- Mention one possible improvement if relevant.
- Do not use markdown.
""".strip()
    print("Calling OpenAI API for EcoScore explanation...")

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
                            "You explain sustainability scores clearly and honestly "
                            "for ecommerce customers."
                        ),
                    },
                    {
                        "role": "user",
                        "content": prompt,
                    },
                ],
                "temperature": 0.4,
                "max_tokens": 180,
            },
            timeout=15,
        )

        response.raise_for_status()
        data = response.json()

        explanation = data["choices"][0]["message"]["content"].strip()

        if not explanation:
            return build_fallback_explanation(product)

        return explanation

    except Exception as exc:
        print("EcoScore explanation generation failed:", exc)
        return build_fallback_explanation(product)
