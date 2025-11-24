import React, { type ReactElement, useEffect, useState } from 'react';
import type { NextPageWithLayout } from '@saas-monorepo/core';
import { GetServerSidePropsContext } from 'next';
import { serverSideTranslations } from 'next-i18next/serverSideTranslations';
import env from '@/lib/env';
import Head from 'next/head';
import Link from 'next/link';
import { useTheme } from '@saas-monorepo/core';
import app from '@/lib/app';
import Image from 'next/image';

const Home1: NextPageWithLayout = () => {
  const { toggleTheme, selectedTheme } = useTheme();

  // Use the same isMobile detection as DrawerMenuList (mobile: width < 1024)
  const [isMobile, setIsMobile] = useState(false);
  useEffect(() => {
    const checkMobile = () => setIsMobile(window.innerWidth < 1024);
    checkMobile();
    window.addEventListener('resize', checkMobile);
    return () => window.removeEventListener('resize', checkMobile);
  }, []);

  // Add animation on scroll effect
  useEffect(() => {
    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('animate-in');
        }
      });
    }, { threshold: 0.1 });

    document.querySelectorAll('.animate-on-scroll').forEach(el => {
      observer.observe(el);
    });

    return () => observer.disconnect();
  }, []);

  return (
    <>
      <Head>
        <title>Focus on Your Vision | BrickRed Systems</title>
        <meta name="description" content="Enterprise SaaS solutions for PPE compliance and farm management" />
        
        {/* Add custom styles for animations */}
        <style jsx global>{`
          @keyframes float {
            0% { transform: translateY(0px); }
            50% { transform: translateY(-10px); }
            100% { transform: translateY(0px); }
          }
          
          @keyframes pulse-subtle {
            0% { transform: scale(1); }
            50% { transform: scale(1.03); }
            100% { transform: scale(1); }
          }
          
          @keyframes fadeInUp {
            from { opacity: 0; transform: translateY(20px); }
            to { opacity: 1; transform: translateY(0); }
          }
          
          .animate-on-scroll {
            opacity: 0;
            transform: translateY(20px);
            transition: opacity 0.8s ease, transform 0.8s ease;
          }
          
          .animate-in {
            opacity: 1;
            transform: translateY(0);
          }
          
          .animate-float {
            animation: float 6s ease-in-out infinite;
          }
          
          .animate-pulse-subtle {
            animation: pulse-subtle 3s ease-in-out infinite;
          }
          
          .stagger-1 { transition-delay: 0.2s; }
          .stagger-2 { transition-delay: 0.4s; }
          .stagger-3 { transition-delay: 0.6s; }
          
          .hover-lift {
            transition: transform 0.3s ease, box-shadow 0.3s ease;
          }
          
          .hover-lift:hover {
            transform: translateY(-5px);
            box-shadow: 0 10px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04);
          }
        `}</style>
      </Head>

      <div className="min-h-screen flex flex-col">
        {/* Navigation */}
        <header className="border-b border-base-200 sticky top-0 z-50 bg-base-100/95 backdrop-blur-sm">
          <div className="container mx-auto">
            <div className="navbar px-0 sm:px-1 flex flex-col sm:flex-row items-stretch sm:items-center min-h-[80px] sm:min-h-0">
              <div className="flex-1 flex flex-row items-center">
                <Link
                  href="/"
                  className="btn btn-ghost text-xl normal-case flex items-center gap-2 whitespace-nowrap leading-tight"
                  style={{ wordBreak: 'keep-all', whiteSpace: 'nowrap' }}
                >
                  <Image
                    src={app.logoUrl}
                    className="h-10 w-auto"
                    alt={app.name}
                    width={40}
                    height={40}
                  />
                  <span className="font-bold text-left">
                    BrickRed Systems
                  </span>
                </Link>
                {/* Mobile: theme switch next to title */}
                {isMobile && env.darkModeEnabled && (
                  <button
                    className="ml-3 bg-none p-0 rounded-lg flex items-center justify-center transition-transform hover:rotate-12"
                    onClick={toggleTheme}
                    aria-label="Toggle theme"
                  >
                    <selectedTheme.icon className="w-5 h-5" />
                  </button>
                )}
              </div>
              <div className="flex-none w-full sm:w-auto">
                <ul className={`menu menu-horizontal flex flex-row items-stretch gap-2 sm:gap-4 w-full sm:w-auto`}>
                  {/* Desktop: theme switch to the left of buttons, vertically centered */}
                  {!isMobile && env.darkModeEnabled && (
                    <li className="flex items-center justify-center h-full">
                      <button
                        className="mr-2 bg-none p-0 rounded-lg flex items-center justify-center transition-transform hover:rotate-12"
                        style={{ alignSelf: 'center', marginTop: '8px' }}
                        onClick={toggleTheme}
                        aria-label="Toggle theme"
                      >
                        <selectedTheme.icon className="w-5 h-5" />
                      </button>
                    </li>
                  )}
                  <li className={isMobile ? 'flex-1' : ''}>
                    <Link
                      href="/auth/join"
                      className={`btn btn-primary btn-md py-3 px-2 sm:px-4 text-white transition-all hover:shadow-lg hover:scale-105 ${isMobile ? 'w-full' : 'sm:w-auto'}`}
                    >
                      Sign up
                    </Link>
                  </li>
                  <li className={isMobile ? 'flex-1' : ''}>
                    <Link
                      href="/auth/login"
                      className={`btn btn-primary dark:border-zinc-600 dark:border-2 dark:text-zinc-200 btn-outline py-3 px-2 sm:px-4 btn-md transition-all hover:shadow-md ${isMobile ? 'w-full' : 'sm:w-auto'}`}
                    >
                      Sign in
                    </Link>
                  </li>
                </ul>
              </div>
            </div>
          </div>
        </header>

        {/* Hero Section */}
        <section className="py-16 md:py-24 bg-gradient-to-r from-base-100 to-base-200 overflow-hidden">
          <div className="container mx-auto px-4">
            <div className="flex flex-col md:flex-row items-center">
              <div className="md:w-1/2 mb-8 md:mb-0 animate-on-scroll">
                <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold mb-4 bg-clip-text text-transparent bg-gradient-to-r from-primary to-secondary">
                  Enterprise Solutions for Modern Challenges
                </h1>
                <p className="text-lg md:text-xl mb-6 text-base-content/80 max-w-xl">
                  Powerful, intuitive software that transforms how you operate. Whether you're 
                  managing complex farm operations or ensuring workplace safety compliance, 
                  our platform adapts to your unique needs.
                </p>
                <div className="flex flex-col sm:flex-row gap-4">
                  <Link 
                    href="/auth/join" 
                    className="btn btn-primary btn-lg group animate-pulse-subtle"
                  >
                    <span className="transition-transform group-hover:translate-x-1">Get Started</span>
                    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-5 h-5 ml-2 transition-transform group-hover:translate-x-1">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M13.5 4.5L21 12m0 0l-7.5 7.5M21 12H3" />
                    </svg>
                  </Link>
                  <Link 
                    href="#features" 
                    className="btn btn-outline btn-lg group"
                  >
                    Learn More
                    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-5 h-5 ml-2 transition-transform group-hover:translate-y-1">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 13.5L12 21m0 0l-7.5-7.5M12 21V3" />
                    </svg>
                  </Link>
                </div>
              </div>
              <div className="md:w-1/2 flex justify-center animate-on-scroll stagger-1">
                <div className="relative w-full max-w-md h-72 md:h-96">
                  <div className="absolute inset-0 bg-primary/10 rounded-xl transform rotate-3 animate-float" style={{animationDelay: "0.5s"}}></div>
                  <div className="absolute inset-0 bg-secondary/10 rounded-xl transform -rotate-3 animate-float" style={{animationDelay: "0s"}}></div>
                  {/* Dashboard Preview Placeholder with animation */}
                  <div className="absolute inset-0 flex items-center justify-center rounded-lg shadow-xl bg-gradient-to-br from-blue-100 to-blue-200 dark:from-blue-900 dark:to-blue-800 overflow-hidden">
                    <div className="absolute inset-0 opacity-20">
                      <div className="absolute top-0 left-0 w-full h-full bg-grid-primary/30 bg-[size:20px_20px]" style={{backgroundImage: "radial-gradient(circle, rgba(0,0,0,0.1) 1px, transparent 1px)"}}></div>
                    </div>
                    <div className="text-center p-6 z-10 relative">
                      <div className="text-2xl font-bold mb-2">Powerful Dashboard</div>
                      <p className="text-sm opacity-70 mb-6">Real-time analytics and management tools</p>
                      <div className="grid grid-cols-2 gap-3">
                        <div className="bg-white dark:bg-gray-700 h-16 rounded-md shadow-sm transform transition-all hover:-translate-y-1 hover:shadow-md"></div>
                        <div className="bg-white dark:bg-gray-700 h-16 rounded-md shadow-sm transform transition-all hover:-translate-y-1 hover:shadow-md" style={{transitionDelay: "0.1s"}}></div>
                        <div className="bg-primary/20 dark:bg-primary/30 h-12 rounded-md shadow-sm transform transition-all hover:-translate-y-1 hover:shadow-md" style={{transitionDelay: "0.2s"}}></div>
                        <div className="bg-primary/20 dark:bg-primary/30 h-12 rounded-md shadow-sm transform transition-all hover:-translate-y-1 hover:shadow-md" style={{transitionDelay: "0.3s"}}></div>
                      </div>
                      <div className="mt-6 bg-white/30 dark:bg-white/10 h-4 w-3/4 mx-auto rounded-full overflow-hidden">
                        <div className="bg-primary h-full w-2/3 rounded-full"></div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Feature Sections */}
        <section id="features" className="py-24 bg-base-100">
          <div className="container mx-auto px-4">
            <h2 className="text-3xl md:text-4xl font-bold text-center mb-4 animate-on-scroll">
              Choose Your Solution
            </h2>
            <p className="text-center text-lg text-base-content/70 max-w-2xl mx-auto mb-16 animate-on-scroll stagger-1">
              Our specialized platforms cater to distinct industry needs, providing targeted solutions 
              for both agricultural management and workplace safety compliance.
            </p>
            
            {/* Farm Management Section */}
            <div className="flex flex-col md:flex-row items-center mb-32 animate-on-scroll">
              <div className="md:w-1/2 mb-8 md:mb-0 md:pr-12">
                <div className="inline-block mb-2 text-sm font-semibold bg-green-100 dark:bg-green-900 text-green-800 dark:text-green-200 px-3 py-1 rounded-full">
                  Agricultural Solution
                </div>
                <h3 className="text-2xl md:text-3xl font-bold mb-4">Farm Management Platform</h3>
                <p className="mb-6 text-lg">
                  A comprehensive system designed for modern agricultural operations. From livestock tracking 
                  to health management, our platform brings everything together in one intuitive interface.
                </p>
                <ul className="space-y-3 mb-8">
                  <li className="flex items-center">
                    <span className="mr-3 flex-shrink-0 w-6 h-6 bg-green-100 dark:bg-green-900 text-green-800 dark:text-green-200 rounded-full flex items-center justify-center">✓</span>
                    <span>Complete animal lifecycle tracking with detailed lineage records</span>
                  </li>
                  <li className="flex items-center">
                    <span className="mr-3 flex-shrink-0 w-6 h-6 bg-green-100 dark:bg-green-900 text-green-800 dark:text-green-200 rounded-full flex items-center justify-center">✓</span>
                    <span>Health and medication management with automatic alerts</span>
                  </li>
                  <li className="flex items-center">
                    <span className="mr-3 flex-shrink-0 w-6 h-6 bg-green-100 dark:bg-green-900 text-green-800 dark:text-green-200 rounded-full flex items-center justify-center">✓</span>
                    <span>Breeding and calving event tracking with forecasting tools</span>
                  </li>
                  <li className="flex items-center">
                    <span className="mr-3 flex-shrink-0 w-6 h-6 bg-green-100 dark:bg-green-900 text-green-800 dark:text-green-200 rounded-full flex items-center justify-center">✓</span>
                    <span>Weight and growth analytics with performance trend visualization</span>
                  </li>
                  <li className="flex items-center">
                    <span className="mr-3 flex-shrink-0 w-6 h-6 bg-green-100 dark:bg-green-900 text-green-800 dark:text-green-200 rounded-full flex items-center justify-center">✓</span>
                    <span>Herd management with customizable groups and pasture tracking</span>
                  </li>
                </ul>
                <Link 
                  href="/auth/join?type=farm" 
                  className="btn btn-secondary group hover-lift"
                >
                  <span className="transition-transform group-hover:translate-x-1">
                    Choose Farm Management
                  </span>
                  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-5 h-5 ml-2 transition-transform group-hover:translate-x-1">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M13.5 4.5L21 12m0 0l-7.5 7.5M21 12H3" />
                  </svg>
                </Link>
              </div>
              <div className="md:w-1/2">
                <div className="bg-base-200 p-8 rounded-xl shadow-lg hover-lift">
                  {/* Farm Management Placeholder with animation */}
                  <div className="w-full h-64 md:h-80 flex items-center justify-center rounded-lg bg-gradient-to-r from-green-100 to-emerald-100 dark:from-green-900 dark:to-emerald-800 overflow-hidden relative">
                    <div className="absolute inset-0 opacity-20">
                      <div className="absolute top-0 left-0 w-full h-full bg-[size:40px_40px]" style={{backgroundImage: "radial-gradient(circle, rgba(0,128,0,0.2) 1px, transparent 1px)"}}></div>
                    </div>
                    <div className="text-center p-6 z-10 relative">
                      <div className="text-2xl font-bold mb-2">Farm Management</div>
                      <p className="opacity-70 mb-6">Complete livestock tracking and herd management</p>
                      <div className="flex justify-center space-x-6">
                        <div className="w-16 h-16 bg-white dark:bg-gray-700 rounded-full flex items-center justify-center animate-float" style={{animationDelay: "0s"}}>
                          <span className="text-2xl">🐄</span>
                        </div>
                        <div className="w-16 h-16 bg-white dark:bg-gray-700 rounded-full flex items-center justify-center animate-float" style={{animationDelay: "1s"}}>
                          <span className="text-2xl">🐑</span>
                        </div>
                        <div className="w-16 h-16 bg-white dark:bg-gray-700 rounded-full flex items-center justify-center animate-float" style={{animationDelay: "2s"}}>
                          <span className="text-2xl">🐎</span>
                        </div>
                      </div>
                      <div className="mt-8 flex flex-col gap-2">
                        <div className="h-3 bg-white/50 dark:bg-white/20 w-full rounded-full overflow-hidden">
                          <div className="h-full w-4/5 bg-green-500 rounded-full"></div>
                        </div>
                        <div className="h-3 bg-white/50 dark:bg-white/20 w-full rounded-full overflow-hidden">
                          <div className="h-full w-2/3 bg-green-500 rounded-full"></div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
            
            {/* PPE Compliance Section */}
            <div className="flex flex-col md:flex-row-reverse items-center animate-on-scroll">
              <div className="md:w-1/2 mb-8 md:mb-0 md:pl-12">
                <div className="inline-block mb-2 text-sm font-semibold bg-amber-100 dark:bg-amber-900 text-amber-800 dark:text-amber-200 px-3 py-1 rounded-full">
                  Safety Solution
                </div>
                <h3 className="text-2xl md:text-3xl font-bold mb-4">PPE Compliance System</h3>
                <p className="mb-6 text-lg">
                  Our advanced safety monitoring platform uses cutting-edge technology to ensure workplace 
                  safety compliance, providing real-time monitoring and comprehensive reporting.
                </p>
                <ul className="space-y-3 mb-8">
                  <li className="flex items-center">
                    <span className="mr-3 flex-shrink-0 w-6 h-6 bg-amber-100 dark:bg-amber-900 text-amber-800 dark:text-amber-200 rounded-full flex items-center justify-center">✓</span>
                    <span>State-of-the-art AI-powered PPE detection with 99.8% accuracy</span>
                  </li>
                  <li className="flex items-center">
                    <span className="mr-3 flex-shrink-0 w-6 h-6 bg-amber-100 dark:bg-amber-900 text-amber-800 dark:text-amber-200 rounded-full flex items-center justify-center">✓</span>
                    <span>Continuous real-time monitoring with instant violation alerts</span>
                  </li>
                  <li className="flex items-center">
                    <span className="mr-3 flex-shrink-0 w-6 h-6 bg-amber-100 dark:bg-amber-900 text-amber-800 dark:text-amber-200 rounded-full flex items-center justify-center">✓</span>
                    <span>Comprehensive analytics dashboard with compliance trends</span>
                  </li>
                  <li className="flex items-center">
                    <span className="mr-3 flex-shrink-0 w-6 h-6 bg-amber-100 dark:bg-amber-900 text-amber-800 dark:text-amber-200 rounded-full flex items-center justify-center">✓</span>
                    <span>Incident tracking with automated reporting and resolution workflows</span>
                  </li>
                  <li className="flex items-center">
                    <span className="mr-3 flex-shrink-0 w-6 h-6 bg-amber-100 dark:bg-amber-900 text-amber-800 dark:text-amber-200 rounded-full flex items-center justify-center">✓</span>
                    <span>Custom safety protocols with zone-specific compliance requirements</span>
                  </li>
                </ul>
                <Link 
                  href="/auth/join?type=ppe" 
                  className="btn btn-secondary group hover-lift"
                >
                  <span className="transition-transform group-hover:translate-x-1">
                    Choose PPE Compliance
                  </span>
                  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-5 h-5 ml-2 transition-transform group-hover:translate-x-1">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M13.5 4.5L21 12m0 0l-7.5 7.5M21 12H3" />
                  </svg>
                </Link>
              </div>
              <div className="md:w-1/2">
                <div className="bg-base-200 p-8 rounded-xl shadow-lg hover-lift">
                  {/* PPE Compliance Placeholder with animation */}
                  <div className="w-full h-64 md:h-80 flex items-center justify-center rounded-lg bg-gradient-to-r from-orange-100 to-amber-100 dark:from-orange-900 dark:to-amber-800 overflow-hidden relative">
                    <div className="absolute inset-0 opacity-20">
                      <div className="absolute top-0 left-0 w-full h-full bg-[size:50px_50px]" style={{backgroundImage: "linear-gradient(to right, rgba(255,165,0,0.1) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,165,0,0.1) 1px, transparent 1px)"}}></div>
                    </div>
                    <div className="text-center p-6 z-10 relative">
                      <div className="text-2xl font-bold mb-2">PPE Compliance</div>
                      <p className="opacity-70 mb-6">Advanced safety monitoring and compliance tools</p>
                      <div className="grid grid-cols-2 gap-4 mt-4 max-w-xs mx-auto">
                        <div className="bg-white dark:bg-gray-700 h-24 rounded-lg flex items-center justify-center transform transition-all hover:scale-105" style={{transitionDelay: "0s"}}>
                          <span className="text-3xl">👷</span>
                        </div>
                        <div className="bg-white dark:bg-gray-700 h-24 rounded-lg flex items-center justify-center transform transition-all hover:scale-105" style={{transitionDelay: "0.1s"}}>
                          <span className="text-3xl">🦺</span>
                        </div>
                        <div className="bg-white dark:bg-gray-700 h-24 rounded-lg flex items-center justify-center transform transition-all hover:scale-105" style={{transitionDelay: "0.2s"}}>
                          <span className="text-3xl">🥽</span>
                        </div>
                        <div className="bg-white dark:bg-gray-700 h-24 rounded-lg flex items-center justify-center transform transition-all hover:scale-105" style={{transitionDelay: "0.3s"}}>
                          <span className="text-3xl">🪖</span>
                        </div>
                      </div>
                      <div className="mt-6 flex items-center justify-center">
                        <div className="px-4 py-2 rounded-full bg-green-100 dark:bg-green-900 text-green-800 dark:text-green-200 text-sm font-medium flex items-center animate-pulse-subtle">
                          <span className="w-2 h-2 bg-green-500 rounded-full mr-2"></span>
                          <span>Safety Compliance: 98%</span>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>
        
        {/* Features Overview Section */}
        <section className="py-20 bg-base-200">
          <div className="container mx-auto px-4">
            <div className="text-center mb-16 animate-on-scroll">
              <h2 className="text-3xl md:text-4xl font-bold mb-4">Why Choose BrickRed Systems?</h2>
              <p className="text-lg text-base-content/70 max-w-2xl mx-auto">
                Our enterprise solutions are built with your specific industry challenges in mind,
                delivering exceptional value and unmatched performance.
              </p>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {/* Feature 1 */}
              <div className="bg-base-100 p-8 rounded-xl shadow-md hover-lift animate-on-scroll">
                <div className="w-12 h-12 bg-primary/10 rounded-full flex items-center justify-center mb-4">
                  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-6 h-6 text-primary">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M9 12.75L11.25 15 15 9.75M21 12c0 1.268-.63 2.39-1.593 3.068a3.745 3.745 0 01-1.043 3.296 3.745 3.745 0 01-3.296 1.043A3.745 3.745 0 0112 21c-1.268 0-2.39-.63-3.068-1.593a3.746 3.746 0 01-3.296-1.043 3.745 3.745 0 01-1.043-3.296A3.745 3.745 0 013 12c0-1.268.63-2.39 1.593-3.068a3.745 3.745 0 011.043-3.296 3.746 3.746 0 013.296-1.043A3.746 3.746 0 0112 3c1.268 0 2.39.63 3.068 1.593a3.746 3.746 0 013.296 1.043 3.746 3.746 0 011.043 3.296A3.745 3.745 0 0121 12z" />
                  </svg>
                </div>
                <h3 className="text-xl font-bold mb-3">Enterprise-Grade Security</h3>
                <p className="text-base-content/70">
                  Bank-level encryption, role-based access controls, and comprehensive audit trails 
                  ensure your sensitive data remains protected at all times.
                </p>
              </div>
              
              {/* Feature 2 */}
              <div className="bg-base-100 p-8 rounded-xl shadow-md hover-lift animate-on-scroll stagger-1">
                <div className="w-12 h-12 bg-primary/10 rounded-full flex items-center justify-center mb-4">
                  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-6 h-6 text-primary">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M3.75 13.5l10.5-11.25L12 10.5h8.25L9.75 21.75 12 13.5H3.75z" />
                  </svg>
                </div>
                <h3 className="text-xl font-bold mb-3">Lightning-Fast Performance</h3>
                <p className="text-base-content/70">
                  Optimized for speed with responsive interfaces and quick data processing,
                  allowing your team to work efficiently without frustrating delays.
                </p>
              </div>
              
              {/* Feature 3 */}
              <div className="bg-base-100 p-8 rounded-xl shadow-md hover-lift animate-on-scroll stagger-2">
                <div className="w-12 h-12 bg-primary/10 rounded-full flex items-center justify-center mb-4">
                  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-6 h-6 text-primary">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M9.594 3.94c.09-.542.56-.94 1.11-.94h2.593c.55 0 1.02.398 1.11.94l.213 1.281c.063.374.313.686.645.87.074.04.147.083.22.127.324.196.72.257 1.075.124l1.217-.456a1.125 1.125 0 011.37.49l1.296 2.247a1.125 1.125 0 01-.26 1.431l-1.003.827c-.293.24-.438.613-.431.992a6.759 6.759 0 010 .255c-.007.378.138.75.43.99l1.005.828c.424.35.534.954.26 1.43l-1.298 2.247a1.125 1.125 0 01-1.369.491l-1.217-.456c-.355-.133-.75-.072-1.076.124a6.57 6.57 0 01-.22.128c-.331.183-.581.495-.644.869l-.213 1.28c-.09.543-.56.941-1.11.941h-2.594c-.55 0-1.02-.398-1.11-.94l-.213-1.281c-.062-.374-.312-.686-.644-.87a6.52 6.52 0 01-.22-.127c-.325-.196-.72-.257-1.076-.124l-1.217.456a1.125 1.125 0 01-1.369-.49l-1.297-2.247a1.125 1.125 0 01.26-1.431l1.004-.827c.292-.24.437-.613.43-.992a6.932 6.932 0 010-.255c.007-.378-.138-.75-.43-.99l-1.004-.828a1.125 1.125 0 01-.26-1.43l1.297-2.247a1.125 1.125 0 011.37-.491l1.216.456c.356.133.751.072 1.076-.124.072-.044.146-.087.22-.128.332-.183.582-.495.644-.869l.214-1.281z" />
                    <path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                  </svg>
                </div>
                <h3 className="text-xl font-bold mb-3">Highly Customizable</h3>
                <p className="text-base-content/70">
                  Tailor the system to your exact specifications with flexible configuration options,
                  custom fields, and workflow adjustments that match your processes.
                </p>
              </div>
              
              {/* Feature 4 */}
              <div className="bg-base-100 p-8 rounded-xl shadow-md hover-lift animate-on-scroll">
                <div className="w-12 h-12 bg-primary/10 rounded-full flex items-center justify-center mb-4">
                  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-6 h-6 text-primary">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M7.5 14.25v2.25m3-4.5v4.5m3-6.75v6.75m3-9v9M6 20.25h12A2.25 2.25 0 0020.25 18V6A2.25 2.25 0 0018 3.75H6A2.25 2.25 0 003.75 6v12A2.25 2.25 0 006 20.25z" />
                  </svg>
                </div>
                <h3 className="text-xl font-bold mb-3">Insightful Analytics</h3>
                <p className="text-base-content/70">
                  Transform raw data into actionable insights with comprehensive reporting tools
                  and visualization dashboards that highlight trends and opportunities.
                </p>
              </div>
              
              {/* Feature 5 */}
              <div className="bg-base-100 p-8 rounded-xl shadow-md hover-lift animate-on-scroll stagger-1">
                <div className="w-12 h-12 bg-primary/10 rounded-full flex items-center justify-center mb-4">
                  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-6 h-6 text-primary">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M9 12.75L11.25 15 15 9.75M21 12c0 1.268-.63 2.39-1.593 3.068a3.745 3.745 0 01-1.043 3.296 3.745 3.745 0 01-3.296 1.043A3.745 3.745 0 0112 21c-1.268 0-2.39-.63-3.068-1.593a3.746 3.746 0 01-3.296-1.043 3.745 3.745 0 01-1.043-3.296A3.745 3.745 0 013 12c0-1.268.63-2.39 1.593-3.068a3.745 3.745 0 011.043-3.296 3.746 3.746 0 013.296-1.043A3.746 3.746 0 0112 3c1.268 0 2.39.63 3.068 1.593a3.746 3.746 0 013.296 1.043 3.746 3.746 0 011.043 3.296A3.745 3.745 0 0121 12z" />
                  </svg>
                </div>
                <h3 className="text-xl font-bold mb-3">Seamless Integration</h3>
                <p className="text-base-content/70">
                  Connect with your existing tools and software through our robust API and pre-built
                  integrations, creating a unified ecosystem for your business.
                </p>
              </div>
              
              {/* Feature 6 */}
              <div className="bg-base-100 p-8 rounded-xl shadow-md hover-lift animate-on-scroll stagger-2">
                <div className="w-12 h-12 bg-primary/10 rounded-full flex items-center justify-center mb-4">
                  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-6 h-6 text-primary">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M18 18.72a9.094 9.094 0 003.741-.479 3 3 0 00-4.682-2.72m.94 3.198l.001.031c0 .225-.012.447-.037.666A11.944 11.944 0 0112 21c-2.17 0-4.207-.576-5.963-1.584A6.062 6.062 0 016 18.719m12 0a5.971 5.971 0 00-.941-3.197m0 0A5.995 5.995 0 0012 12.75a5.995 5.995 0 00-5.058 2.772m0 0a3 3 0 00-4.681 2.72 8.986 8.986 0 003.74.477m.94-3.197a5.971 5.971 0 00-.94 3.197M15 6.75a3 3 0 11-6 0 3 3 0 016 0zm6 3a2.25 2.25 0 11-4.5 0 2.25 2.25 0 014.5 0zm-13.5 0a2.25 2.25 0 11-4.5 0 2.25 2.25 0 014.5 0z" />
                  </svg>
                </div>
                <h3 className="text-xl font-bold mb-3">24/7 Expert Support</h3>
                <p className="text-base-content/70">
                  Our dedicated support team is always available to help with any questions
                  or issues, providing quick resolutions and personalized assistance.
                </p>
              </div>
            </div>
          </div>
        </section>
        
        {/* Call to Action */}
        <section className="py-16 bg-primary text-primary-content relative overflow-hidden">
          <div className="absolute inset-0 opacity-10">
            <div className="absolute inset-0" style={{
              backgroundImage: "radial-gradient(circle, rgba(255,255,255,0.2) 1px, transparent 1px)",
              backgroundSize: "30px 30px"
            }}></div>
          </div>
          <div className="container mx-auto px-4 text-center relative z-10">
            <div className="animate-on-scroll">
              <h2 className="text-3xl md:text-4xl font-bold mb-6">Ready to transform your operations?</h2>
              <p className="mb-8 max-w-2xl mx-auto text-lg">
                Join thousands of businesses that trust BrickRed Systems to handle their 
                most critical operations with security, efficiency, and ease.
              </p>
              <Link 
                href="/auth/join" 
                className="btn btn-lg bg-white text-primary hover:bg-gray-100 hover:shadow-xl transition-all transform hover:-translate-y-1 animate-pulse-subtle"
              >
                <span>Get Started Today</span>
                <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-5 h-5 ml-2">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M13.5 4.5L21 12m0 0l-7.5 7.5M21 12H3" />
                </svg>
              </Link>
              <p className="mt-4 text-sm opacity-80">No credit card required • Free trial available</p>
            </div>
          </div>
        </section>
        
        {/* Footer */}
        <footer className="py-12 border-t border-base-200 mt-auto">
          <div className="container mx-auto px-4">
            <div className="flex flex-col md:flex-row justify-between items-center">
              <div className="mb-6 md:mb-0">
                <div className="flex items-center mb-4">
                  <Image
                    src={app.logoUrl}
                    className="h-8 w-auto mr-2"
                    alt={app.name}
                    width={32}
                    height={32}
                  />
                  <span className="font-bold text-lg">BrickRed Systems</span>
                </div>
                <p className="text-sm text-base-content/70">
                  &copy; {new Date().getFullYear()} BrickRed Systems. All rights reserved.
                </p>
              </div>
              <div className="grid grid-cols-2 md:grid-cols-3 gap-8">
                <div>
                  <h3 className="font-semibold mb-3">Company</h3>
                  <ul className="space-y-2 text-base-content/70">
                    <li><Link href="/about" className="hover:text-primary transition-colors">About Us</Link></li>
                    <li><Link href="/careers" className="hover:text-primary transition-colors">Careers</Link></li>
                    <li><Link href="/contact" className="hover:text-primary transition-colors">Contact Us</Link></li>
                  </ul>
                </div>
                <div>
                  <h3 className="font-semibold mb-3">Resources</h3>
                  <ul className="space-y-2 text-base-content/70">
                    <li><Link href="/blog" className="hover:text-primary transition-colors">Blog</Link></li>
                    <li><Link href="/support" className="hover:text-primary transition-colors">Support</Link></li>
                    <li><Link href="/docs" className="hover:text-primary transition-colors">Documentation</Link></li>
                  </ul>
                </div>
                <div>
                  <h3 className="font-semibold mb-3">Legal</h3>
                  <ul className="space-y-2 text-base-content/70">
                    <li><Link href="/privacy" className="hover:text-primary transition-colors">Privacy Policy</Link></li>
                    <li><Link href="/terms" className="hover:text-primary transition-colors">Terms of Service</Link></li>
                    <li><Link href="/security" className="hover:text-primary transition-colors">Security</Link></li>
                  </ul>
                </div>
              </div>
            </div>
          </div>
        </footer>
      </div>
    </>
  );
};

export const getServerSideProps = async (
  context: GetServerSidePropsContext
) => {
  // Redirect to login page if landing page is disabled
  if (env.hideLandingPage) {
    return {
      redirect: {
        destination: '/auth/login',
        permanent: true,
      },
    };
  }

  const { locale } = context;

  return {
    props: {
      ...(locale ? await serverSideTranslations(locale, ['common']) : {}),
    },
  };
};

Home1.getLayout = function getLayout(page: ReactElement) {
  return <>{page}</>;
};

export default Home1;
