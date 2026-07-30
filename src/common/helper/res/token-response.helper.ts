export function token_response<T>(message: string, token: string) {
    return {
        message: message,
        token: token
    }
}