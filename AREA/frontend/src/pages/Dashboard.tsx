import {
  IonContent,
  IonPage,
  IonHeader,
  IonToolbar,
  IonTitle,
  IonCard,
  IonCardHeader,
  IonCardTitle,
  IonCardContent,
  IonButton,
  IonIcon,
  IonAvatar,
  IonChip,
  IonLabel,
  IonGrid,
  IonRow,
  IonCol,
  IonButtons,
  IonBackButton,
} from "@ionic/react";
import {
  personCircleOutline,
  mailOutline,
  logoGoogle,
  checkmarkCircle,
  closeCircle,
  logOutOutline,
  linkOutline,
  unlinkOutline,
} from "ionicons/icons";
import { useEffect, useState } from "react";
import { useHistory } from "react-router-dom";
import { GoogleAuth } from "@codetrix-studio/capacitor-google-auth";
import { Capacitor } from '@capacitor/core';
import "./Dashboard.css";
import { API_BASE_URL } from "../config";

interface User {
  id: number;
  name: string;
  email: string;
  googleId?: string;
  createdAt?: string;
}

const Dashboard: React.FC = () => {
  const history = useHistory();
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [linkingGoogle, setLinkingGoogle] = useState(false);
  const [error, setError] = useState("");

  // Charger le CSS approprié selon la plateforme
  useEffect(() => {
    const isNative = Capacitor.isNativePlatform();
    const platform = isNative ? 'Mobile' : 'Web';
    
    console.log(`✨ Dashboard Platform: ${platform}`);
    
    if (isNative) {
      import('./Dashboard.mobile.css').then(() => {
        console.log('✅ Dashboard Mobile CSS loaded');
      });
    }
  }, []);

  useEffect(() => {
    loadUserData();
  }, []);

  const loadUserData = async () => {
    try {
      const token = localStorage.getItem("token");
      if (!token) {
        history.push("/login");
        return;
      }

      // Récupérer les infos utilisateur depuis le localStorage
      const storedUser = localStorage.getItem("user");
      if (storedUser) {
        const userData = JSON.parse(storedUser);
        
        // Récupérer les détails complets depuis le backend
        const response = await fetch(`${API_BASE_URL}/api/auth/me`, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        if (response.ok) {
          const fullUserData = await response.json();
          setUser(fullUserData.user);
        } else {
          setUser(userData);
        }
      }
    } catch (err) {
      console.error("Error loading user data:", err);
      setError("Failed to load user data");
    } finally {
      setLoading(false);
    }
  };

  const handleLinkGoogle = async () => {
    try {
      setLinkingGoogle(true);
      setError("");

      const isWeb = !window.Capacitor?.isNativePlatform();

      if (isWeb) {
        if (typeof window.google === "undefined" || !window.google.accounts) {
          await new Promise((resolve, reject) => {
            const script = document.createElement("script");
            script.src = "https://accounts.google.com/gsi/client";
            script.async = true;
            script.defer = true;
            script.onload = resolve;
            script.onerror = reject;
            document.body.appendChild(script);
          });
        }

        if (!window.google?.accounts?.oauth2) {
          throw new Error("Google Identity Services not loaded");
        }
        const client = window.google.accounts.oauth2.initTokenClient({
          client_id:
            "165743124584-tjq8s8oc48vb8mk2ppgvkok8dr7no6jb.apps.googleusercontent.com",
          scope: "profile email",
          callback: async (tokenResponse: any) => {
            if (tokenResponse && tokenResponse.access_token) {
              const userInfoResponse = await fetch(
                `${API_BASE_URL}/api/auth/google-web`,
                {
                  headers: {
                    Authorization: `Bearer ${tokenResponse.access_token}`,
                  },
                }
              );

              const userInfo = await userInfoResponse.json();

              const token = localStorage.getItem("token");
              const response = await fetch(`${API_BASE_URL}/api/auth/link-google`, {
                method: "POST",
                headers: {
                  "Content-Type": "application/json",
                  Authorization: `Bearer ${token}`,
                },
                body: JSON.stringify({ googleId: userInfo.sub }),
              });

              const data = await response.json();

              if (!response.ok)
                throw new Error(data.error || "Failed to link Google account");

              localStorage.setItem("user", JSON.stringify(data.user));
              setUser(data.user);
              setLinkingGoogle(false);
            }
          },
        });

        client.requestAccessToken();
      } else {
        await GoogleAuth.initialize({
          clientId:
            "165743124584-h0afg9jgd0b5bjv2937nuh359vuse09q.apps.googleusercontent.com",
          scopes: ['profile', 'email', 'https://www.googleapis.com/auth/calendar',
          'https://www.googleapis.com/auth/calendar.readonly', 'https://www.googleapis.com/auth/calendar.events'],
          grantOfflineAccess: true,
        });

        const result = await GoogleAuth.signIn();

        if (result?.authentication?.idToken) {
          const token = localStorage.getItem("token");
          const response = await fetch(`${API_BASE_URL}/api/auth/link-google`, {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              Authorization: `Bearer ${token}`,
            },
            body: JSON.stringify({ token: result.authentication.idToken }),
          });

          const data = await response.json();

          if (!response.ok)
            throw new Error(data.error || "Failed to link Google account");

          localStorage.setItem("user", JSON.stringify(data.user));
          setUser(data.user);
        }
      }
    } catch (err: any) {
      console.error("Error linking Google account:", err);
      setError(err.message || "Failed to link Google account");
    } finally {
      setLinkingGoogle(false);
    }
  };

  const handleUnlinkGoogle = async () => {
    try {
      setLinkingGoogle(true);
      setError("");

      const token = localStorage.getItem("token");
      const response = await fetch(`${API_BASE_URL}/api/auth/unlink-google`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const data = await response.json();

      if (!response.ok)
        throw new Error(data.error || "Failed to unlink Google account");

      localStorage.setItem("user", JSON.stringify(data.user));
      setUser(data.user);
    } catch (err: any) {
      console.error("Error unlinking Google account:", err);
      setError(err.message || "Failed to unlink Google account");
    } finally {
      setLinkingGoogle(false);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    localStorage.removeItem("google_calendar_token"); // ✅ Ajoutez cette ligne
    history.push("/login");
  };

  if (loading) {
    return (
      <IonPage>
        <IonContent className="dashboard-content">
          <div className="loading-container">Loading...</div>
        </IonContent>
      </IonPage>
    );
  }

  return (
    <IonPage>
      <IonHeader>
        <IonToolbar>
          <IonButtons slot="start">
            <IonBackButton defaultHref="/services" />
          </IonButtons>
          <IonTitle>Dashboard</IonTitle>
          <IonButtons slot="end">
            <IonButton onClick={handleLogout}>
              <IonIcon icon={logOutOutline} />
            </IonButton>
          </IonButtons>
        </IonToolbar>
      </IonHeader>

      <IonContent fullscreen className="dashboard-content">
        <div className="dashboard-container">
          {error && <div className="error-message">{error}</div>}

          {/* Profile Card */}
          <IonCard className="profile-card">
            <IonCardHeader>
              <div className="profile-header">
                <IonAvatar className="profile-avatar">
                  <IonIcon icon={personCircleOutline} />
                </IonAvatar>
                <div className="profile-info">
                  <IonCardTitle>{user?.name}</IonCardTitle>
                  <div className="profile-email">
                    <IonIcon icon={mailOutline} />
                    <span>{user?.email}</span>
                  </div>
                </div>
              </div>
            </IonCardHeader>

            <IonCardContent>
              <IonGrid>
                <IonRow>
                  <IonCol size="12">
                    <div className="info-item">
                      <strong>User ID:</strong>
                      <span>{user?.id}</span>
                    </div>
                  </IonCol>
                  {user?.createdAt && (
                    <IonCol size="12">
                      <div className="info-item">
                        <strong>Member since:</strong>
                        <span>
                          {new Date(user.createdAt).toLocaleDateString()}
                        </span>
                      </div>
                    </IonCol>
                  )}
                </IonRow>
              </IonGrid>
            </IonCardContent>
          </IonCard>

          {/* Google Account Card */}
          <IonCard className="google-card">
            <IonCardHeader>
              <IonCardTitle>
                <IonIcon icon={logoGoogle} /> Google Account
              </IonCardTitle>
            </IonCardHeader>

            <IonCardContent>
              <div className="google-status">
                {user?.googleId ? (
                  <>
                    <IonChip color="success" className="status-chip">
                      <IonIcon icon={checkmarkCircle} />
                      <IonLabel>Connected</IonLabel>
                    </IonChip>
                    <p className="status-description">
                      Your Google account is linked. You can sign in using
                      Google OAuth.
                    </p>
                    <IonButton
                      expand="block"
                      color="danger"
                      onClick={handleUnlinkGoogle}
                      disabled={linkingGoogle}
                      className="google-action-button"
                    >
                      <IonIcon icon={unlinkOutline} slot="start" />
                      {linkingGoogle ? "Unlinking..." : "Unlink Google Account"}
                    </IonButton>
                  </>
                ) : (
                  <>
                    <IonChip color="warning" className="status-chip">
                      <IonIcon icon={closeCircle} />
                      <IonLabel>Not Connected</IonLabel>
                    </IonChip>
                    <p className="status-description">
                      Link your Google account to sign in faster and more
                      securely.
                    </p>
                    <IonButton
                      expand="block"
                      color="primary"
                      onClick={handleLinkGoogle}
                      disabled={linkingGoogle}
                      className="google-action-button"
                    >
                      <IonIcon icon={linkOutline} slot="start" />
                      {linkingGoogle ? "Linking..." : "Link Google Account"}
                    </IonButton>
                  </>
                )}
              </div>
            </IonCardContent>
          </IonCard>

          {/* Quick Actions Card */}
          <IonCard className="actions-card">
            <IonCardHeader>
              <IonCardTitle>Quick Actions</IonCardTitle>
            </IonCardHeader>
            <IonCardContent>
              <IonButton
                expand="block"
                onClick={() => history.push("/services")}
                className="action-button"
              >
                Manage Services
              </IonButton>

              <IonButton
                expand="block"
                fill="outline"
                onClick={() => history.push("/my-areas")}
                className="action-button"
              >
                Mes AREAs Actives
              </IonButton>

              <IonButton
                expand="block"
                fill="outline"
                onClick={() => history.push("/settings")}
                className="action-button"
              >
                Settings
              </IonButton>
            </IonCardContent>
          </IonCard>
        </div>
      </IonContent>
    </IonPage>
  );
};

export default Dashboard;