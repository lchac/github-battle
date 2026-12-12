import { z } from 'zod'

// Only the fields the app reads. Zod strips the rest of GitHub's payload.

// URLs from GitHub end up in href/src: accept only https and GitHub's own hosts.
const githubUrl = z.url({ protocol: /^https$/, hostname: /^github\.com$/ })
const avatarUrl = z.url({ protocol: /^https$/, hostname: /^avatars\.githubusercontent\.com$/ })

// GitHub usernames: letters, digits and hyphens, starting with a letter or digit, 39 max.
// Hyphen placement is left loose so legacy usernames still pass.
export const githubUsernameSchema = z
    .string()
    .trim()
    .regex(/^[A-Za-z0-9][A-Za-z0-9-]{0,38}$/, 'Enter a valid GitHub username.')

export const ownerSchema = z.object({
    login: z.string(),
    avatar_url: avatarUrl,
})

export const repoSchema = z.object({
    id: z.number(),
    owner: ownerSchema,
    html_url: githubUrl,
    stargazers_count: z.number(),
    forks: z.number(),
    open_issues: z.number(),
})

export const searchReposResponseSchema = z.object({
    items: z.array(repoSchema),
})

export const profileSchema = z.object({
    login: z.string(),
    avatar_url: avatarUrl,
    html_url: githubUrl,
    name: z.string().nullable(),
    location: z.string().nullable(),
    company: z.string().nullable(),
    followers: z.number(),
    following: z.number(),
})

export const userRepoSchema = z.object({
    stargazers_count: z.number(),
})

export const githubErrorSchema = z.object({
    message: z.string(),
})

export type Owner = z.infer<typeof ownerSchema>
export type Repo = z.infer<typeof repoSchema>
export type Profile = z.infer<typeof profileSchema>
export type UserRepo = z.infer<typeof userRepoSchema>
