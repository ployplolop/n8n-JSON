# ระบบข้อมูลการเบิกอุปกรณ์ (Equipment Borrowing)

เว็บแสดงข้อมูลการเบิกอุปกรณ์ พัฒนาด้วย Vue 3 + Vite  
ดึงข้อมูลจาก Google Sheets ผ่าน n8n Webhook API แล้วแสดงเป็นตาราง

## ฟีเจอร์หลัก

- แสดงข้อมูลการเบิกอุปกรณ์ (ชื่อ-นามสกุล, แผนก, รายการอุปกรณ์, จำนวน, วันที่เบิก) ในรูปแบบตาราง
- ดึงข้อมูลจาก API ผ่าน n8n Webhook
- มีสถานะ Loading / Error / ไม่พบข้อมูล

## วิธีใช้งาน

```bash
npm install
npm run dev
```

เปิดเบราว์เซอร์ไปที่ http://localhost:5173

## ตั้งค่า Production Webhook URL

เปิดไฟล์ `src/App.vue` แล้วเปลี่ยนค่า `API_URL` ให้เป็น Production Webhook URL ของคุณ:

```js
const API_URL = 'https://your-n8n-instance.app.n8n.cloud/webhook/your-webhook-id'
```

## โฟลเดอร์ n8n-JSON

โฟลเดอร์ `n8n-JSON/` สำหรับเก็บไฟล์ Workflow JSON ที่ export จาก n8n:

- `workflow-1-gmail.json` — Workflow ส่งข้อมูลการเบิกอุปกรณ์จาก Google Sheets ไปที่ Gmail
- `workflow-2-api.json` — Workflow ดึงข้อมูลจาก Google Sheets มาแสดงผลในรูปแบบ API

## เทคโนโลยีที่ใช้

- Vue 3 (Composition API)
- Vite
- n8n Webhook (Backend API)
