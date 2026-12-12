/** Conventional Commits, as described in CLAUDE.md. */
export default {
    extends: ['@commitlint/config-conventional'],
    rules: {
        'header-max-length': [2, 'always', 72],
    },
}
