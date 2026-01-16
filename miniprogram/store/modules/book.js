const state = {
  bookList: [],
  currentBook: null,
  searchHistory: uni.getStorageSync('searchHistory') || []
}

const mutations = {
  SET_BOOK_LIST(state, list) {
    state.bookList = list
  },
  SET_CURRENT_BOOK(state, book) {
    state.currentBook = book
  },
  ADD_SEARCH_HISTORY(state, keyword) {
    if (!keyword) return
    const index = state.searchHistory.indexOf(keyword)
    if (index > -1) {
      state.searchHistory.splice(index, 1)
    }
    state.searchHistory.unshift(keyword)
    if (state.searchHistory.length > 10) {
      state.searchHistory = state.searchHistory.slice(0, 10)
    }
    uni.setStorageSync('searchHistory', state.searchHistory)
  },
  CLEAR_SEARCH_HISTORY(state) {
    state.searchHistory = []
    uni.removeStorageSync('searchHistory')
  }
}

const actions = {
  setBookList({ commit }, list) {
    commit('SET_BOOK_LIST', list)
  },
  setCurrentBook({ commit }, book) {
    commit('SET_CURRENT_BOOK', book)
  },
  addSearchHistory({ commit }, keyword) {
    commit('ADD_SEARCH_HISTORY', keyword)
  },
  clearSearchHistory({ commit }) {
    commit('CLEAR_SEARCH_HISTORY')
  }
}

const getters = {
  bookList: state => state.bookList,
  currentBook: state => state.currentBook,
  searchHistory: state => state.searchHistory
}

export default {
  namespaced: true,
  state,
  mutations,
  actions,
  getters
}
