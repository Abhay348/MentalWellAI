"""Rule-based, supportive, non-medical recommendation engine."""
from app.config import DISCLAIMER, SUPPORT_MESSAGE


def _rec(area, title, text):
    return {"area": area, "title": title, "text": text}


def build_guidance(x: dict, factors: list) -> dict:
    """x = raw assessment inputs. Returns positives, attention areas and optional suggestions."""
    positives, attention, recs = [], [], []

    sh, sq = x["sleep_hours"], x["sleep_quality"]
    if sh < 7 or sq <= 4:
        attention.append("Sleep")
        recs.append(_rec("Sleep", "Try a gentle, consistent sleep routine",
                         "Going to bed and waking up at similar times, and winding down away from "
                         "screens for a while before bed, helps many people feel more rested."))
    elif sh > 9:
        attention.append("Sleep")
        recs.append(_rec("Sleep", "Look at your sleep rhythm",
                         "Sleeping a lot more than usual can have many causes. A regular schedule "
                         "and some morning daylight might help you feel more energised."))
    elif sq >= 7:
        positives.append("Good sleep quality and duration")

    if x["stress_level"] >= 7:
        attention.append("Stress")
        recs.append(_rec("Stress", "Make room for small relaxation breaks",
                         "A few minutes of slow breathing, stretching, a short walk or music between "
                         "tasks can ease tension. Pick whatever feels comfortable to you."))
    elif x["stress_level"] <= 3:
        positives.append("Low perceived stress")

    if x["workload"] >= 8 or x["work_life_balance"] <= 4:
        attention.append("Workload and balance")
        recs.append(_rec("Balance", "Protect some time that is just for you",
                         "If you can, plan short breaks and set a clear end to your work or study day. "
                         "Breaking big tasks into smaller steps can make them feel lighter."))
    elif x["work_life_balance"] >= 7:
        positives.append("Healthy work/study-life balance")

    if x["physical_activity"] < 20:
        attention.append("Physical activity")
        recs.append(_rec("Activity", "Add comfortable movement to your day",
                         "Gentle movement such as a short walk, stretching or dancing to a song can "
                         "fit into a busy day. Start at whatever level feels easy."))
    elif x["physical_activity"] >= 30:
        positives.append("Regular physical activity")

    if x["screen_time"] >= 8:
        attention.append("Screen time")
        recs.append(_rec("Screen time", "Take regular screen breaks",
                         "Looking away from the screen every so often, standing up, or having a "
                         "screen-free meal can give your eyes and mind a rest."))
    elif x["screen_time"] <= 4:
        positives.append("Moderate screen time")

    if x["social_interaction"] <= 2:
        attention.append("Social connection")
        recs.append(_rec("Social", "Consider connecting with someone you trust",
                         "A message, call or short meet-up with a friend or family member can be a "
                         "nice way to feel more connected. Only do what feels right for you."))
    elif x["social_interaction"] >= 4:
        positives.append("Regular social connection")

    if x["relaxation_frequency"] <= 1:
        attention.append("Relaxation")
        recs.append(_rec("Relaxation", "Explore a relaxing hobby",
                         "Reading, drawing, gardening, music or quiet time outdoors are simple ways "
                         "some people recharge. Try one and see how it feels."))
    elif x["relaxation_frequency"] >= 3:
        positives.append("Regular relaxation time")

    if x["mood_score"] >= 7:
        positives.append("Positive self-reported mood")
    elif x["mood_score"] <= 4:
        attention.append("Mood")
        recs.append(_rec("Mood", "Be kind to yourself and talk to someone",
                         "Everyone has low days. Sharing how you feel with someone you trust can help. "
                         "If low mood lasts, a counsellor or doctor can offer proper support."))

    water = x.get("water_intake")
    if water is not None:
        if water < 1.5:
            attention.append("Hydration")
            recs.append(_rec("Hydration", "Keep a water bottle nearby",
                             "Sipping water through the day is an easy habit to build."))
        elif water >= 2:
            positives.append("Good hydration")

    if not recs:
        recs.append(_rec("General", "Keep up your routines",
                         "Your answers show a fairly balanced pattern. Keep doing what works for you."))

    top_up = [f for f in factors if f["impact"] >= 1.0][:3]
    top_down = [f for f in factors if f["impact"] <= -1.0][:3]
    return {"positives": positives, "attention": attention, "recommendations": recs,
            "top_positive_factors": top_up, "top_negative_factors": top_down,
            "support_message": SUPPORT_MESSAGE}
