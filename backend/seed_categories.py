from app.db.database import SessionLocal, engine
from app.models.category import Category
from app.models import Base

# Ensure tables exist
Base.metadata.create_all(bind=engine)

def seed_categories():
    db = SessionLocal()
    
    # Check if already seeded
    if db.query(Category).first():
        print("Categories already exist. Skipping seeding.")
        db.close()
        return

    categories = [
        {"name": "อาหารแห้ง", "icon": "🍚", "color": "#FCD34D"},
        {"name": "อาหารสด", "icon": "🥩", "color": "#FCA5A5"},
        {"name": "เครื่องดื่ม", "icon": "🥤", "color": "#93C5FD"},
        {"name": "ของใช้ส่วนตัว", "icon": "🧴", "color": "#C4B5FD"},
        {"name": "ของใช้ในบ้าน", "icon": "🏠", "color": "#86EFAC"},
        {"name": "สุขภาพ/ยา", "icon": "💊", "color": "#F9A8D4"},
        {"name": "อาหาร (ร้านค้า)", "icon": "🍔", "color": "#FDBA74"},
        {"name": "อื่นๆ", "icon": "📦", "color": "#D1D5DB"}
    ]

    for cat in categories:
        db.add(Category(**cat))
    
    db.commit()
    print("Seeded 8 initial categories successfully.")
    db.close()

if __name__ == "__main__":
    seed_categories()
