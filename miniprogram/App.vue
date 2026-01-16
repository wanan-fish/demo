<script>
export default {
  onLaunch: function() {
    console.log('App Launch')
    // 初始化应用
    this.checkLogin()
  },
  onShow: function() {
    console.log('App Show')
  },
  onHide: function() {
    console.log('App Hide')
  },
  methods: {
    checkLogin() {
      // 检查登录状态
      const token = uni.getStorageSync('token')
      if (token) {
        // 验证token有效性
        this.$store.dispatch('user/validateToken')
      }
    }
  }
}
</script>

<style lang="scss">
@import '@/uni.scss';

page {
  background-color: #f8f8f8;
  font-size: 16px;
  line-height: 1.6;
}
</style>
