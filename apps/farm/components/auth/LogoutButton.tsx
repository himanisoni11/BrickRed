import { signOut } from 'next-auth/react';
import { mutate } from 'swr';
import { Button } from 'react-daisyui';

interface LogoutButtonProps {
  className?: string;
  children?: React.ReactNode;
  variant?: 'button' | 'text';
}

export default function LogoutButton({ 
  className = '', 
  children = 'Logout',
  variant = 'button'
}: LogoutButtonProps) {
  
  const handleLogout = async () => {
    try {
      // Step 1: Clear all SWR cache
      await mutate(() => true, undefined, { revalidate: false });
      
      // Step 2: Clear browser storage
      localStorage.clear();
      sessionStorage.clear();
      
      // Step 3: Sign out from NextAuth
      await signOut({ redirect: false });
      
      // Step 4: Clear cookies manually  
      document.cookie.split(";").forEach((c) => {
        const eqPos = c.indexOf("=");
        const name = eqPos > -1 ? c.substr(0, eqPos) : c;
        document.cookie = name + "=;expires=Thu, 01 Jan 1970 00:00:00 GMT;path=/";
        document.cookie = name + "=;expires=Thu, 01 Jan 1970 00:00:00 GMT;path=/;domain=" + window.location.hostname;
      });
      
      // Step 5: Force complete page reload and redirect
      window.location.href = '/auth/login';
      
    } catch (error) {
      console.error('Logout error:', error);
      // Fallback: Force redirect even if signOut fails
      window.location.href = '/auth/login';
    }
  };

  if (variant === 'text') {
    return (
      <button 
        onClick={handleLogout} 
        className={`text-sm hover:underline ${className}`}
      >
        {children}
      </button>
    );
  }

  return (
    <Button 
      onClick={handleLogout} 
      className={className}
      color="error"
    >
      {children}
    </Button>
  );
}
