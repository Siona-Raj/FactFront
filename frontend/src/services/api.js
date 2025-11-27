import axios from 'axios'

const api = axios.create({
  baseURL: 'http://localhost:5000'
})

export const login = (email) =>
  api.post('/login', { email })

export const getDomains = () =>
  api.get('/domains')

export const getTopStories = (domain, region = 'global') =>
  api.get(`/topstories/${domain}`, { params: { region } })

export default api
