import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useGoogleLogin } from "../hooks/useAuth";
import { getErrorMessage } from "../lib/api";

declare global {
  interface Window {
    google?: {
      accounts: {
        id: {
          initialize: (config: {
            client_id: string;
            callback: (response: { credential?: string }) => void;
          }) => void;
          renderButton: (
            parent: HTMLElement,
            options: {
              theme?: "outline" | "filled_blue" | "filled_black";
              size?: "large" | "medium" | "small";
              width?: string | number;
              text?: "signin_with" | "signup_with" | "continue_with";
              shape?: "pill" | "rectangular";
            }
          ) => void;
        };
      };
    };
  }
}

type Props = {
  text?: "signin_with" | "signup_with" | "continue_with";
};

export default function GoogleAuthButton({ text = "continue_with" }: Props) {
  const navigate = useNavigate();
  const googleLogin = useGoogleLogin();
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [errorMsg, setErrorMsg] = useState("");

  const clientId = import.meta.env.VITE_GOOGLE_CLIENT_ID as string | undefined;

  useEffect(() => {
    if (!clientId) {
      setErrorMsg("VITE_GOOGLE_CLIENT_ID set nahi hai.");
      return;
    }

    const renderGoogleBtn = () => {
      if (!window.google?.accounts?.id || !containerRef.current) return;

      window.google.accounts.id.initialize({
        client_id: clientId,
        callback: (response) => {
          if (!response.credential) {
            setErrorMsg("Google se credential nahi mila.");
            return;
          }
          setErrorMsg("");
          googleLogin.mutate(response.credential, {
            onSuccess: () => navigate("/workspaces"),
          });
        },
      });

      containerRef.current.innerHTML = "";
      window.google.accounts.id.renderButton(containerRef.current, {
        theme: "outline",
        size: "large",
        text,
        shape: "rectangular",
        width: 320,
      });
    };

    if (window.google?.accounts?.id) {
      renderGoogleBtn();
      return;
    }

    const existingScript = document.getElementById("google-gis-script") as HTMLScriptElement | null;
    if (existingScript) {
      existingScript.addEventListener("load", renderGoogleBtn);
      return () => existingScript.removeEventListener("load", renderGoogleBtn);
    }

    const script = document.createElement("script");
    script.id = "google-gis-script";
    script.src = "https://accounts.google.com/gsi/client";
    script.async = true;
    script.defer = true;
    script.onload = renderGoogleBtn;
    script.onerror = () => setErrorMsg("Google login script load nahi ho saki.");
    document.body.appendChild(script);
  }, [clientId, text, navigate]);

  return (
    <div className="space-y-2">
      <div className="flex min-h-[42px] w-full items-center justify-center">
        <div ref={containerRef} />
      </div>

      {googleLogin.isPending && (
        <p className="text-center text-xs font-medium text-indigo-600">
          Google se sign in ho raha hai...
        </p>
      )}

      {(errorMsg || googleLogin.isError) && (
        <p className="rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-center text-xs font-medium text-red-600">
          {errorMsg || getErrorMessage(googleLogin.error)}
        </p>
      )}
    </div>
  );
}