import axios from 'axios'

/**
 * Axios instance configured for the Spring Boot backend.
 *
 * Base URL is read from the VITE_API_BASE_URL environment variable
 * (set in .env) so no credentials are hardcoded.
 *
 * During local development, Vite proxies /api to localhost:10000
 * so VITE_API_BASE_URL can be left empty.
 */
const apiClient = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || '',
  timeout: 15000,
  headers: {
    'Content-Type': 'application/json',
  },
})

// ─── Response Interceptor ─────────────────────────────────────────────────────
apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    const message =
      error.response?.data?.message ||
      error.message ||
      'An unexpected error occurred'
    return Promise.reject(new Error(message))
  }
)

// ─── API Functions ─────────────────────────────────────────────────────────────

/**
 * Fetch all persons (developers) from the graph database.
 */
export const fetchPersons = () =>
  apiClient.get('/api/persons').then((r) => r.data)

/**
 * Fetch a single person by ID.
 */
export const fetchPerson = (id) =>
  apiClient.get(`/api/persons/${id}`).then((r) => r.data)

/**
 * Fetch project recommendations for a person.
 * Uses multi-hop graph traversal:
 *   Person → KNOWS → Skill ← REQUIRES ← Project → BELONGS_TO → Category
 */
export const fetchRecommendations = (personId) =>
  apiClient.get(`/api/recommendations/${personId}`).then((r) => r.data)

/**
 * Fetch graph visualization data (nodes + edges) for a person.
 */
export const fetchGraphData = (personId) =>
  apiClient.get(`/api/graph/${personId}`).then((r) => r.data)

export default apiClient
