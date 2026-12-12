import { z } from 'zod'

// Only the fields the app reads. Zod strips the rest of GitHub's payload.

export const ownerSchema = z.object({
    login: z.string(),
    avatar_url: z.url(),
})

export const repoSchema = z.object({
    id: z.number(),
    owner: ownerSchema,
    html_url: z.url(),
    stargazers_count: z.number(),
    forks: z.number(),
    open_issues: z.number(),
})

export const searchReposResponseSchema = z.object({
    items: z.array(repoSchema),
})

export const profileSchema = z.object({
    login: z.string(),
    avatar_url: z.url(),
    html_url: z.url(),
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
