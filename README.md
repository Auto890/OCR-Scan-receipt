# 🧾 OCR Scan receipt — ระบบสแกนใบเสร็จและแยกหมวดหมู่สินค้าอัตโนมัติ

[![Python](https://img.shields.io/badge/Python-3.11+-3776AB?style=flat-square&logo=python&logoColor=white)](https://python.org)
[![FastAPI](https://img.shields.io/badge/FastAPI-0.110+-009688?style=flat-square&logo=fastapi&logoColor=white)](https://fastapi.tiangolo.com)
[![Next.js](https://img.shields.io/badge/Next.js-14+-000000?style=flat-square&logo=next.js&logoColor=white)](https://nextjs.org)
[![PostgreSQL](https://img.shields.io/badge/PostgreSQL-16+-4169E1?style=flat-square&logo=postgresql&logoColor=white)](https://postgresql.org)
[![Docker](https://img.shields.io/badge/Docker-Compose-2496ED?style=flat-square&logo=docker&logoColor=white)](https://docker.com)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow?style=flat-square)](LICENSE)

> ระบบ OCR อัจฉริยะสำหรับสแกนใบเสร็จ แยกหมวดหมู่สินค้าอัตโนมัติด้วย AI  
> รองรับการวิเคราะห์รายจ่าย พร้อม Dashboard สรุปข้อมูลรายเดือน

---

## 📋 สารบัญ

- [ภาพรวมของระบบ](#-ภาพรวมของระบบ)
- [Tech Stack](#-tech-stack)
- [โครงสร้างโปรเจก](#-โครงสร้างโปรเจก)
- [Database Schema](#-database-schema)
- [การติดตั้งและรันโปรเจก](#-การติดตั้งและรันโปรเจก)
- [API Reference](#-api-reference)
- [หมวดหมู่สินค้า](#-หมวดหมู่สินค้า)
- [ตัวอย่าง Output](#-ตัวอย่าง-output)
- [Roadmap](#-roadmap)
- [การมีส่วนร่วม](#-การมีส่วนร่วม)
- [License](#-license)

---

## 🔍 ภาพรวมของระบบ

ระบบนี้ช่วยให้ผู้ใช้งานสามารถ:

- 📸 **อัปโหลดรูปใบเสร็จ** (JPG, PNG, PDF) ผ่าน Web App หรือ Mobile App
- 🤖 **OCR อัตโนมัติ** ดึงข้อมูลร้านค้า วันที่ รายการสินค้า และยอดรวม
- 🏷️ **จัดหมวดหมู่สินค้า** ด้วย AI (เครื่องดื่ม, อาหารสด, ของใช้ฯ ฯลฯ)
- ✏️ **แก้ไขข้อมูล** ด้วยตนเองในกรณีที่ OCR ไม่แม่นยำ
- 📊 **Dashboard** วิเคราะห์ค่าใช้จ่ายแยกหมวดหมู่และรายเดือน
- 📥 **Export** ข้อมูลเป็น CSV / Excel

### System Flow

```
📱 App  →  API Gateway  →  OCR Engine  →  AI Classifier  →  PostgreSQL  →  Dashboard
               ↓                                                    ↑
           S3 Storage                                         Manual Review
```

---

## 🛠 Tech Stack

| Layer              | เทคโนโลยี                                      |
|--------------------|------------------------------------------------|
| **Frontend**       | Next.js 14, TypeScript, Tailwind CSS           |
| **Backend API**    | FastAPI (Python 3.11+)                         |
| **OCR Engine**     | Gemini 2.5 Pro Vision / AWS Textract           |
| **AI Classifier**  | Gemini API / Rule-based keyword matching       |
| **Database**       | PostgreSQL 16 (หลัก) + Redis (cache)           |
| **File Storage**   | AWS S3 / Cloudflare R2                         |
| **Container**      | Docker + Docker Compose                        |
| **ORM**            | SQLAlchemy + Alembic (migrations)              |
| **Validation**     | Pydantic v2                                    |

---

## 📁 โครงสร้างโปรเจก

```
receipt-ocr/
├── backend/
│   ├── app/
│   │   ├── api/
│   │   │   ├── receipts.py          # Upload, list, detail endpoints
│   │   │   ├── items.py             # CRUD สินค้า
│   │   │   ├── categories.py        # จัดการหมวดหมู่
│   │   │   └── dashboard.py         # Summary & analytics
│   │   ├── services/
│   │   │   ├── ocr_service.py       # OCR engine wrapper
│   │   │   ├── parser.py            # แปลง raw text → structured JSON
│   │   │   └── classifier.py        # จัดหมวดหมู่สินค้า
│   │   ├── models/                  # SQLAlchemy ORM models
│   │   │   ├── user.py
│   │   │   ├── receipt.py
│   │   │   ├── item.py
│   │   │   ├── category.py
│   │   │   └── ocr_log.py
│   │   ├── schemas/                 # Pydantic request/response schemas
│   │   ├── db/
│   │   │   └── database.py          # DB connection & session
│   │   └── main.py                  # FastAPI app entry point
│   ├── alembic/                     # Database migrations
│   ├── Dockerfile
│   └── requirements.txt
│
├── frontend/
│   ├── components/
│   │   ├── UploadZone.tsx           # Drag & drop upload
│   │   ├── ReceiptPreview.tsx       # แสดงผลใบเสร็จ
│   │   ├── ItemEditor.tsx           # แก้ไขรายการสินค้า
│   │   └── CategoryChart.tsx        # กราฟแยกหมวดหมู่
│   ├── pages/
│   │   ├── index.tsx                # Landing / Upload
│   │   ├── dashboard.tsx            # Dashboard หลัก
│   │   └── receipts/[id].tsx        # ดูรายละเอียดใบเสร็จ
│   ├── Dockerfile
│   └── package.json
│
├── docker-compose.yml
├── .env.example
└── README.md
```

---

## 🗄 Database Schema

### ER Diagram

```
USERS ──────< RECEIPTS >────── OCR_LOGS
                  │
                  └──────< ITEMS >────── CATEGORIES
```

### ตาราง

#### `users`
| คอลัมน์       | ประเภท      | คำอธิบาย            |
|---------------|-------------|----------------------|
| `id`          | UUID (PK)   | รหัสผู้ใช้           |
| `name`        | VARCHAR     | ชื่อ                 |
| `email`       | VARCHAR     | อีเมล (unique)       |
| `created_at`  | TIMESTAMP   | วันที่สมัคร          |

#### `receipts`
| คอลัมน์          | ประเภท      | คำอธิบาย                    |
|------------------|-------------|------------------------------|
| `id`             | UUID (PK)   | รหัสใบเสร็จ                 |
| `user_id`        | UUID (FK)   | เจ้าของใบเสร็จ              |
| `file_url`       | VARCHAR     | URL ของไฟล์รูปภาพ           |
| `vendor_name`    | VARCHAR     | ชื่อร้านค้า                 |
| `receipt_date`   | DATE        | วันที่บนใบเสร็จ             |
| `total_amount`   | DECIMAL     | ยอดรวม                      |
| `currency`       | VARCHAR     | สกุลเงิน (ค่าเริ่มต้น: THB)|
| `payment_method` | VARCHAR     | วิธีชำระเงิน                |
| `status`         | ENUM        | `PENDING`, `APPROVED`, `MANUAL_REQUIRED` |
| `created_at`     | TIMESTAMP   | วันที่บันทึก                |

#### `items`
| คอลัมน์       | ประเภท      | คำอธิบาย           |
|---------------|-------------|---------------------|
| `id`          | UUID (PK)   | รหัสสินค้า          |
| `receipt_id`  | UUID (FK)   | ใบเสร็จที่เกี่ยวข้อง|
| `category_id` | UUID (FK)   | หมวดหมู่            |
| `name`        | VARCHAR     | ชื่อสินค้า          |
| `quantity`    | INT         | จำนวน              |
| `unit_price`  | DECIMAL     | ราคาต่อหน่วย        |
| `total_price` | DECIMAL     | ราคารวม            |

#### `categories`
| คอลัมน์  | ประเภท    | คำอธิบาย     |
|----------|-----------|---------------|
| `id`     | UUID (PK) | รหัสหมวดหมู่ |
| `name`   | VARCHAR   | ชื่อหมวดหมู่  |
| `icon`   | VARCHAR   | Emoji icon   |
| `color`  | VARCHAR   | สีตัวแทน (hex)|

#### `ocr_logs`
| คอลัมน์            | ประเภท    | คำอธิบาย               |
|--------------------|-----------|-------------------------|
| `id`               | UUID (PK) | รหัส log                |
| `receipt_id`       | UUID (FK) | ใบเสร็จที่เกี่ยวข้อง   |
| `raw_text`         | TEXT      | ข้อความดิบจาก OCR       |
| `parsed_json`      | JSONB     | ข้อมูล structured       |
| `confidence_score` | FLOAT     | ความมั่นใจของ OCR (0–1) |
| `engine_used`      | VARCHAR   | ชื่อ OCR engine         |
| `processed_at`     | TIMESTAMP | เวลาที่ประมวลผล         |

---

## 🚀 การติดตั้งและรันโปรเจก

### ข้อกำหนดเบื้องต้น

- [Docker Desktop](https://www.docker.com/products/docker-desktop/) (แนะนำ)
- หรือ Python 3.11+, Node.js 20+, PostgreSQL 16+

### วิธีที่ 1: Docker Compose (แนะนำ)

```bash
# 1. Clone repository
git clone https://github.com/your-username/OCR-Scan-receipt.git
cd OCR-Scan-receipt

# 2. คัดลอกและแก้ไข environment variables
cp .env.example .env

# 3. รันทุก service พร้อมกัน
docker compose up -d

# 4. รัน database migrations
docker compose exec backend alembic upgrade head

# 5. เปิด browser
# Frontend: http://localhost:3000
# API Docs: http://localhost:8000/docs
```

### วิธีที่ 2: รันแบบ Manual

#### Backend (FastAPI)

```bash
cd backend

# สร้าง virtual environment
python -m venv venv
venv\Scripts\activate        # Windows
source venv/bin/activate     # macOS/Linux

# ติดตั้ง dependencies
pip install -r requirements.txt

# ตั้งค่า environment variables
cp .env.example .env
# แก้ไข .env ตามความเหมาะสม

# รัน database migrations
alembic upgrade head

# รัน development server
uvicorn app.main:app --reload --port 8000
```

#### Frontend (Next.js)

```bash
cd frontend

npm install
npm run dev
# เปิดที่ http://localhost:3000
```

### Environment Variables (`.env`)

```env
# Database
DATABASE_URL=postgresql://user:password@localhost:5432/receipt_ocr
REDIS_URL=redis://localhost:6379

# OCR / AI
GEMINI_API_KEY=your_gemini_api_key_here

# File Storage
AWS_ACCESS_KEY_ID=your_key
AWS_SECRET_ACCESS_KEY=your_secret
AWS_S3_BUCKET=receipt-ocr-uploads
AWS_REGION=ap-southeast-1

# App
SECRET_KEY=your_secret_key_for_jwt
ENVIRONMENT=development
```

---

## 📡 API Reference

Base URL: `http://localhost:8000/api`

> Interactive API Docs (Swagger UI): [http://localhost:8000/docs](http://localhost:8000/docs)

### Receipts

| Method   | Endpoint                   | คำอธิบาย                              |
|----------|----------------------------|---------------------------------------|
| `POST`   | `/receipts/upload`         | อัปโหลดรูปใบเสร็จ + trigger OCR      |
| `GET`    | `/receipts`                | ดูรายการใบเสร็จทั้งหมด               |
| `GET`    | `/receipts/:id`            | ดูรายละเอียดใบเสร็จ                  |
| `PATCH`  | `/receipts/:id`            | แก้ไขข้อมูลใบเสร็จ (manual correct)  |
| `DELETE` | `/receipts/:id`            | ลบใบเสร็จ                            |

### Categories

| Method | Endpoint         | คำอธิบาย                |
|--------|------------------|--------------------------|
| `GET`  | `/categories`    | ดูหมวดหมู่ทั้งหมด       |

### Dashboard

| Method | Endpoint                   | คำอธิบาย                         |
|--------|----------------------------|-----------------------------------|
| `GET`  | `/dashboard/summary`       | ยอดรวมค่าใช้จ่ายแยกหมวดหมู่     |
| `GET`  | `/dashboard/monthly`       | ค่าใช้จ่ายรายเดือน               |

### ตัวอย่าง Request/Response

**POST** `/receipts/upload`

```bash
curl -X POST http://localhost:8000/api/receipts/upload \
  -H "Authorization: Bearer <token>" \
  -F "file=@receipt.jpg"
```

**Response:**

```json
{
  "id": "550e8400-e29b-41d4-a716-446655440000",
  "vendor_name": "Tops Supermarket",
  "receipt_date": "2025-04-08",
  "total_amount": 345.50,
  "currency": "THB",
  "payment_method": "PromptPay",
  "status": "AUTO_APPROVED",
  "confidence_score": 0.94,
  "items": [
    {
      "name": "นมโอ้โห 1L",
      "quantity": 2,
      "unit_price": 49.00,
      "total_price": 98.00,
      "category": { "id": "3", "name": "เครื่องดื่ม", "icon": "🥤" }
    },
    {
      "name": "ข้าวสารหอมมะลิ 5kg",
      "quantity": 1,
      "unit_price": 189.00,
      "total_price": 189.00,
      "category": { "id": "1", "name": "อาหารแห้ง", "icon": "🍚" }
    }
  ]
}
```

---

## 🏷 หมวดหมู่สินค้า

| Icon | หมวดหมู่          | ตัวอย่างสินค้า                    |
|------|-------------------|-----------------------------------|
| 🍚   | อาหารแห้ง         | ข้าว, บะหมี่กึ่งสำเร็จรูป        |
| 🥩   | อาหารสด           | เนื้อสัตว์, ผัก, ผลไม้           |
| 🥤   | เครื่องดื่ม        | นม, น้ำผลไม้, ชา, กาแฟ          |
| 🧴   | ของใช้ส่วนตัว      | สบู่, แชมพู, ยาสีฟัน             |
| 🏠   | ของใช้ในบ้าน      | น้ำยาล้างจาน, ไม้กวาด            |
| 💊   | สุขภาพ / ยา       | ยา, อาหารเสริม, วิตามิน          |
| 🍔   | อาหาร (ร้านค้า)   | ร้านอาหาร, คาเฟ่, ฟาสต์ฟู้ด     |
| 📦   | อื่นๆ             | รายการที่จัดหมวดหมู่ไม่ได้       |

---

## 🗺 Roadmap

### Phase 1 — MVP ✅ *(4–6 สัปดาห์)*
- [x] อัปโหลดรูปและ OCR ดึงข้อมูล
- [x] Database + REST API พื้นฐาน
- [x] UI แสดงผลและแก้ไขข้อมูล

### Phase 2 — Smart Categorize 🔄 *(2–3 สัปดาห์)*
- [ ] AI จัดหมวดหมู่อัตโนมัติ
- [ ] Manual correction พร้อม feedback loop
- [ ] รองรับสลิปโอนเงิน PromptPay / ธนาคาร

### Phase 3 — Dashboard & Export 🔲 *(2 สัปดาห์)*
- [ ] กราฟรายจ่ายแยกหมวดหมู่
- [ ] Export CSV / Excel
- [ ] รายงานสรุปรายเดือน

### Phase 4 — Expansion 🔲 *(Future)*
- [ ] LINE Bot integration (ส่งรูปผ่าน chat)
- [ ] Multi-user & team accounts
- [ ] รองรับหลายสกุลเงิน
- [ ] Mobile App (React Native)

---

## 🤝 การมีส่วนร่วม

Pull requests ยินดีต้อนรับ! โปรดอ่าน [CONTRIBUTING.md](CONTRIBUTING.md) ก่อนเริ่มต้น

```bash
# Fork + clone แล้วสร้าง branch ใหม่
git checkout -b feature/your-feature-name

# Commit และ push
git commit -m "feat: add your feature"
git push origin feature/your-feature-name

# เปิด Pull Request
```

---

## 📄 License

MIT License — ดูรายละเอียดได้ที่ [LICENSE](LICENSE)

---

<div align="center">

Made with ❤️ | OCR Scan receipt &copy; 2025

</div>
