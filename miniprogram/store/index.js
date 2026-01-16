import Vue from 'vue'
import Vuex from 'vuex'
import user from './modules/user'
import book from './modules/book'
import borrow from './modules/borrow'

Vue.use(Vuex)

const store = new Vuex.Store({
  modules: {
    user,
    book,
    borrow
  },
  state: {
    loading: false
  },
  mutations: {
    SET_LOADING(state, loading) {
      state.loading = loading
    }
  },
  actions: {
    setLoading({ commit }, loading) {
      commit('SET_LOADING', loading)
    }
  }
})

export default store
