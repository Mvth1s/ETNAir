/**
 * Thin wrapper around fetch.
 * Reads baseUrl and token from the auth store so every view
 * can call get/post/put without worrying about headers.
 */
import { useAuthStore } from '@/stores/auth'

function buildHeaders(authenticated = false) {
  const auth = useAuthStore()
  const headers = { 'Content-Type': 'application/json' }
  if (authenticated && auth.token) {
    headers['Authorization'] = `Bearer ${auth.token}`
  }
  return headers
}

async function request(method, path, { body, authenticated = false } = {}) {
  const auth = useAuthStore()
  const url = auth.baseUrl + path

  const res = await fetch(url, {
    method,
    headers: buildHeaders(authenticated),
    body: body ? JSON.stringify(body) : undefined,
  })

  const data = await res.json()
  return { status: res.status, statusText: res.statusText, data }
}

export const apiClient = {
  get:  (path, opts)        => request('GET',  path, opts),
  post: (path, body, opts)  => request('POST', path, { body, ...opts }),
  put:  (path, body, opts)  => request('PUT',  path, { body, ...opts }),
}