from sqlalchemy.orm import Session
from app.models.category import Category
from typing import List, Dict

def categorize_items(db: Session, items: List[Dict]) -> List[Dict]:
    """
    A simple rule-based classifier that assigns a category_id based on item name keywords.
    In the real world, this could call Gemini again for highly accurate categorization.
    """
    # Load all categories to memory for fast matching
    # In production, prefer caching with Redis
    categories = db.query(Category).all()
    
    # Pre-defined keyword mappings
    keyword_map = {
        "อาหารแห้ง": ["ข้าว", "แป้ง", "บะหมี่", "มาม่า", "เส้น", "น้ำตาล", "เกลือ"],
        "อาหารสด": ["หมู", "ไก่", "ปลา", "เนื้อ", "ไข่", "ผัก", "ผลไม้"],
        "เครื่องดื่ม": ["น้ำ", "นม", "ชา", "กาแฟ", "โค้ก", "เป๊ปซี่", "สไปรท์", "โซดา", "เบียร์"],
        "ของใช้ส่วนตัว": ["สบู่", "แชมพู", "ยาสีฟัน", "ครีม", "โลชั่น", "แปรงสีฟัน", "โฟม", "กระดาษทิชชู่"],
        "ของใช้ในบ้าน": ["น้ำยา", "ล้างจาน", "ซักผ้า", "ปรับผ้านุ่ม", "ไม้กวาด", "ถูพื้น"],
        "สุขภาพ/ยา": ["ยา", "พารา", "วิตามิน", "อาหารเสริม", "เวย์", "หน้ากากอนามัย"],
    }
    
    cat_name_to_id = {c.name: c.id for c in categories}
    other_cat_id = cat_name_to_id.get("อื่นๆ")

    categorized_items = []
    
    for item in items:
        name_lower = item.get("name", "").lower()
        matched_category_id = other_cat_id
        
        for cat_name, keywords in keyword_map.items():
            if any(kw in name_lower for kw in keywords):
                if cat_name in cat_name_to_id:
                    matched_category_id = cat_name_to_id[cat_name]
                    break
        
        item["category_id"] = matched_category_id
        categorized_items.append(item)
        
    return categorized_items
