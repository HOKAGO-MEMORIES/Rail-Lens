from schemas import TransportCategory, TicketRequirement
from typing import Tuple

def get_transport_info(label: str) -> Tuple[TransportCategory, TicketRequirement]:
    label_lower = label.lower()
    
    # Check explicit high speed rail
    if "ktx" in label_lower or "srt" in label_lower:
        return ("HIGH_SPEED_RAIL", "SEPARATE_TICKET_REQUIRED")
        
    # Check explicit intercity rail
    if any(x in label_lower for x in ["itx", "mugunghwa", "saemaeul"]):
        return ("INTERCITY_RAIL", "SEPARATE_TICKET_REQUIRED")
        
    # Check explicit metropolitan subway line (very basic heuristic)
    if "line" in label_lower and any(char.isdigit() for char in label_lower):
        return ("METROPOLITAN_SUBWAY", "TRANSIT_CARD_GENERALLY_ACCEPTED")
        
    # Check unspecified railway lines
    if any(x in label_lower for x in ["gyeongbu", "janghang", "jeolla", "경부", "장항", "전라"]):
        return ("RAILWAY_UNSPECIFIED", "NEEDS_CONFIRMATION")
        
    return ("UNKNOWN", "NEEDS_CONFIRMATION")
