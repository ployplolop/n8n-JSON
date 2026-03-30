<script setup>
import { ref, computed, onMounted, watch } from 'vue'
import ProductForm from './components/ProductForm.vue'

const products = ref([])
const loading = ref(true)
const error = ref('')
const showModal = ref(false)
const searchQuery = ref('')
const sortKey = ref('')
const sortAsc = ref(true)
const perPage = ref(25)
const currentPage = ref(1)
const perPageOptions = [15, 25, 50, 100, 200, 'All']

const fetchProducts = async () => {
  loading.value = true
  error.value = ''

  try {
    const response = await fetch('https://kochchakorn.app.n8n.cloud/webhook/products-67702499')

    if (!response.ok) {
      throw new Error(`HTTP error: ${response.status}`)
    }

    const result = await response.json()
    products.value = Array.isArray(result) ? result : (result.data || [])
  } catch (err) {
    error.value = 'ไม่สามารถดึงข้อมูลได้ กรุณาลองใหม่อีกครั้ง'
  } finally {
    loading.value = false
  }
}

const filteredProducts = computed(() => {
  let list = products.value
  if (searchQuery.value) {
    const q = searchQuery.value.toLowerCase()
    list = list.filter(p =>
      p.productId?.toLowerCase().includes(q) ||
      p.productName?.toLowerCase().includes(q)
    )
  }
  if (sortKey.value) {
    list = [...list].sort((a, b) => {
      const va = a[sortKey.value]
      const vb = b[sortKey.value]
      if (typeof va === 'number' && typeof vb === 'number') {
        return sortAsc.value ? va - vb : vb - va
      }
      return sortAsc.value
        ? String(va).localeCompare(String(vb))
        : String(vb).localeCompare(String(va))
    })
  }
  return list
})

const totalFiltered = computed(() => filteredProducts.value.length)

const totalPages = computed(() => {
  if (perPage.value === 'All') return 1
  return Math.max(1, Math.ceil(totalFiltered.value / perPage.value))
})

const paginatedProducts = computed(() => {
  if (perPage.value === 'All') return filteredProducts.value
  const start = (currentPage.value - 1) * perPage.value
  return filteredProducts.value.slice(start, start + perPage.value)
})

const changePerPage = (val) => {
  perPage.value = val === 'All' ? 'All' : Number(val)
  currentPage.value = 1
}

watch(searchQuery, () => {
  currentPage.value = 1
})

const visiblePages = computed(() => {
  const total = totalPages.value
  const current = currentPage.value
  const pages = []

  if (total <= 7) {
    for (let i = 1; i <= total; i++) pages.push(i)
  } else {
    pages.push(1)
    if (current > 3) pages.push('...')
    const start = Math.max(2, current - 1)
    const end = Math.min(total - 1, current + 1)
    for (let i = start; i <= end; i++) pages.push(i)
    if (current < total - 2) pages.push('...')
    pages.push(total)
  }
  return pages
})

const sortBy = (key) => {
  if (sortKey.value === key) {
    sortAsc.value = !sortAsc.value
  } else {
    sortKey.value = key
    sortAsc.value = true
  }
}

const sortIcon = (key) => {
  if (sortKey.value !== key) return '⇅'
  return sortAsc.value ? '↑' : '↓'
}

const onProductAdded = () => {
  fetchProducts()
}

onMounted(() => {
  fetchProducts()
})
</script>

<template>
  <div class="container">
    <h1>รายการสินค้า</h1>

    <div class="toolbar">
      <input
        v-model="searchQuery"
        type="text"
        class="search-input"
        placeholder="ค้นหาสินค้า..."
      />
      <button class="btn-add" @click="showModal = true">+ เพิ่มสินค้า</button>
    </div>

    <ProductForm
      :visible="showModal"
      :products="products"
      @close="showModal = false"
      @product-added="onProductAdded"
    />

    <!-- Loading -->
    <p v-if="loading" class="status loading">กำลังโหลดข้อมูล...</p>

    <!-- Error -->
    <p v-else-if="error" class="status error">{{ error }}</p>

    <!-- No data -->
    <p v-else-if="products.length === 0" class="status empty">ไม่พบข้อมูลสินค้า</p>

    <!-- DataTable -->
    <div v-else class="table-wrapper">
      <div class="table-controls">
        <label class="entries-label">
          Show
          <select :value="perPage" @change="changePerPage($event.target.value)" class="entries-select">
            <option v-for="opt in perPageOptions" :key="opt" :value="opt">{{ opt }}</option>
          </select>
          entries
        </label>
      </div>
      <table>
        <thead>
          <tr>
            <th @click="sortBy('productId')" class="sortable">
              รหัสสินค้า <span class="sort-icon">{{ sortIcon('productId') }}</span>
            </th>
            <th @click="sortBy('productName')" class="sortable">
              ชื่อสินค้า <span class="sort-icon">{{ sortIcon('productName') }}</span>
            </th>
            <th @click="sortBy('quantity')" class="sortable">
              จำนวน <span class="sort-icon">{{ sortIcon('quantity') }}</span>
            </th>
            <th @click="sortBy('price')" class="sortable">
              ราคา <span class="sort-icon">{{ sortIcon('price') }}</span>
            </th>
          </tr>
        </thead>
        <tbody>
          <tr v-if="paginatedProducts.length === 0">
            <td colspan="4" class="no-result">ไม่พบข้อมูลที่ค้นหา</td>
          </tr>
          <tr v-for="(item, index) in paginatedProducts" :key="'product-' + index">
            <td>{{ item.productId }}</td>
            <td>{{ item.productName }}</td>
            <td>{{ item.quantity }}</td>
            <td>{{ item.price }}</td>
          </tr>
        </tbody>
      </table>
      <div class="table-footer">
        <span>แสดง {{ paginatedProducts.length }} จาก {{ totalFiltered }} รายการ (ทั้งหมด {{ products.length }})</span>
        <div v-if="perPage !== 'All'" class="pagination">
          <button class="page-btn" :disabled="currentPage <= 1" @click="currentPage--">&laquo; ก่อนหน้า</button>
          <template v-for="(page, i) in visiblePages" :key="'p-' + i">
            <span v-if="page === '...'" class="page-ellipsis">...</span>
            <button
              v-else
              class="page-btn"
              :class="{ active: currentPage === page }"
              @click="currentPage = page"
            >{{ page }}</button>
          </template>
          <button class="page-btn" :disabled="currentPage >= totalPages" @click="currentPage++">ถัดไป &raquo;</button>
        </div>
      </div>
    </div>

    <footer class="site-footer">
      พัฒนาโดย : นางสาวกชกร ภิรมย์แก้ว 67702499 @ ICT49467_2_2568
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
  max-width: 800px;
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

/* Toolbar */
.toolbar {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 12px;
  margin-bottom: 20px;
}

.search-input {
  flex: 1;
  padding: 10px 14px;
  font-size: 0.95rem;
  border: 1px solid #ccd1d9;
  border-radius: 8px;
  outline: none;
  transition: border-color 0.2s;
}

.search-input:focus {
  border-color: #3498db;
}

.btn-add {
  padding: 10px 20px;
  font-size: 0.95rem;
  font-weight: 600;
  color: #fff;
  background-color: #27ae60;
  border: none;
  border-radius: 8px;
  cursor: pointer;
  white-space: nowrap;
  transition: background-color 0.2s;
}

.btn-add:hover {
  background-color: #219a52;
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

th.sortable {
  cursor: pointer;
  user-select: none;
}

th.sortable:hover {
  background-color: #2e86c1;
}

.sort-icon {
  font-size: 0.8rem;
  margin-left: 4px;
  opacity: 0.8;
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

.no-result {
  text-align: center;
  padding: 24px;
  color: #999;
}

.table-controls {
  padding: 10px 16px;
  background: #fafbfc;
  border-bottom: 1px solid #e9ecef;
}

.entries-label {
  font-size: 0.88rem;
  color: #555;
}

.entries-select {
  padding: 4px 8px;
  margin: 0 6px;
  font-size: 0.88rem;
  border: 1px solid #ccd1d9;
  border-radius: 4px;
  outline: none;
}

.entries-select:focus {
  border-color: #3498db;
}

.table-footer {
  padding: 10px 16px;
  font-size: 0.85rem;
  color: #888;
  background: #fafbfc;
  border-top: 1px solid #e9ecef;
  display: flex;
  justify-content: space-between;
  align-items: center;
  flex-wrap: wrap;
  gap: 8px;
}

.pagination {
  display: flex;
  gap: 4px;
}

.page-btn {
  padding: 4px 10px;
  font-size: 0.85rem;
  border: 1px solid #ccd1d9;
  border-radius: 4px;
  background: #fff;
  color: #555;
  cursor: pointer;
  transition: all 0.15s;
}

.page-btn:hover:not(:disabled) {
  background: #3498db;
  color: #fff;
  border-color: #3498db;
}

.page-btn.active {
  background: #3498db;
  color: #fff;
  border-color: #3498db;
  font-weight: 600;
}

.page-btn:disabled {
  opacity: 0.4;
  cursor: not-allowed;
}

.page-ellipsis {
  padding: 4px 6px;
  font-size: 0.85rem;
  color: #888;
}

.page-info {
  padding: 4px 8px;
  font-size: 0.85rem;
  color: #555;
  font-weight: 600;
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
