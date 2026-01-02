import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
    plugins: [react()],
    base: '/-Projects-pos-shadow/',
    server: {
        port: 5173,
        host: true
    }
})
