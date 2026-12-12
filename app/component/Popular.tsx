import React from 'react'
import { fetchPopularRepos, getErrorMessage } from '../utils/api'
import { FaUser, FaStar, FaCodeBranch, FaExclamationTriangle } from 'react-icons/fa'
import Card from './Card'
import Loading from './Loading'
import Tooltip from './Tooltip'
import type { Repo } from '../schemas/github'

const languages = ['All', 'JavaScript', 'Ruby', 'Java', 'CSS', 'Python'] as const
type Language = (typeof languages)[number]

type LanguagesNavProps = {
    selected: Language
    onUpdateLanguage: (language: Language) => void
}

type ReposGridProps = {
    repos: Repo[]
}

type PopularState = {
    error: string | null
    repos: Partial<Record<Language, Repo[]>>
}

type PopularAction =
    | { type: 'success'; language: Language; repos: Repo[] }
    | { type: 'error'; error: string }

function LanguagesNav({ selected, onUpdateLanguage }: LanguagesNavProps) {
    
    return (
        <ul className='flex-center'>
            { languages.map((language) => {
                const style: React.CSSProperties = language === selected ? { color: 'rgb(187, 46, 31)' } : {}
                
                return (
                    <li key={language}>
                        <button className='btn-clear nav-link'
                            onClick={() => onUpdateLanguage(language)}
                            style={style}>
                            {language}
                        </button>
                    </li>)
                })
            }
        </ul>
    )
}

function ReposGrid({ repos }: ReposGridProps) {
    return (
        <ul className='grid space-around'>
            {repos.map((repo, index) => {
                const { owner, html_url, stargazers_count, forks, open_issues } = repo
                const { login, avatar_url } = owner

                return (
                    <li key={html_url}>
                        <Card
                            header={`#${index + 1}`}
                            avatar={avatar_url}
                            href={html_url}
                            name={login}>
                            <ul className='card-list'>
                                <li>
                                    <Tooltip text='Github username'>
                                        <FaUser color='rgb(255, 191, 116)' size={22} />
                                        <a href={`https://github.com/${login}`} >
                                            {login}
                                        </a>
                                    </Tooltip>
                                </li>
                                <li>
                                    <FaStar color='rgb(255, 215, 0)' size={22} />
                                    {stargazers_count.toLocaleString()} stars
                                </li>
                                <li>
                                    <FaCodeBranch color='rgb(129, 195, 245)' size={22} />
                                    {forks.toLocaleString()} forks
                                </li>
                                <li>
                                    <FaExclamationTriangle color='rgb(241, 138, 147)' size={22} />
                                    {open_issues.toLocaleString()} open issues
                                </li>
                            </ul>
                        </Card>
                    </li>
                )
            })}
        </ul>
    )
}

function popularReducer(state: PopularState, action: PopularAction): PopularState {
    switch (action.type) {
        case 'success':
            return {
                error: null,
                repos: { ...state.repos, [action.language]: action.repos },
            }
        case 'error':
            return { ...state, error: action.error }
    }
}

export default function Popular() {

    const [selectedLanguage, setSelectedLanguage] = React.useState<Language>('All')

    const [state, dispatch] = React.useReducer(
        popularReducer,
        { error: null, repos: {} }
    )

    const fetchedLanguages = React.useRef<Language[]>([])

    React.useLayoutEffect(() => {
        if (fetchedLanguages.current.includes(selectedLanguage) === false) {
            fetchedLanguages.current.push(selectedLanguage)

            fetchPopularRepos(selectedLanguage)
                .then(repos => dispatch({ type: 'success', language: selectedLanguage, repos }))
                .catch((error: unknown) => dispatch({ type: 'error', error: getErrorMessage(error) }))
        }
    }, [fetchedLanguages, selectedLanguage])

    const repos = state.repos[selectedLanguage]
    const isLoading = !repos && state.error === null

    return (
        <React.Fragment>
            <LanguagesNav
                selected={selectedLanguage}
                onUpdateLanguage={setSelectedLanguage}
            />

            {isLoading && <Loading text='Fetching Repos' />}
            {state.error && <p className='center-text error'>{state.error}</p>}
            {repos && <ReposGrid repos={repos} />}

        </React.Fragment>
    )
}
