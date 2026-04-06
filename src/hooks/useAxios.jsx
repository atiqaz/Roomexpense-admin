import { useState, useCallback } from 'react'
import apiConfig from '../utils/apiConfig'

const useAxios = () => {
    const [loading, setLoading] = useState(false)
    const [error, setError] = useState(null)

    const request = useCallback(async (method, url, data = null, params = {}) => {
        setLoading(true)
        setError(null)
        try {
            const response = await apiConfig({ method, url, data, params })
            return response.data
        } catch (err) {
            const msg = err.response?.data?.error || err.message || 'Something went wrong'
            setError(msg)
            throw err
        } finally {
            setLoading(false)
        }
    }, [])

    const get = useCallback((url, params = {}) => request('GET', url, null, params), [request])
    const post = useCallback((url, data) => request('POST', url, data), [request])
    const put = useCallback((url, data) => request('PUT', url, data), [request])
    const del = useCallback((url) => request('DELETE', url), [request])

    return { get, post, put, del, loading, error }
}

export default useAxios
