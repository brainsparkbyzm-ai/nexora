import { PrismaClient } from "@prisma/client"
import { PrismaNeon } from "@prisma/adapter-neon"
import { PrismaPg } from "@prisma/adapter-pg"

declare global {
	// eslint-disable-next-line no-var
	var __nexoraPrisma: PrismaClient | undefined
}

function usesLocalPostgres(connectionString: string): boolean {
	try {
		const hostname = new URL(connectionString).hostname.toLowerCase()
		return hostname === "localhost" || hostname === "127.0.0.1" || hostname === "postgres"
	} catch {
		return false
	}
}

function createPrismaClient() {
	const connectionString = process.env.DATABASE_URL

	if (!connectionString) {
		throw new Error("DATABASE_URL is not configured.")
	}

	// Use TCP for local/self-hosted PostgreSQL (including isolated CI); use
	// Neon’s serverless driver for hosted Neon deployments.
	const adapter = usesLocalPostgres(connectionString)
		? new PrismaPg({ connectionString })
		: new PrismaNeon({ connectionString })

	return new PrismaClient({
		adapter,
	})
}

export const prisma =
	globalThis.__nexoraPrisma ?? createPrismaClient()

if (process.env.NODE_ENV !== "production") {
	globalThis.__nexoraPrisma = prisma
}
