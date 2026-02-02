import { IonContent, IonPage, IonIcon } from "@ionic/react";
import { logoGoogle } from "ionicons/icons";
import { useHistory } from "react-router-dom";
import { useState } from "react";
import { GoogleAuth } from '@codetrix-studio/capacitor-google-auth';
import { API_BASE_URL } from "../config";
import "./Login.css";

const Login: React.FC = () => {
  const history = useHistory();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const response = await fetch(`${API_BASE_URL}/api/auth/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });

      const data = await response.json();

      if (!response.ok) throw new Error(data.error || "Login failed");

      localStorage.setItem("token", data.token);
      localStorage.setItem("user", JSON.stringify(data.user));
      history.push("/services");
    } catch (err: any) {
      setError(err.message || "An error occurred during login");
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleLogin = async () => {
    try {
      setLoading(true);
      setError("");

      // Détection simple : si on est sur un navigateur web standard
      const isWeb = !window.Capacitor?.isNativePlatform();

      if (isWeb) {
        console.log("Web environment detected. Using Google Identity Services directly.");
        
        // Vérifier si le script Google est chargé
        if (typeof window.google === 'undefined' || !window.google.accounts) {
            // Charger le script dynamiquement si absent
            await new Promise((resolve, reject) => {
                const script = document.createElement('script');
                script.src = 'https://accounts.google.com/gsi/client';
                script.async = true;
                script.defer = true;
                script.onload = resolve;
                script.onerror = reject;
                document.body.appendChild(script);
            });
        }

        // Utiliser l'API Google Identity Services (GIS)
        if (!window.google?.accounts?.oauth2) {
          throw new Error("Google Identity Services not loaded");
        }
        const client = window.google.accounts.oauth2.initTokenClient({
          client_id: "165743124584-tjq8s8oc48vb8mk2ppgvkok8dr7no6jb.apps.googleusercontent.com",
          scope: "profile email",
          callback: async (tokenResponse: any) => {
            if (tokenResponse && tokenResponse.access_token) {
              console.log("Got Google Access Token via GIS");
              
              // Récupérer les infos utilisateur avec l'access token
              const userInfoResponse = await fetch('https://www.googleapis.com/oauth2/v3/userinfo', {
                headers: { Authorization: `Bearer ${tokenResponse.access_token}` }
              });
              
              const userInfo = await userInfoResponse.json();
              
              // Envoyer au backend via une nouvelle route ou adapter l'existante
              // Pour simplifier, on envoie l'access token au backend qui devra le gérer
              // OU on envoie les infos utilisateur directement (moins sécurisé mais fonctionnel pour dev)
              
              const response = await fetch(`${API_BASE_URL}/api/auth/google-access-token`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ 
                  accessToken: tokenResponse.access_token,
                  userInfo: userInfo 
                }),
              });

              const data = await response.json();

              if (!response.ok) throw new Error(data.error || "Google login failed at backend");

              localStorage.setItem("token", data.token);
              localStorage.setItem("user", JSON.stringify(data.user));
              history.push("/services");
            }
          },
        });
        
        client.requestAccessToken();
        return; 
      }

      // Mobile (Android/iOS) - On garde le plugin Capacitor qui marche bien en natif
      await GoogleAuth.initialize({
        clientId: "165743124584-h0afg9jgd0b5bjv2937nuh359vuse09q.apps.googleusercontent.com",
        scopes: ['profile', 'email'],
        grantOfflineAccess: true,
      });

      const result = await GoogleAuth.signIn();
      
      if (result?.authentication?.idToken) {
        const response = await fetch(`${API_BASE_URL}/api/auth/google`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ token: result.authentication.idToken }),
        });

        const data = await response.json();

        if (!response.ok) throw new Error(data.error || "Google login failed at backend");

        localStorage.setItem("token", data.token);
        localStorage.setItem("user", JSON.stringify(data.user));
        history.push("/services");
      } else {
        throw new Error("Google did not return an ID Token.");
      }
    } catch (err: any) {
      console.error("Google Login Error:", err);
      setError(err.message || "Google login failed");
    } finally {
      setLoading(false);
    }
  };

  const handleRegister = () => {
    history.push('/register');
  };

  return (
    <IonPage>
      <IonContent fullscreen className="login-content">
        <div className="login-container">
          <h1 className="login-title">Login</h1>
          
          {error && <div className="error-message">{error}</div>}
          
          <form className="login-form" onSubmit={handleLogin}>
            <input
              type="email"
              placeholder="Email"
              className="login-input"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              disabled={loading}
            />
            <input
              type="password"
              placeholder="Password"
              className="login-input"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              disabled={loading}
            />
            <button type="submit" className="login-submit-button" disabled={loading}>
              {loading ? "Logging in..." : "Sign In"}
            </button>
          </form>

          <button
            type="button"
            className="login-submit-button"
            style={{
              backgroundColor: "#DB4437",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              gap: "10px",
            }}
            onClick={handleGoogleLogin}
            disabled={loading}
          >
            <IonIcon icon={logoGoogle} />
            {loading ? "Connecting..." : "Sign in with Google"}
          </button>

          <button className="register-link-button" onClick={handleRegister}>
            Don't have an account? Register
          </button>
          
          <div style={{ marginTop: "20px", fontSize: "0.8em", color: "#666" }}>
            Test Accounts: test@area.com / password123
          </div>
        </div>
      </IonContent>
    </IonPage>
  );
};

export default Login;