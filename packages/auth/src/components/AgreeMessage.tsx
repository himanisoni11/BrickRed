interface AgreeMessageProps {
    text: string;
}

/**
 * Terms of Service & Privacy Policy agreement message
 * 
 * Displays a message indicating user agreement to terms and privacy policy
 * when performing an authentication action (sign in, sign up, etc.)
 * 
 * @param props.text - The action text (e.g., "sign in", "create account")
 */
export function AgreeMessage({ text }: AgreeMessageProps) {
    return (
        <p className="text-sm text-center text-gray-600 dark:text-gray-400">
            By clicking &quot;{text}&quot;, you agree to our{' '}
            <a
                rel="noopener noreferrer"
                target="_blank"
                href={process.env.NEXT_PUBLIC_TERMS_URL || '/terms'}
                className="font-medium text-primary underline hover:opacity-80"
            >
                Terms of Service
            </a>{' '}
            and{' '}
            <a
                rel="noopener noreferrer"
                target="_blank"
                href={process.env.NEXT_PUBLIC_PRIVACY_URL || '/privacy'}
                className="font-medium text-primary underline hover:opacity-80"
            >
                Privacy Policy
            </a>
        </p>
    );
}
