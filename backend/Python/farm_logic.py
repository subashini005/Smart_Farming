def calculate_farm_details(data):
    soil = data["soil_type"].title()
    score = 0
    positives = []
    improvements = []

    checks = [
        (5.5 <= data["ph"] <= 7.2, "Soil pH is optimal", "Adjust soil pH level to be between 5.5 and 7.2 for eggplant growth"),
        (60 <= data["nitrogen"] <= 110, "Nitrogen level good", "Nitrogen level not good for eggplant"),
        (25 <= data["phosphorus"] <= 60, "Phosphorus supports roots", "Phosphorus level not Suitable for eggplant"),
        (50 <= data["potassium"] <= 110, "Potassium supports fruit growth", "Increase potassium for better yield"),
        (700 <= data["rainfall"] <= 1050, "Rainfall adequate for eggplant growth", "Adjust irrigation to compensate for low rainfall"),
        (55 <= data["humidity"] <= 80, "Humidity favorable for eggplant", "Monitor humidity levels and use mulching to retain moisture"),
        (soil in ["Loamy", "Sandy Loam"], "Soil type ideal", "Soil type not ideal for eggplant"),
    ]

    for passed, positive, improvement in checks:
        if passed:
            score += 1
            positives.append(positive)
        else:
            improvements.append(improvement)

    suitability = round((score / len(checks)) * 100, 1)

    return {
        "crop_suitability": "Yes" if score >= 5 else "No",
        "suitability_score": f"{suitability}%",
        "positive_factors": positives,
        "problem_factors": improvements,
        "recommendations": "Maintain balance",
    }
