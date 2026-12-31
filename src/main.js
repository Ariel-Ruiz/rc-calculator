import Vue from 'vue'
import App from './App.vue'
import router from './router'
import tip from './directives/tip'
import './styles/styles.css'

Vue.config.productionTip = false
Vue.directive('tip', tip)

new Vue({
  router,
  render: h => h(App)
}).$mount('#app')
