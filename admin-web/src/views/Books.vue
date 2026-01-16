<template>
  <div class="books-page">
    <h1 class="page-title">图书管理</h1>

    <!-- 搜索和操作栏 -->
    <el-card class="search-card">
      <el-form :inline="true" :model="searchForm">
        <el-form-item label="关键词">
          <el-input 
            v-model="searchForm.keyword" 
            placeholder="书名/作者/ISBN"
            clearable
            @clear="handleSearch"
          />
        </el-form-item>
        <el-form-item label="分类">
          <el-select v-model="searchForm.category" placeholder="全部分类" clearable>
            <el-option label="全部" value="" />
            <el-option label="文学" value="文学" />
            <el-option label="历史" value="历史" />
            <el-option label="科技" value="科技" />
            <el-option label="艺术" value="艺术" />
            <el-option label="经济" value="经济" />
            <el-option label="教育" value="教育" />
          </el-select>
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="handleSearch">搜索</el-button>
          <el-button @click="handleReset">重置</el-button>
          <el-button type="success" @click="handleAdd">添加图书</el-button>
        </el-form-item>
      </el-form>
    </el-card>

    <!-- 图书列表 -->
    <el-card class="table-card">
      <el-table 
        :data="bookList" 
        v-loading="loading"
        style="width: 100%"
      >
        <el-table-column label="封面" width="100">
          <template #default="{ row }">
            <el-image 
              :src="row.coverUrl || '/default-book.png'" 
              fit="cover"
              style="width: 60px; height: 80px; border-radius: 4px;"
            />
          </template>
        </el-table-column>
        <el-table-column prop="title" label="书名" min-width="200" />
        <el-table-column prop="author" label="作者" width="120" />
        <el-table-column prop="isbn" label="ISBN" width="150" />
        <el-table-column prop="category" label="分类" width="100" />
        <el-table-column label="库存" width="120" align="center">
          <template #default="{ row }">
            <span>{{ row.availableCopies }}/{{ row.totalCopies }}</span>
          </template>
        </el-table-column>
        <el-table-column label="状态" width="100" align="center">
          <template #default="{ row }">
            <el-tag :type="row.availableCopies > 0 ? 'success' : 'info'" size="small">
              {{ row.availableCopies > 0 ? '可借' : '已借完' }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column label="操作" width="200" fixed="right">
          <template #default="{ row }">
            <el-button type="primary" size="small" @click="handleEdit(row)">编辑</el-button>
            <el-button type="danger" size="small" @click="handleDelete(row)">删除</el-button>
          </template>
        </el-table-column>
      </el-table>

      <!-- 分页 -->
      <el-pagination
        v-model:current-page="pagination.page"
        v-model:page-size="pagination.limit"
        :total="pagination.total"
        :page-sizes="[10, 20, 50, 100]"
        layout="total, sizes, prev, pager, next, jumper"
        @size-change="handleSearch"
        @current-change="handleSearch"
        style="margin-top: 20px; justify-content: flex-end;"
      />
    </el-card>

    <!-- 添加/编辑对话框 -->
    <el-dialog 
      v-model="dialogVisible" 
      :title="dialogTitle"
      width="600px"
    >
      <el-form 
        ref="formRef"
        :model="form" 
        :rules="rules" 
        label-width="100px"
      >
        <el-form-item label="书名" prop="title">
          <el-input v-model="form.title" placeholder="请输入书名" />
        </el-form-item>
        <el-form-item label="作者" prop="author">
          <el-input v-model="form.author" placeholder="请输入作者" />
        </el-form-item>
        <el-form-item label="ISBN" prop="isbn">
          <el-input v-model="form.isbn" placeholder="请输入ISBN" />
        </el-form-item>
        <el-form-item label="分类" prop="category">
          <el-select v-model="form.category" placeholder="请选择分类">
            <el-option label="文学" value="文学" />
            <el-option label="历史" value="历史" />
            <el-option label="科技" value="科技" />
            <el-option label="艺术" value="艺术" />
            <el-option label="经济" value="经济" />
            <el-option label="教育" value="教育" />
          </el-select>
        </el-form-item>
        <el-form-item label="总册数" prop="totalCopies">
          <el-input-number v-model="form.totalCopies" :min="1" />
        </el-form-item>
        <el-form-item label="可借册数" prop="availableCopies">
          <el-input-number v-model="form.availableCopies" :min="0" :max="form.totalCopies" />
        </el-form-item>
        <el-form-item label="封面URL" prop="coverUrl">
          <el-input v-model="form.coverUrl" placeholder="请输入封面URL" />
        </el-form-item>
        <el-form-item label="内容URL" prop="contentUrl">
          <el-input v-model="form.contentUrl" placeholder="请输入内容URL" />
        </el-form-item>
        <el-form-item label="简介" prop="description">
          <el-input 
            v-model="form.description" 
            type="textarea" 
            :rows="4"
            placeholder="请输入图书简介"
          />
        </el-form-item>
        <el-form-item label="标签" prop="tags">
          <el-select 
            v-model="form.tags" 
            multiple 
            filterable 
            allow-create
            placeholder="请输入标签"
          >
            <el-option label="编程" value="编程" />
            <el-option label="前端" value="前端" />
            <el-option label="后端" value="后端" />
            <el-option label="算法" value="算法" />
          </el-select>
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button type="primary" @click="handleSubmit" :loading="submitting">确定</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { getBookList, createBook, updateBook, deleteBook } from '@/api'

const loading = ref(false)
const submitting = ref(false)
const dialogVisible = ref(false)
const dialogTitle = ref('添加图书')
const formRef = ref(null)

const searchForm = reactive({
  keyword: '',
  category: ''
})

const pagination = reactive({
  page: 1,
  limit: 10,
  total: 0
})

const bookList = ref([])

const form = reactive({
  _id: '',
  title: '',
  author: '',
  isbn: '',
  category: '',
  totalCopies: 1,
  availableCopies: 1,
  coverUrl: '',
  contentUrl: '',
  description: '',
  tags: []
})

const rules = {
  title: [{ required: true, message: '请输入书名', trigger: 'blur' }],
  author: [{ required: true, message: '请输入作者', trigger: 'blur' }],
  category: [{ required: true, message: '请选择分类', trigger: 'change' }],
  totalCopies: [{ required: true, message: '请输入总册数', trigger: 'blur' }]
}

onMounted(() => {
  loadBooks()
})

async function loadBooks() {
  try {
    loading.value = true
    const params = {
      ...searchForm,
      page: pagination.page,
      limit: pagination.limit
    }
    const data = await getBookList(params)
    bookList.value = data.list || []
    pagination.total = data.total || 0
  } catch (error) {
    console.error('加载图书列表失败:', error)
    ElMessage.error('加载图书列表失败')
  } finally {
    loading.value = false
  }
}

function handleSearch() {
  pagination.page = 1
  loadBooks()
}

function handleReset() {
  searchForm.keyword = ''
  searchForm.category = ''
  handleSearch()
}

function handleAdd() {
  dialogTitle.value = '添加图书'
  resetForm()
  dialogVisible.value = true
}

function handleEdit(row) {
  dialogTitle.value = '编辑图书'
  Object.assign(form, row)
  dialogVisible.value = true
}

async function handleDelete(row) {
  try {
    await ElMessageBox.confirm('确定要删除这本图书吗？', '提示', {
      type: 'warning'
    })
    
    await deleteBook(row._id)
    ElMessage.success('删除成功')
    loadBooks()
  } catch (error) {
    if (error !== 'cancel') {
      console.error('删除失败:', error)
      ElMessage.error(error.message || '删除失败')
    }
  }
}

async function handleSubmit() {
  try {
    await formRef.value.validate()
    submitting.value = true
    
    if (form._id) {
      // 编辑
      await updateBook(form._id, form)
      ElMessage.success('更新成功')
    } else {
      // 添加
      await createBook(form)
      ElMessage.success('添加成功')
    }
    
    dialogVisible.value = false
    loadBooks()
  } catch (error) {
    if (error !== false) {
      console.error('提交失败:', error)
      ElMessage.error(error.message || '提交失败')
    }
  } finally {
    submitting.value = false
  }
}

function resetForm() {
  form._id = ''
  form.title = ''
  form.author = ''
  form.isbn = ''
  form.category = ''
  form.totalCopies = 1
  form.availableCopies = 1
  form.coverUrl = ''
  form.contentUrl = ''
  form.description = ''
  form.tags = []
}
</script>

<style scoped lang="scss">
.books-page {
  padding: 20px;
}

.page-title {
  margin: 0 0 20px 0;
  font-size: 24px;
  font-weight: 600;
  color: #303133;
}

.search-card {
  margin-bottom: 20px;
}

.table-card {
  :deep(.el-card__body) {
    padding: 20px;
  }
}
</style>
