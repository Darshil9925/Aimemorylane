import { Redis } from "@upstash/redis"

const url = process.env.UPSTASH_REDIS_REST_URL
const token = process.env.UPSTASH_REDIS_REST_TOKEN

/**
 * Shared Upstash Redis client, used for sign-in records and daily limits.
 * Null when the keys aren't set, so the app still runs without Redis.
 */
export const redis = url && token ? new Redis({ url, token }) : null
