import {
  IonContent,
  IonPage,
  IonHeader,
  IonToolbar,
  IonTitle,
  IonInput,
  IonButton,
  IonCard,
  IonCardHeader,
  IonCardTitle,
  IonCardContent,
  IonBackButton,
  IonButtons,
  IonItem,
  IonLabel,
  IonTextarea,
  IonIcon,
  useIonViewWillEnter,
} from "@ionic/react";
import { logoGoogle, calendar } from "ionicons/icons";
import { useState, useEffect } from "react";
import { useHistory } from "react-router-dom";
import { GoogleAuth } from "@codetrix-studio/capacitor-google-auth";
import { Capacitor } from '@capacitor/core';
import { API_BASE_URL } from "../../config";
import "../../theme/variables.css";

const GoogleCalendarArea: React.FC = () => {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [startDate, setStartDate] = useState("");
  const [startTime, setStartTime] = useState("");
  const [endDate, setEndDate] = useState("");
  const [endTime, setEndTime] = useState("");
  const [location, setLocation] = useState("");
  const [discordWebhook, setDiscordWebhook] = useState("");
  const [accessToken, setAccessToken] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const history = useHistory();

  // 🎨 Load CSS when page enters (Ionic lifecycle - better than useEffect)
  useIonViewWillEnter(() => {
    const isNative = Capacitor.isNativePlatform();
    
    if (isNative) {
      import('./GoogleCalendarArea.mobile.css').then(() => {
        console.log('📅 Google Calendar mobile CSS loaded');
      });
    } else {
      import('./GoogleCalendarArea.css').then(() => {
        console.log('📅 Google Calendar web CSS loaded');
      });
    }
  });

  // ✅ Charger l'access token depuis localStorage au chargement du composant
  useEffect(() => {
    const savedToken = localStorage.getItem("google_calendar_token");
    const tokenExpiry = localStorage.getItem("google_calendar_token_expiry");
    
    if (savedToken && tokenExpiry) {
      const expiryTime = parseInt(tokenExpiry);
      const now = Date.now();
      
      // Si le token n'est pas expiré
      if (now < expiryTime) {
        setAccessToken(savedToken);
        console.log("✅ Access token récupéré depuis localStorage");
      } else {
        console.log("⚠️ Access token expiré, suppression...");
        localStorage.removeItem("google_calendar_token");
        localStorage.removeItem("google_calendar_token_expiry");
      }
    }
  }, []);

  // 🔐 Autoriser Google Calendar
  const handleAuthorizeCalendar = async () => {
    try {
      setLoading(true);

      const isWeb = !window.Capacitor?.isNativePlatform();

      if (isWeb) {
        // ✅ WEB : Utiliser Google Identity Services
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
          scope: "https://www.googleapis.com/auth/calendar.events",
          callback: async (tokenResponse: any) => {
            if (tokenResponse && tokenResponse.access_token) {
              // ✅ Sauvegarder le token et son expiration dans localStorage
              const expiresIn = tokenResponse.expires_in || 3600; // 1 heure par défaut
              const expiryTime = Date.now() + (expiresIn * 1000);
              
              localStorage.setItem("google_calendar_token", tokenResponse.access_token);
              localStorage.setItem("google_calendar_token_expiry", expiryTime.toString());
              
              setAccessToken(tokenResponse.access_token);
              alert("✅ Google Calendar autorisé avec succès !");
            }
          },
        });

        client.requestAccessToken();
      } else {
        // ✅ MOBILE : Utiliser Capacitor GoogleAuth
        await GoogleAuth.initialize({
          clientId:
            "165743124584-h0afg9jgd0b5bjv2937nuh359vuse09q.apps.googleusercontent.com",
          scopes: ['profile', 'email', 'https://www.googleapis.com/auth/calendar',
          'https://www.googleapis.com/auth/calendar.readonly', 'https://www.googleapis.com/auth/calendar.events'],
          grantOfflineAccess: true,
        });

        const result = await GoogleAuth.signIn();

        if (result?.authentication?.accessToken) {
          // ✅ Sauvegarder le token et son expiration dans localStorage
          const expiresIn = 3600; // 1 heure
          const expiryTime = Date.now() + (expiresIn * 1000);
          
          localStorage.setItem("google_calendar_token", result.authentication.accessToken);
          localStorage.setItem("google_calendar_token_expiry", expiryTime.toString());
          
          setAccessToken(result.authentication.accessToken);
          alert("✅ Google Calendar autorisé avec succès !");
        }
      }
    } catch (err: any) {
      console.error("Error authorizing calendar:", err);
      alert("❌ Erreur lors de l'autorisation : " + err.message);
    } finally {
      setLoading(false);
    }
  };

  // 🗑️ Révoquer l'autorisation (optionnel)
  const handleRevokeAuthorization = () => {
    localStorage.removeItem("google_calendar_token");
    localStorage.removeItem("google_calendar_token_expiry");
    setAccessToken(null);
    alert("✅ Autorisation Google Calendar révoquée");
  };

  // 🔄 Vérifier si le token est expiré avant d'envoyer une requête
  const getValidAccessToken = async (): Promise<string | null> => {
    const token = localStorage.getItem("google_calendar_token");
    const tokenExpiry = localStorage.getItem("google_calendar_token_expiry");
    
    if (!token || !tokenExpiry) {
      return null;
    }
    
    const expiryTime = parseInt(tokenExpiry);
    const now = Date.now();
    
    // Si le token expire dans moins de 5 minutes, demander une nouvelle autorisation
    if (now >= expiryTime - (5 * 60 * 1000)) {
      console.log("⚠️ Token expiré ou sur le point d'expirer");
      alert("⚠️ Votre session Google Calendar a expiré. Veuillez vous reconnecter.");
      localStorage.removeItem("google_calendar_token");
      localStorage.removeItem("google_calendar_token_expiry");
      setAccessToken(null);
      return null;
    }
    
    return token;
  };

  // 📅 Créer l'événement
  const handleCreateEvent = async () => {
    if (!title || !startDate || !startTime || !endDate || !endTime) {
      alert("⚠️ Veuillez remplir tous les champs obligatoires.");
      return;
    }

    if (!accessToken) {
      alert("⚠️ Veuillez d'abord autoriser Google Calendar");
      return;
    }

    setLoading(true);

    try {
      // ✅ Vérifier que le token est toujours valide
      const validToken = await getValidAccessToken();
      if (!validToken) {
        setLoading(false);
        return;
      }

      // Convertir les dates/heures en format ISO 8601
      const startDateTime = `${startDate}T${startTime}:00`;
      const endDateTime = `${endDate}T${endTime}:00`;

      const token = localStorage.getItem("token");
      const response = await fetch(`${API_BASE_URL}/api/calendar/create-event`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          accessToken: validToken,
          title,
          description,
          startDateTime,
          endDateTime,
          location,
          discordWebhookUrl: discordWebhook,
        }),
      });

      if (response.ok) {
        const data = await response.json();
        alert(`✅ Événement créé avec succès !\n\n${data.event.link}`);
        
        // Réinitialiser le formulaire
        setTitle("");
        setDescription("");
        setStartDate("");
        setStartTime("");
        setEndDate("");
        setEndTime("");
        setLocation("");
        setDiscordWebhook("");
      } else {
        const errorData = await response.json();
        
        // ❌ Si le token est expiré ou invalide, le supprimer
        if (errorData.error && (errorData.error.includes("invalid_grant") || 
            errorData.error.includes("invalid_token") ||
            errorData.error.includes("401"))) {
          localStorage.removeItem("google_calendar_token");
          localStorage.removeItem("google_calendar_token_expiry");
          setAccessToken(null);
          alert("❌ Access token expiré. Veuillez vous reconnecter.");
        } else {
          alert(`❌ Erreur: ${errorData.error}`);
        }
      }
    } catch (error) {
      console.error("Failed to create event:", error);
      alert("❌ Échec de la création de l'événement");
    } finally {
      setLoading(false);
    }
  };

  return (
    <IonPage>
      <IonHeader>
        <IonToolbar>
          <IonButtons slot="start">
            <IonBackButton defaultHref="/services" />
          </IonButtons>
          <IonTitle>Google Calendar Event</IonTitle>
        </IonToolbar>
      </IonHeader>

      <IonContent className="ion-padding">
        <div className="calendar-container">
          {/* Autorisation Google Calendar */}
          {!accessToken ? (
            <IonCard className="calendar-card">
              <IonCardHeader>
                <IonCardTitle>
                  <IonIcon icon={logoGoogle} style={{ marginRight: "8px" }} />
                  Autoriser Google Calendar
                </IonCardTitle>
              </IonCardHeader>
              <IonCardContent>
                <p style={{ marginBottom: "1.5rem", lineHeight: "1.5" }}>
                  Autorisez l'accès à votre Google Calendar pour créer des événements
                  automatiquement.
                </p>
                <IonButton
                  expand="block"
                  onClick={handleAuthorizeCalendar}
                  disabled={loading}
                >
                  <IonIcon icon={logoGoogle} slot="start" />
                  {loading ? "Autorisation..." : "Autoriser Google Calendar"}
                </IonButton>
              </IonCardContent>
            </IonCard>
          ) : (
            <>
              {/* Badge d'autorisation */}
              <div style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                padding: "1rem",
                background: "rgba(76, 175, 80, 0.1)",
                borderRadius: "8px",
                marginBottom: "1rem",
                border: "1px solid rgba(76, 175, 80, 0.3)"
              }}>
                <div style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
                  <div style={{
                    width: "8px",
                    height: "8px",
                    borderRadius: "50%",
                    background: "#4CAF50"
                  }}></div>
                  <span style={{ fontSize: "14px", color: "#4CAF50" }}>
                    ✅ Google Calendar autorisé
                  </span>
                </div>
                <IonButton
                  size="small"
                  fill="clear"
                  color="danger"
                  onClick={handleRevokeAuthorization}
                  style={{ fontSize: "12px" }}
                >
                  Révoquer
                </IonButton>
              </div>

              {/* Formulaire de création */}
              <IonCard className="calendar-card">
                <IonCardHeader>
                  <IonCardTitle>
                    <IonIcon icon={calendar} style={{ marginRight: "8px" }} />
                    Créer un événement
                  </IonCardTitle>
                </IonCardHeader>
                <IonCardContent>
                  {/* Titre */}
                  <IonItem>
                    <IonLabel position="floating">Titre de l'événement *</IonLabel>
                    <IonInput
                      value={title}
                      placeholder="Ex: Réunion d'équipe"
                      onIonInput={(e) => setTitle(e.detail.value!)}
                    />
                  </IonItem>

                  {/* Description */}
                  <IonItem>
                    <IonLabel position="floating">Description</IonLabel>
                    <IonTextarea
                      value={description}
                      placeholder="Détails de l'événement..."
                      onIonInput={(e) => setDescription(e.detail.value!)}
                      rows={3}
                    />
                  </IonItem>

                  {/* Date de début */}
                  <IonItem>
                    <IonLabel position="floating">Date de début *</IonLabel>
                    <IonInput
                      type="date"
                      value={startDate}
                      onIonInput={(e) => setStartDate(e.detail.value!)}
                    />
                  </IonItem>

                  {/* Heure de début */}
                  <IonItem>
                    <IonLabel position="floating">Heure de début *</IonLabel>
                    <IonInput
                      type="time"
                      value={startTime}
                      onIonInput={(e) => setStartTime(e.detail.value!)}
                    />
                  </IonItem>

                  {/* Date de fin */}
                  <IonItem>
                    <IonLabel position="floating">Date de fin *</IonLabel>
                    <IonInput
                      type="date"
                      value={endDate}
                      onIonInput={(e) => setEndDate(e.detail.value!)}
                    />
                  </IonItem>

                  {/* Heure de fin */}
                  <IonItem>
                    <IonLabel position="floating">Heure de fin *</IonLabel>
                    <IonInput
                      type="time"
                      value={endTime}
                      onIonInput={(e) => setEndTime(e.detail.value!)}
                    />
                  </IonItem>

                  {/* Lieu */}
                  <IonItem>
                    <IonLabel position="floating">Lieu</IonLabel>
                    <IonInput
                      value={location}
                      placeholder="Ex: Bureau 3.14"
                      onIonInput={(e) => setLocation(e.detail.value!)}
                    />
                  </IonItem>

                  {/* Discord Webhook */}
                  <IonItem>
                    <IonLabel position="floating">Discord Webhook URL (optionnel)</IonLabel>
                    <IonInput
                      type="url"
                      value={discordWebhook}
                      placeholder="https://discord.com/api/webhooks/..."
                      onIonInput={(e) => setDiscordWebhook(e.detail.value!)}
                    />
                  </IonItem>

                  <IonButton
                    expand="block"
                    onClick={handleCreateEvent}
                    disabled={loading}
                    className="ion-margin-top"
                  >
                    {loading ? "Création..." : "Créer l'événement"}
                  </IonButton>
                </IonCardContent>
              </IonCard>

              {/* Info Card */}
              <IonCard className="calendar-card info-card">
                <IonCardHeader>
                  <IonCardTitle>📖 Comment ça marche ?</IonCardTitle>
                </IonCardHeader>
                <IonCardContent>
                  <ol style={{ paddingLeft: "1.2rem", margin: 0 }}>
                    <li>✅ Vous avez autorisé Google Calendar</li>
                    <li>Remplissez les détails de l'événement</li>
                    <li>Ajoutez un webhook Discord (optionnel)</li>
                    <li>
                      L'événement sera créé dans votre Google Calendar et une
                      notification sera envoyée sur Discord
                    </li>
                  </ol>
                </IonCardContent>
              </IonCard>
            </>
          )}
        </div>
      </IonContent>
    </IonPage>
  );
};

export default GoogleCalendarArea;