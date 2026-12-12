import { execSync } from 'node:child_process'
import { readFileSync } from 'node:fs'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

const { version } = JSON.parse(
    readFileSync(new URL('./package.json', import.meta.url), 'utf8'),
) as {
    version: string
}

// Netlify sets COMMIT_REF; locally and in CI, ask git.
function commitSha(): string {
    const fromNetlify = process.env['COMMIT_REF']
    if (fromNetlify) return fromNetlify.slice(0, 7)

    try {
        return execSync('git rev-parse --short HEAD', { encoding: 'utf8' }).trim()
    } catch {
        return 'unknown'
    }
}

export default defineConfig({
    plugins: [react()],
    define: {
        __APP_VERSION__: JSON.stringify(version),
        __COMMIT_SHA__: JSON.stringify(commitSha()),
        __BUILD_TIME__: JSON.stringify(new Date().toISOString()),
    },
})
