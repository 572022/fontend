import React, { useEffect, useRef } from "react";

interface GoogleLoginButtonProps {
  onSuccess: (token: string) => void;
}

declare global {
  interface Window {
    google?: any;
  }
}

export default function GoogleLoginButton({ onSuccess }: GoogleLoginButtonProps) {
  const googleButtonRef = useRef<HTMLDivElement | null>(null);

  const handleCredentialResponse = (response: any) => {
    if (!response.credential) return console.error(" Không nhận được ID Token từ Google");
    onSuccess(response.credential);
  };

  useEffect(() => {
    const ensureGoogleScript = () => {
      if (window.google) return Promise.resolve();

      return new Promise<void>((resolve) => {
        const existingScript = document.getElementById("google-client-script");
        if (existingScript) {
          existingScript.addEventListener("load", () => resolve());
          return;
        }

        const script = document.createElement("script");
        script.src = "https://accounts.google.com/gsi/client";
        script.crossOrigin = "anonymous";
        script.id = "google-client-script";
        script.async = true;
        script.defer = true;
        script.onload = () => resolve();
        document.body.appendChild(script);
      });
    };

    const renderGoogleButton = () => {
      if (!window.google || !googleButtonRef.current) return;

      googleButtonRef.current.innerHTML = "";
      window.google.accounts.id.initialize({
        client_id: import.meta.env.VITE_GOOGLE_CLIENT_ID as string,
        callback: handleCredentialResponse,
        ux_mode: "popup",
      });

      window.google.accounts.id.renderButton(googleButtonRef.current, {
        theme: "filled_blue",
        size: "large",
        width: "300",
        text: "signin_with",
        shape: "pill",
      });
    };

    ensureGoogleScript().then(() => renderGoogleButton());
  }, []);

  return <div ref={googleButtonRef} style={{ width: "100%", textAlign: "center" }} />;
}
