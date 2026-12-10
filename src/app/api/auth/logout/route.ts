import { apiSuccess } from "@/lib/apiResponse"
import { enforceSameOriginMutation } from "@/lib/requestSecurity"
import { clearSessionCookie } from "@/lib/auth"

export async function POST(request: Request) {
  const originFailure = enforceSameOriginMutation(request)
  if (originFailure) return originFailure
	await clearSessionCookie()
	return apiSuccess({ status: "logged_out" })
}
