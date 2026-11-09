import { initializeApp } from 'firebase/app'
import { getAuth } from 'firebase/auth'
import { env } from '@/lib/env'

const app = initializeApp({
    apiKey: env.firebase.apiKey,
    authDomain: env.firebase.authDomain,
    projectId: env.firebase.projectId,
    appId: env.firebase.appId,
})

export const auth = getAuth(app)