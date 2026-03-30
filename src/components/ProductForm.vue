<script setup>
import { ref, reactive, watch, computed } from 'vue'

const props = defineProps({
  visible: Boolean,
  products: { type: Array, default: () => [] }
})
const emit = defineEmits(['close', 'product-added'])

const generateNextId = () => {
  const year = new Date().getFullYear()
  let maxNum = 0
  for (const p of props.products) {
    const match = p.productId?.match(/^P(\d+)/i)
    if (match) {
      const num = parseInt(match[1], 10)
      if (num > maxNum) maxNum = num
    }
  }
  const nextNum = String(maxNum + 1).padStart(3, '0')
  return `P${nextNum}-${year}`
}

const form = reactive({
  productId: '',
  productName: '',
  quantity: '',
  price: ''
})

const submitting = ref(false)
const message = ref('')
const messageType = ref('')

watch(() => props.visible, (val) => {
  if (val) {
    form.productId = generateNextId()
    message.value = ''
    messageType.value = ''
  }
})

const resetForm = () => {
  form.productId = generateNextId()
  form.productName = ''
  form.quantity = ''
  form.price = ''
  message.value = ''
  messageType.value = ''
}

const closeModal = () => {
  resetForm()
  emit('close')
}

const submitForm = async () => {
  submitting.value = true
  message.value = ''

  try {
    const response = await fetch('https://kochchakorn.app.n8n.cloud/webhook/save-product', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        productId: form.productId,
        productName: form.productName,
        quantity: Number(form.quantity),
        price: Number(form.price)
      })
    })

    if (!response.ok) {
      throw new Error(`HTTP error: ${response.status}`)
    }

    message.value = 'เพิ่มสินค้าสำเร็จ!'
    messageType.value = 'success'

    resetForm()
    emit('product-added')

    setTimeout(() => closeModal(), 1200)
  } catch (err) {
    message.value = 'เกิดข้อผิดพลาด ไม่สามารถเพิ่มสินค้าได้'
    messageType.value = 'error'
  } finally {
    submitting.value = false
  }
}
</script>

<template>
  <Teleport to="body">
    <div v-if="visible" class="modal-overlay" @click.self="closeModal">
      <div class="modal">
        <div class="modal-header">
          <h2>เพิ่มสินค้าใหม่</h2>
          <button class="close-btn" @click="closeModal">&times;</button>
        </div>

        <form @submit.prevent="submitForm">
          <div class="form-group">
            <label for="productId">รหัสสินค้า</label>
            <input id="productId" v-model="form.productId" type="text" required disabled placeholder="เช่น P001" />
          </div>

          <div class="form-group">
            <label for="productName">ชื่อสินค้า</label>
            <input id="productName" v-model="form.productName" type="text" required placeholder="เช่น เสื้อยืด" />
          </div>

          <div class="form-group">
            <label for="quantity">จำนวน</label>
            <input id="quantity" v-model="form.quantity" type="number" required min="1" placeholder="เช่น 10" />
          </div>

          <div class="form-group">
            <label for="price">ราคา</label>
            <input id="price" v-model="form.price" type="number" required min="0" step="0.01" placeholder="เช่น 250.00" />
          </div>

          <div class="modal-actions">
            <button type="button" class="btn-cancel" @click="closeModal">ยกเลิก</button>
            <button type="submit" class="btn-submit" :disabled="submitting">
              {{ submitting ? 'กำลังบันทึก...' : 'บันทึก' }}
            </button>
          </div>
        </form>

        <p v-if="message" class="form-message" :class="messageType">{{ message }}</p>
      </div>
    </div>
  </Teleport>
</template>

<style scoped>
.modal-overlay {
  position: fixed;
  inset: 0;
  background: rgba(0, 0, 0, 0.45);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000;
}

.modal {
  background: #fff;
  border-radius: 12px;
  padding: 28px 32px;
  width: 90%;
  max-width: 480px;
  box-shadow: 0 8px 30px rgba(0, 0, 0, 0.18);
  animation: fadeIn 0.2s ease;
}

@keyframes fadeIn {
  from { opacity: 0; transform: translateY(-16px); }
  to { opacity: 1; transform: translateY(0); }
}

.modal-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
}

.modal-header h2 {
  font-size: 1.25rem;
  color: #2c3e50;
  margin: 0;
}

.close-btn {
  background: none;
  border: none;
  font-size: 1.6rem;
  color: #999;
  cursor: pointer;
  line-height: 1;
  padding: 0 4px;
}

.close-btn:hover {
  color: #e74c3c;
}

.form-group {
  margin-bottom: 14px;
}

label {
  display: block;
  margin-bottom: 4px;
  font-size: 0.9rem;
  font-weight: 600;
  color: #555;
}

input {
  width: 100%;
  padding: 10px 12px;
  font-size: 0.95rem;
  border: 1px solid #ccd1d9;
  border-radius: 6px;
  outline: none;
  transition: border-color 0.2s;
}

input:focus {
  border-color: #3498db;
}

input:disabled {
  background-color: #e9ecef;
  color: #6c757d;
  cursor: not-allowed;
}

.modal-actions {
  display: flex;
  gap: 10px;
  margin-top: 18px;
}

.btn-cancel,
.btn-submit {
  flex: 1;
  padding: 11px;
  font-size: 0.95rem;
  font-weight: 600;
  border: none;
  border-radius: 6px;
  cursor: pointer;
  transition: background-color 0.2s;
}

.btn-cancel {
  background-color: #e0e6ed;
  color: #555;
}

.btn-cancel:hover {
  background-color: #cdd4dc;
}

.btn-submit {
  background-color: #27ae60;
  color: #fff;
}

.btn-submit:hover:not(:disabled) {
  background-color: #219a52;
}

.btn-submit:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.form-message {
  margin-top: 14px;
  padding: 10px;
  border-radius: 6px;
  text-align: center;
  font-size: 0.95rem;
}

.success {
  color: #27ae60;
  background-color: #eafaf1;
}

.error {
  color: #e74c3c;
  background-color: #fdecea;
}
</style>
