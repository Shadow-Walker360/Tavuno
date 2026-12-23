const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL?.replace(/\/+$/, "");

export interface LoginInput {
    email: string;
    password: string;
    rememberMe?: boolean;
}

export interface RegisterInput {
    firstName: string;
    lastName: string;
    email: string;
    phoneNumber: string;
    password: string;
    business: {
        name: string;
        stage: "OPERATING" | "PLANNING";
        countryCode: "KE";
        categoryCodes: string[];
    };
}

/**
 * Extracts safe, useful validation messages from Nestjs responses. Responses bodies are treated as untrusted input.
 */

function geetApiErrorMessage(payload: unknown): string | undefined{
    if(
        typeof payload !== "object" || payload === null || !("message" in payload)
    ) {
        return undefined;
    }

    const message = payload.message;

    if (typeof message === "string" ) {
        return message;
    }

    if (Array.isArray(message)) {
        const messages = message.filter((item): item is string => typeof item === "string",);
        return message.length > 0 ? messages.join(" "): undefined;
    }

    return undefined;
}

/**
 * Sends an authenticated API request and translates server errors into messages suitable for the user interface
 */

async function authRequest(endpoint: string, body?: unknown,): Promise<Response>{
    if (!API_BASE_URL) {
        throw new Error("The authentication service is not configured.");
    }
    try {
    const response = await fetch(`${API_BASE_URL}/auth/${endpoint}`, {
        method: body === undefined ? "GET" : "POST",
        credentials: "include",
        ...(body !== undefined && {
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(body),
        }),
    });


        if (!response.ok) {
            const payload: unknown = await response.json().catch(() => null);
            
            throw new Error( geetApiErrorMessage(payload) ?? "Something went wrong. Please try again.",);
        }

        return response;
    } catch (error) {
        if (error instanceof Error && error.message !== "Failed to fetch") {
            throw error;
        }

        throw new Error(
            "Unable to connect to TAVUNO. please check your internet connection and try again"
        );
    }
}

/**
 * Authenticates a user and allows the browser to receive its HTTP-only session cookie. Thte session token isnever exposed to frontend code. 
 */

export async function loginUser(input: LoginInput): Promise<void> {
    await authRequest ("login", {
        emai: input.email,
        password: input.password,
        rememberMe: input.rememberMe ?? false,
    });
}

/**
 * Creates a user account, business tenant, categories and owner membership. Session creation remains a separate
 login operation. */

 export async function registerUser(input: RegisterInput): Promise<void>{
    await authRequest("register", input);
 }

 /**
  * Retrieves the current authenticated session profile.
  */

 export async function getCurrentUser(): Promise<unknown>{
    const response = await authRequest("me");
    return response.json();
 }

 /**
  * Revokes the current session and clears its browser cookie.
  */
 export async function logoutUser(): Promise<void> {
    await authRequest("logout", {});
 }