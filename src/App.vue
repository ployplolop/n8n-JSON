<script setup>
import { ref, onMounted } from 'vue'


const API_URL = 'https://kochchakorn.app.n8n.cloud/webhook/equipment-api'

const items = ref([])
const loading = ref(true)
const error = ref('')

const fetchData = async () => {
  loading.value = true
  error.value = ''

  try {
    const response = await fetch(API_URL)

    if (!response.ok) {
      throw new Error(`HTTP error: ${response.status}`)
    }

    const result = await response.json()
    items.value = Array.isArray(result) ? result : (result.data || [])
  } catch (err) {
    error.value = 'ไม่สามารถดึงข้อมูลได้ กรุณาลองใหม่อีกครั้ง'
  } finally {
    loading.
    value = false
  }
}

onMounted(() => {
  fetchData()
})
</script>

<template>
  <div class="container">
    <h1>ข้อมูลการเบิกอุปกรณ์</h1>

    <!-- Loading -->
    <p v-if="loading" class="status loading">กำลังโหลดข้อมูล...</p>

    <!-- Error -->
    <p v-else-if="error" class="status error">{{ error }}</p>

    <!-- No data -->
    <p v-else-if="items.length === 0" class="status empty">ไม่พบข้อมูลการเบิกอุปกรณ์</p>

    <!-- DataTable -->
    <div v-else class="table-wrapper">
      <table>
        <thead>
          <tr>
            <th>ลำดับ</th>
            <th>ชื่อ-นามสกุล (ผู้เบิก)</th>
            <th>แผนก</th>
            <th>รายการอุปกรณ์</th>
            <th>จำนวน</th>
            <th>วันที่เบิก</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="(item, index) in items" :key="index">
            <td>{{ index + 1 }}</td>
            <td>{{ item.fullName }}</td>
            <td>{{ item.department }}</td>
            <td>{{ item.item }}</td>
            <td>{{ item.quantity }}</td>
            <td>{{ item.borrowDate }}</td>
          </tr>
        </tbody>
      </table>
      <div class="table-footer">
        <span>ทั้งหมด {{ items.length }} รายการ</span>
      </div>
    </div>

    <footer class="site-footer">
      ระบบข้อมูลการเบิกอุปกรณ์ | พัฒนาด้วย Vue 3 + n8n
    </footer>
  </div>
</template>

<style>
* {
  margin: 0;
  padding: 0;
  box-sizing: border-box;
}

body {
  font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
  background-color: #f5f7fa;
  color: #333;
}

.container {
  max-width: 900px;
  margin: 40px auto;
  padding: 32px;
  background: #fff;
  border-radius: 12px;
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.08);
}

h1 {
  text-align: center;
  margin-bottom: 24px;
  font-size: 1.6rem;
  color: #2c3e50;
}

/* Table */
.table-wrapper {
  border: 1px solid #e0e6ed;
  border-radius: 10px;
  overflow: hidden;
}

table {
  width: 100%;
  border-collapse: collapse;
}

thead {
  background-color: #3498db;
  color: #fff;
}

th,
td {
  padding: 12px 16px;
  text-align: left;
}

th {
  font-weight: 600;
  font-size: 0.95rem;
}

tbody tr:nth-child(even) {
  background-color: #f0f4f8;
}

tbody tr:hover {
  background-color: #e8f0fe;
}

td {
  font-size: 0.93rem;
  border-bottom: 1px solid #e9ecef;
}

.table-footer {
  padding: 10px 16px;
  font-size: 0.85rem;
  color: #888;
  background: #fafbfc;
  border-top: 1px solid #e9ecef;
  text-align: right;
}

/* Status */
.status {
  text-align: center;
  padding: 24px;
  font-size: 1rem;
  border-radius: 8px;
}

.loading {
  color: #3498db;
  background-color: #ebf5fb;
}

.error {
  color: #e74c3c;
  background-color: #fdecea;
}

.empty {
  color: #7f8c8d;
  background-color: #f2f3f4;
}

.site-footer {
  margin-top: 28px;
  padding-top: 14px;
  border-top: 1px solid #e0e6ed;
  text-align: center;
  font-size: 0.85rem;
  color: #888;
}
</style>
