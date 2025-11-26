/**
 * Configuration for reCAPTCHA validation
 */
export interface RecaptchaConfig {
  siteKey?: string;
  secretKey?: string;
}

/**
 * Validate a reCAPTCHA token with Google's API
 * 
 * Verifies the reCAPTCHA response token against Google's siteverify endpoint.
 * If reCAPTCHA is not configured (missing siteKey/secretKey), this function
 * will silently pass validation.
 * 
 * @param token - The reCAPTCHA response token from the client
 * @param config - reCAPTCHA configuration with siteKey and secretKey
 * @throws Error with message 'Invalid captcha. Please try again.' if validation fails
 * 
 * @example
 * ```ts
 * try {
 *   await validateRecaptcha(req.body.recaptchaToken, {
 *     siteKey: process.env.RECAPTCHA_SITE_KEY,
 *     secretKey: process.env.RECAPTCHA_SECRET_KEY
 *   });
 *   // reCAPTCHA validated successfully
 * } catch (error) {
 *   // Invalid reCAPTCHA
 * }
 * ```
 */
export async function validateRecaptcha(
  token: string | undefined,
  config: RecaptchaConfig
): Promise<void> {
  // If reCAPTCHA is not configured, skip validation
  if (!config.siteKey || !config.secretKey) {
    return;
  }

  if (!token) {
    throw new Error('Invalid captcha. Please try again.');
  }

  const params = new URLSearchParams({
    secret: config.secretKey,
    response: token,
  });

  const response = await fetch(
    `https://www.google.com/recaptcha/api/siteverify?${params}`,
    {
      method: 'POST',
    }
  );

  const { success } = await response.json();

  if (!success) {
    throw new Error('Invalid captcha. Please try again.');
  }
}
