const REPO_URL = 'https://github.com/lchac/github-battle'

const builtAt = new Date(__BUILD_TIME__).toLocaleString(undefined, {
    dateStyle: 'medium',
    timeStyle: 'short',
})

export default function Footer() {
    return (
        <footer className='footer'>
            v{__APP_VERSION__}
            {' · '}
            {__COMMIT_SHA__ === 'unknown' ? (
                __COMMIT_SHA__
            ) : (
                <a className='link' href={`${REPO_URL}/commit/${__COMMIT_SHA__}`}>
                    {__COMMIT_SHA__}
                </a>
            )}
            {' · built '}
            <time dateTime={__BUILD_TIME__}>{builtAt}</time>
        </footer>
    )
}
