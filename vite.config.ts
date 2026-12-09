import { networkInterfaces } from 'node:os'
import tailwindcss from '@tailwindcss/vite'
import basicSsl from '@vitejs/plugin-basic-ssl'
import react from '@vitejs/plugin-react'
import { defineConfig, type Plugin } from 'vite'

const PORT = 43141

/** Pusty lub `/` zostawia serwer deweloperski i zwykły build w korzeniu. GitHub Pages ustawia `/TerraMathematica/`. */
function pagesBase(): string {
  const raw = process.env.VITE_BASE?.trim()
  if (!raw || raw === '/') return '/'
  const withSlash = raw.startsWith('/') ? raw : `/${raw}`
  return withSlash.endsWith('/') ? withSlash : `${withSlash}/`
}

function lanIps(): string[] {
  const ips: string[] = []
  for (const addrs of Object.values(networkInterfaces())) {
    for (const a of addrs ?? []) {
      if (a.family === 'IPv4' && !a.internal) ips.push(a.address)
    }
  }
  return ips
}

function lanHostsPlugin(): Plugin {
  return {
    name: 'lan-hosts',
    configureServer(server) {
      server.middlewares.use('/__dev-hosts', (_req, res) => {
        const ips: string[] = []
        for (const addrs of Object.values(networkInterfaces())) {
          for (const a of addrs ?? []) {
            if (a.family === 'IPv4' && !a.internal) ips.push(a.address)
          }
        }
        res.setHeader('Content-Type', 'application/json')
        res.setHeader('Cache-Control', 'no-store')
        res.end(JSON.stringify({ protocol: 'https', port: PORT, ips }))
      })
    },
  }
}

export default defineConfig({
  base: pagesBase(),
  plugins: [
    react(),
    tailwindcss(),
    basicSsl({
      name: 'terramathematica-lan',
      domains: ['localhost', '127.0.0.1', '::1', ...lanIps()],
    }),
    lanHostsPlugin(),
  ],
  server: {
    host: '0.0.0.0',
    port: PORT,
    strictPort: true,
    allowedHosts: true,
    headers: {
      'Cache-Control': 'no-store',
    },
    hmr: {
      overlay: true,
    },
  },
  preview: {
    host: '0.0.0.0',
    port: PORT,
    strictPort: true,
  },
})
