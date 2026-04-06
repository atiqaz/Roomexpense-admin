import { create } from 'zustand'

const userStore = create((set, get) => ({
  users: null,

  setUsers: (users) => {
    set({ users }) // ✅ correct
  },

  clearUsers: () => {
    set({ users: null }) // optional (logout ke liye useful)
  }
}))

export default userStore