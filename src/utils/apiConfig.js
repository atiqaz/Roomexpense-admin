import axios from 'axios'

// export const BASEURL = "http://192.168.1.57:2001/api"
export const BASEURL = "https://projects.fzeetechz.com/atiqtest/api"

const apiConfig = axios.create({
    baseURL: BASEURL,
    headers: {
        "Content-Type": "application/json"
    }
})

// Automatically attach token to every request
apiConfig.interceptors.request.use((config) => {
    const state = JSON.parse(localStorage.getItem('auth-storage') || '{}')
    const token = state?.state?.token
    if (token) {
        config.headers.Authorization = `Bearer ${token}`
    }
    return config
})

// Handle 401 globally
apiConfig.interceptors.response.use(
    (response) => response,
    (error) => {
        if (error.response?.status === 401) {
            // localStorage.removeItem('auth-storage')
            // window.location.href = '/auth/sign-in'
        }
        return Promise.reject(error)
    }
)

export default apiConfig