import axios from 'axios'

const apiBase = import.meta.env.VITE_API_URL || 'http://localhost:4000'

export function createClient(getToken) {
  const client = axios.create({ baseURL: apiBase })
  client.interceptors.request.use((config) => {
    const token = getToken()
    if (token) config.headers.Authorization = `Bearer ${token}`
    return config
  })
  return client
}


