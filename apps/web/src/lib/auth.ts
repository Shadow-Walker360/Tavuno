const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL;

interface LoginInput {
    email: string;
    password: string;
    rememberMe?: boolean;
}

/**
 * Extracts a useful message from NestJS error responses without trusting the response payload's shape.
 */
function getApiErrorMessage(payload: unknown): string | undefined {
    if (
        typeof payload !== "object" ||
        payload === null ||
        !("message" in payload)
    ) {
        return undefined;
    }

    const message = payload.message;

    if (typeof message === "string") {
        return message;
    }

    if (Array.isArray(message)) {
        const messages = message.filter(
            (item): item is string => typeof item === "string",
        );

        return messages.length > 0 ? messages.join(" ") : undefined;
    }

    return undefined;
}

/**
 * Authenticates a user and allows the API to establish its HTTP-only session cookie in the browser.
 */
export async function loginUser(input: LoginInput): Promise<void> {
    if (!API_BASE_URL) {
        throw new Error("The authentication service is not configured.");
    }

    let response: Response;

    try {
        response = await fetch(`${API_BASE_URL}/auth/login`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
            },
            credentials: "include",
            body: JSON.stringify({
                email: input.email,
                password: input.password,
            }),
        });
    } catch {
        throw new Error(
            "Unable to connect to Tavuno. Check that the API server is running.",
        );
    }

    if (!response.ok) {
        const payload: unknown = await response.json().catch(() => null);

        throw new Error(
            getApiErrorMessage(payload) ?? "Sign-in failed. Please try again.",
        );
    }
}
