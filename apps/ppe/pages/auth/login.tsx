import type {
  GetServerSidePropsContext,
  InferGetServerSidePropsType,
} from 'next';
import * as Yup from 'yup';
import Link from 'next/link';
import { useFormik } from 'formik';
import { Button } from 'react-daisyui';
import { useRouter } from 'next/router';
import { useTranslation } from 'next-i18next';
import React, { type ReactElement, useEffect, useState, useRef } from 'react';
import type { ComponentStatus } from 'react-daisyui/dist/types';
import { getCsrfToken, signIn, signOut, useSession } from 'next-auth/react';
import { serverSideTranslations } from 'next-i18next/serverSideTranslations';
import env from '@/lib/env';
import type { NextPageWithLayout } from '@saas-monorepo/core';
import { AuthLayout } from '@/components/layouts';
import GithubButton from '@/components/auth/GithubButton';
import GoogleButton from '@/components/auth/GoogleButton';
import { Alert, InputWithLabel, Loading } from '@/components/shared';
import { authProviderEnabled } from '@/lib/auth';
import Head from 'next/head';
import TogglePasswordVisibility from '@/components/shared/TogglePasswordVisibility';
import AgreeMessage from '@/components/auth/AgreeMessage';
import GoogleReCAPTCHA from '@/components/shared/GoogleReCAPTCHA';
import ReCAPTCHA from 'react-google-recaptcha';
import { maxLengthPolicies } from '@/lib/common';
import app from '@/lib/app';

interface Message {
  text: string | null;
  status: ComponentStatus | null;
}

const Login: NextPageWithLayout<
  InferGetServerSidePropsType<typeof getServerSideProps>
> = ({ csrfToken, authProviders, recaptchaSiteKey }) => {
  const router = useRouter();
  const { data: session, status } = useSession();
  const { t } = useTranslation('common');
  const [recaptchaToken, setRecaptchaToken] = useState<string>('');
  const [message, setMessage] = useState<Message>({ text: null, status: null });
  const [isPasswordVisible, setIsPasswordVisible] = useState<boolean>(false);
  const recaptchaRef = useRef<ReCAPTCHA>(null);

  const { error, success, token } = router.query as {
    error: string;
    success: string;
    token: string;
  };

  const redirectUrl = token
    ? `/invitations/${token}`
    : env.redirectIfAuthenticated;

  const handlePasswordVisibility = () => {
    setIsPasswordVisible((prev) => !prev);
  };

  useEffect(() => {
    // Handle logout query parameter
    if (router.query.logout === 'true') {
      localStorage.clear();
      sessionStorage.clear();
      signOut({ redirect: false }).then(() => {
        router.replace('/auth/login', undefined, { shallow: true });
      });
      return;
    }

    // Handle error and success messages
    if (error) {
      setMessage({ text: error, status: 'error' });
    }

    if (success) {
      setMessage({ text: success, status: 'success' });
    }
  }, [error, success, router.query.logout, router]);

  // Enhanced session validation
  useEffect(() => {
    if (status === 'authenticated') {
      if (!session) {
        // Corrupted session - force logout
        signOut({ redirect: false }).then(() => {
          router.push('/auth/login');
        });
      } else {
        // Valid session - redirect
        router.push(redirectUrl);
      }
    }
  }, [status, session, router, redirectUrl]);

  const formik = useFormik({
    initialValues: {
      email: '',
      password: '',
    },
    validationSchema: Yup.object().shape({
      email: Yup.string().required().email().max(maxLengthPolicies.email),
      password: Yup.string().required().max(maxLengthPolicies.password),
    }),
    onSubmit: async (values, { setSubmitting }) => {
      setSubmitting(true);
      const { email, password } = values;

      setMessage({ text: null, status: null });

      const response = await signIn('credentials', {
        email,
        password,
        csrfToken,
        redirect: false,
        callbackUrl: redirectUrl,
        recaptchaToken,
      });

      formik.resetForm();
      recaptchaRef.current?.reset();

      if (response && !response.ok) {
        setMessage({ text: response.error, status: 'error' });
      }

      setSubmitting(false);
    },
  });

  if (status === 'loading') {
    return <Loading />;
  }

  if (status === 'authenticated') {
    router.push(redirectUrl);
  }

  const params = token ? `?token=${token}` : '';

  return (
    <>
      <Head>
        <title>{t('login-title') + app.name}</title>
      </Head>
      {message.text && message.status && (
        <Alert status={message.status} className="mb-5">
          {t(message.text)}
        </Alert>
      )}
      <div className="rounded p-6">
        <div className="flex gap-2 flex-wrap">
          {/* {authProviders.github && <GithubButton />}
          {authProviders.google && <GoogleButton />} */}

          {authProviders.saml && (
            <Link
              href="/auth/sso"
              className="btn bg-[#2C2C2C] border-[#707070] rounded-3xl text-white btn-outline w-full"
            >
              &nbsp;{t('continue-with-saml-sso')}
            </Link>
          )}
        </div>

        {(authProviders.github || authProviders.google) &&
          authProviders.credentials && (
            <div className="divider after:bg-white before:bg-white">
              {t('or')}
            </div>
          )}

        {authProviders.credentials && (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              formik.handleSubmit(e);
            }}
          >
            <div className="space-y-3">
              <InputWithLabel
                type="email"
                label="Email"
                name="email"
                isAuth={true}
                placeholder={t('email')}
                value={formik.values.email}
                error={formik.touched.email ? formik.errors.email : undefined}
                onChange={formik.handleChange}
                id="login-email"
              />
              <div className="relative flex">
                <InputWithLabel
                  isAuth={true}
                  type={isPasswordVisible ? 'text' : 'password'}
                  name="password"
                  placeholder={t('password')}
                  value={formik.values.password}
                  label={
                    <label className="label">
                      <span className="label-text text-white">
                        {t('password')}
                      </span>
                      <span className="label-text-alt">
                        <Link
                          href="/auth/forgot-password"
                          className="text-sm text-primary hover:text-[color-mix(in_oklab,oklch(var(--p)),black_7%)]"
                        >
                          {t('forgot-password')}
                        </Link>
                      </span>
                    </label>
                  }
                  error={
                    formik.touched.password ? formik.errors.password : undefined
                  }
                  onChange={formik.handleChange}
                  id="login-password"
                />
                <TogglePasswordVisibility
                  isPasswordVisible={isPasswordVisible}
                  handlePasswordVisibility={handlePasswordVisibility}
                />
              </div>
              <GoogleReCAPTCHA
                recaptchaRef={recaptchaRef}
                onChange={setRecaptchaToken}
                siteKey={recaptchaSiteKey}
              />
            </div>
            <div className="mt-3 space-y-3">
              <Button
                type="submit"
                className="bg-gradient-to-r from-purple-500 to-blue-500 hover:from-purple-600 hover:to-blue-600 text-white border-none rounded-full px-5 py-2 transition-all duration-300 w-full"
                loading={formik.isSubmitting}
                active={formik.dirty}
                size="md"
                id="sign-in-button"
              >
                {t('sign-in')}
              </Button>
              <AgreeMessage text={t('sign-in')} />
            </div>
          </form>
        )}

        {(authProviders.email || authProviders.saml) && (
          <div className="divider"></div>
        )}

        <div className="space-y-3">
          {authProviders.email && (
            <Link
              href={`/auth/magic-link${params}`}
              className="btn btn-outline w-full dark:border-white dark:text-white"
            >
              &nbsp;{t('sign-in-with-email')}
            </Link>
          )}

          {/* {authProviders.saml && (
            <Link
              href="/auth/sso"
              className="btn btn-outline w-full dark:border-white dark:text-white"
            >
              &nbsp;{t('continue-with-saml-sso')}
            </Link>
          )} */}
        </div>
      </div>
      {/* <p className="text-center text-sm text-white mt-3 dark:border-white dark:text-white">
        {t('dont-have-an-account')}
        <Link
          href={`/auth/join${params}`}
          className="font-medium ml-1 text-[#BA5CFF] underline hover:text-[color-mix(in_oklab,oklch(var(--p)),black_7%)]"
        >
          {t('create-a-free-account')}
        </Link>
      </p> */}
    </>
  );
};

Login.getLayout = function getLayout(page: ReactElement) {
  return (
    <AuthLayout 
      heading="welcome-back" 
      description="log-in-to-account"
      hideRightLogo={true}
    >
      {page}
    </AuthLayout>
  );
};

export const getServerSideProps = async (
  context: GetServerSidePropsContext
) => {
  const { locale } = context;

  return {
    props: {
      csrfToken: await getCsrfToken(context),
      authProviders: authProviderEnabled(),
      recaptchaSiteKey: env.recaptcha.siteKey,
      ...(locale ? await serverSideTranslations(locale, ['common']) : {}),
    },
  };
};

export default Login;
