const state = {
  borrowList: [],
  currentBorrow: null
}

const mutations = {
  SET_BORROW_LIST(state, list) {
    state.borrowList = list
  },
  SET_CURRENT_BORROW(state, borrow) {
    state.currentBorrow = borrow
  }
}

const actions = {
  setBorrowList({ commit }, list) {
    commit('SET_BORROW_LIST', list)
  },
  setCurrentBorrow({ commit }, borrow) {
    commit('SET_CURRENT_BORROW', borrow)
  }
}

const getters = {
  borrowList: state => state.borrowList,
  currentBorrow: state => state.currentBorrow,
  activeBorrows: state => state.borrowList.filter(b => b.status !== 'returned')
}

export default {
  namespaced: true,
  state,
  mutations,
  actions,
  getters
}
