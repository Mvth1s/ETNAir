import '@testing-library/jest-dom'

// Global test setup can go here

// Polyfill atob/btoa in test runtime
if (typeof global.atob === 'undefined') {
  global.atob = (data) => Buffer.from(data, 'base64').toString('binary')
}
if (typeof global.btoa === 'undefined') {
  global.btoa = (data) => Buffer.from(data, 'binary').toString('base64')
}

// Mock localStorage for tests if not present
if (typeof global.localStorage === 'undefined') {
  const store = {}
  global.localStorage = {
    getItem: (key) => store[key] || null,
    setItem: (key, value) => { store[key] = String(value) },
    removeItem: (key) => { delete store[key] },
    clear: () => { Object.keys(store).forEach(k => delete store[k]) }
  }
}
