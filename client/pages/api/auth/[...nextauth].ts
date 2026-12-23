import NextAuth from "next-auth"
import GoogleProvider from "next-auth/providers/google"
import GithubProvider from "next-auth/providers/github"


export const authOptions = {
    providers: [
        GoogleProvider({
            clientId: process.env.GOOGLE_CLIENT_ID || '',
            clientSecret: process.env.GOOGLE_CLIENT_SECRET || '',
            // NextAuth's default 3.5s is too short on slower networks and makes sign-in fail silently.
            httpOptions: { timeout: 15000 },
        }),
        GithubProvider({
            clientId: process.env.GITHUB_CLIENT_ID || '',
            clientSecret: process.env.GITHUB_CLIENT_SECRET || '',
            httpOptions: { timeout: 15000 },
        })
    ],
    secret: process.env.NEXTAUTH_SECRET,
}
export default NextAuth(authOptions);