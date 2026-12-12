import { z } from 'zod'
import {
    githubErrorSchema,
    profileSchema,
    searchReposResponseSchema,
    userRepoSchema,
    type Profile,
    type Repo,
    type UserRepo,
} from '../schemas/github'

const API_URL = 'https://api.github.com'

export type Player = {
    profile: Profile
    score: number
}

function rateLimitMessage(res: Response): string | null {
    const remaining = res.headers.get('x-ratelimit-remaining')
    const reset = Number(res.headers.get('x-ratelimit-reset'))

    if ((res.status !== 403 && res.status !== 429) || remaining !== '0') {
        return null
    }

    const resetAt =
        Number.isFinite(reset) && reset > 0
            ? ` Try again after ${new Date(reset * 1000).toLocaleTimeString()}.`
            : ' Try again later.'

    return `GitHub API rate limit reached (60 requests per hour).${resetAt}`
}

async function getJson<T>(url: string, schema: z.ZodType<T>, notFoundMessage?: string): Promise<T> {
    const res = await fetch(url)
    const body: unknown = await res.json().catch(() => null)

    if (!res.ok) {
        const limited = rateLimitMessage(res)
        if (limited) throw new Error(limited)
        if (res.status === 404 && notFoundMessage) throw new Error(notFoundMessage)

        const apiError = githubErrorSchema.safeParse(body)
        throw new Error(
            apiError.success ? apiError.data.message : `GitHub API error (${res.status})`,
        )
    }

    const parsed = schema.safeParse(body)
    if (!parsed.success) {
        console.error('Unexpected GitHub response', url, z.prettifyError(parsed.error))
        throw new Error('GitHub returned data in an unexpected format.')
    }

    return parsed.data
}

function getProfile(username: string): Promise<Profile> {
    return getJson(
        `${API_URL}/users/${encodeURIComponent(username)}`,
        profileSchema,
        `${username} doesn't exist`,
    )
}

function getRepos(username: string): Promise<UserRepo[]> {
    return getJson(
        `${API_URL}/users/${encodeURIComponent(username)}/repos?per_page=100`,
        z.array(userRepoSchema),
        `${username} doesn't exist`,
    )
}

function getStarCount(repos: UserRepo[]): number {
    return repos.reduce((count, { stargazers_count }) => count + stargazers_count, 0)
}

function calculateScore(followers: number, repos: UserRepo[]): number {
    return followers * 3 + getStarCount(repos)
}

async function getUserData(username: string): Promise<Player> {
    const [profile, repos] = await Promise.all([getProfile(username), getRepos(username)])

    return {
        profile,
        score: calculateScore(profile.followers, repos),
    }
}

export async function battle(
    playerOne: string,
    playerTwo: string,
): Promise<[winner: Player, loser: Player]> {
    const [one, two] = await Promise.all([getUserData(playerOne), getUserData(playerTwo)])

    return one.score >= two.score ? [one, two] : [two, one]
}

export async function fetchPopularRepos(language: string): Promise<Repo[]> {
    const params = new URLSearchParams({
        q: `stars:>1 language:${language}`,
        sort: 'stars',
        order: 'desc',
        type: 'Repositories',
    })

    const { items } = await getJson(
        `${API_URL}/search/repositories?${params}`,
        searchReposResponseSchema,
    )

    return items
}

export function getErrorMessage(error: unknown): string {
    return error instanceof Error ? error.message : 'Something went wrong.'
}
