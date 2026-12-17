"""Afrikaans translations of generated alert text. Preserve measurements and times."""

TERMS = {
    "New satellite heat inside the saved property boundary.": "Nuwe satellietwarmte binne die eiendomsgrens.",
    "New satellite heat within": "Nuwe satellietwarmte binne",
    "New satellite heat at": "Nuwe satellietwarmte op",
    "Repeated satellite heat near": "Herhaalde satellietwarmte naby",
    "new heat observation(s). Nearest": "nuwe hittewaarneming(s). Naaste",
    "Fire unconfirmed.": "Brand onbevestig.",
    "Possible smoke": "Moontlike rook",
    "heat ": "hitte ",
    "Wind from": "Wind vanaf",
    " aligns ": " stem ooreen ",
    "Exposure unverified.": "Blootstelling onbevestig.",
    "Forecast wind turns towards this place at": "Die voorspelde wind draai na hierdie plek om",
    "Forecast alignment has begun for": "Voorspelde windbelyning het begin vir",
    "observation(s).": "waarneming(s).",
    "Household PM2.5 measured": "Huishoudelike PM2.5 gemeet",
    "Indoor PM2.5 measured": "Binnenshuise PM2.5 gemeet",
    "Regional PM2.5 forecast reaches": "Voorspelde streeks-PM2.5 bereik",
    "within six hours.": "binne ses uur.",
    "Source unknown.": "Bron onbekend.",
    "Morning briefing": "Oggendverslag",
    "satellite observations in 24 h.": "satellietwaarnemings in 24 uur.",
    "Forecast high": "Voorspelde maksimum",
    "humidity low": "minimum humiditeit",
    "gusts": "rukwinde",
    "Possible wind alignment": "Moontlike windbelyning",
    "matches.": "ooreenkomste.",
    "Heat unconfirmed.": "Hitte onbevestig.",
    "Missing or delayed": "Ontbreek of vertraag",
    "Data unavailable or delayed": "Data nie beskikbaar nie of vertraag",
    "Data available again": "Data weer beskikbaar",
    "Heat, low humidity and rukwinde meet your thresholds today. Personal weather watch only.": "Hitte, lae humiditeit en rukwinde bereik vandag jou persoonlike weergrense.",
    "Earlier alert unacknowledged. Check the dashboard for current conditions.": "Vorige kennisgewing is nie erken nie. Kyk op die paneel vir huidige toestande.",
    "Test notification · no incident reported by this test.": "Toetskennisgewing · geen voorval word deur hierdie toets aangemeld nie.",
    "Elevated regional particles": "Hoë streekspartikels",
    "Elevated household PM2.5": "Hoë huishoudelike PM2.5",
    "Heat observed in the last 24 h": "Hitte in die afgelope 24 uur waargeneem",
    "Provider delayed": "Bron vertraag",
    "Personal weather thresholds met": "Persoonlike weergrense bereik",
    "Indoor PM2.5 elevated": "Hoë binnenshuise PM2.5",
    "Providers available": "Bronne beskikbaar",
    "Earlier hitte observation in a monitored zone": "Vroeëre hittewaarneming binne ’n sone",
    " at ": " om ",
}


def translate(message):
    for en, af in TERMS.items():
        message = message.replace(en, af)
    return message
