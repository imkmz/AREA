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
  IonSelect,
  IonSelectOption,
} from "@ionic/react";
import { useState, useEffect } from "react";
import { useHistory } from "react-router-dom";
import { Capacitor } from '@capacitor/core';
import { API_BASE_URL } from "../../config";
import "../../theme/variables.css";

const TwitchArea: React.FC = () => {
  const [twitchLogin, setTwitchLogin] = useState("");
  const [reactionType, setReactionType] = useState("send_email");
  const [reactionParam, setReactionParam] = useState("");
  const [loading, setLoading] = useState(false);
  const history = useHistory();

  // Charger le CSS approprié selon la plateforme
  useEffect(() => {
    const isNative = Capacitor.isNativePlatform();
    const platform = isNative ? '📱 Mobile' : '🌐 Web';
    
    console.log(`✨ Platform detected: ${platform}`);
    
    if (isNative) {
      import('./TwitchArea.mobile.css').then(() => {
        console.log('✅ Mobile CSS loaded for TwitchArea');
      }).catch(err => {
        console.warn('⚠️ Could not load mobile CSS:', err);
      });
    } else {
      import('./TwitchArea.css').then(() => {
        console.log('✅ Web CSS loaded for TwitchArea');
      }).catch(err => {
        console.warn('⚠️ Could not load web CSS:', err);
      });
    }
  }, []);

  const handleCreateArea = async () => {
    console.log("\n📺 ========== TWITCH AREA CREATION ==========");
    console.log("📥 Inputs:", { twitchLogin, reactionType, reactionParam });
    
    if (!twitchLogin.trim() || !reactionParam.trim()) {
      console.log("❌ Validation échouée: champs vides");
      alert("⚠️ Veuillez remplir tous les champs.");
      return;
    }

    const token = localStorage.getItem("token");
    console.log("🔑 Token présent:", !!token);
    console.log("🔑 Token:", token ? `${token.substring(0, 20)}...` : "null");
    
    if (!token) {
      console.log("❌ Pas de token, redirection vers login");
      history.push("/login");
      return;
    }

    setLoading(true);

    const requestBody = {
      actionService: "twitch",
      actionType: "stream_started",
      actionParam: twitchLogin.toLowerCase(),
      reactionService: reactionType === "send_email" ? "email" : "discord",
      reactionType: reactionType,
      reactionParam: reactionParam,
    };
    
    console.log("📦 Request body:", JSON.stringify(requestBody, null, 2));
    console.log("🌐 API URL:", `${API_BASE_URL}/api/area/create`);

    try {
      console.log("🚀 Envoi de la requête...");
      const response = await fetch(`${API_BASE_URL}/api/area/create`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(requestBody),
      });

      console.log("📡 Réponse reçue:");
      console.log("  - Status:", response.status);
      console.log("  - Status Text:", response.statusText);
      console.log("  - OK:", response.ok);

      if (response.ok) {
        const data = await response.json();
        console.log("✅ Succès! Data:", JSON.stringify(data, null, 2));
        alert("✅ AREA Twitch créée avec succès !");
        console.log("📺 ==========================================\n");
        history.push("/services");
      } else {
        const errorData = await response.json();
        console.error("❌ Erreur HTTP:", response.status);
        console.error("📋 Error Data:", JSON.stringify(errorData, null, 2));
        console.log("📺 ==========================================\n");
        alert(`❌ Erreur: ${errorData.message || "Erreur inconnue"}`);
      }
    } catch (error) {
      console.error("❌ EXCEPTION lors de la création:", error);
      console.error("📋 Stack:", error instanceof Error ? error.stack : "N/A");
      console.log("📺 ==========================================\n");
      alert("❌ Échec de la création de l'AREA");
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
          <IonTitle>📺 Twitch Live Alerts</IonTitle>
        </IonToolbar>
      </IonHeader>

      <IonContent className="ion-padding">
        <IonCard className="twitch-card">
          <IonCardHeader>
            <IonCardTitle>Configurer les alertes Twitch</IonCardTitle>
          </IonCardHeader>
          <IonCardContent>
            <p style={{ marginBottom: "1.5rem", color: "#aaa" }}>
              Recevez une notification quand votre streamer préféré commence un live.
            </p>

            {/* Twitch Login Input */}
            <IonItem>
              <IonLabel position="floating">Twitch Login *</IonLabel>
              <IonInput
                value={twitchLogin}
                placeholder="Ex: pokimane, xqc, valorant"
                onIonInput={(e) => setTwitchLogin(e.detail.value!)}
              />
            </IonItem>

            <div style={{ margin: "0.5rem 1rem", fontSize: "0.85rem", color: "#888" }}>
              💡 Entrez le nom d'utilisateur Twitch (sans @)
            </div>

            {/* Reaction Type Selection */}
            <IonItem>
              <IonLabel position="floating">Type de notification</IonLabel>
              <IonSelect
                value={reactionType}
                onIonChange={(e) => setReactionType(e.detail.value)}
              >
                <IonSelectOption value="send_email">
                  📧 Email
                </IonSelectOption>
                <IonSelectOption value="send_webhook">
                  🎮 Discord Webhook
                </IonSelectOption>
              </IonSelect>
            </IonItem>

            {/* Reaction Param Input */}
            <IonItem>
              <IonLabel position="floating">
                {reactionType === "send_email" ? "Email *" : "Discord Webhook URL *"}
              </IonLabel>
              <IonInput
                type={reactionType === "send_email" ? "email" : "url"}
                value={reactionParam}
                placeholder={
                  reactionType === "send_email"
                    ? "user@example.com"
                    : "https://discord.com/api/webhooks/..."
                }
                onIonInput={(e) => setReactionParam(e.detail.value!)}
              />
            </IonItem>

            <IonButton
              expand="block"
              onClick={handleCreateArea}
              disabled={loading}
              className="ion-margin-top twitch-button"
            >
              {loading ? "⏳ Création..." : "✅ Créer l'AREA"}
            </IonButton>
          </IonCardContent>
        </IonCard>

        {/* Info Card */}
        <IonCard className="info-card">
          <IonCardHeader>
            <IonCardTitle>📖 Comment ça marche ?</IonCardTitle>
          </IonCardHeader>
          <IonCardContent>
            <ol style={{ paddingLeft: "1.5rem", lineHeight: "1.8" }}>
              <li>Entrez le nom du streamer Twitch</li>
              <li>Choisissez le type de notification (email ou Discord)</li>
              <li>AREA vérifie toutes les minutes</li>
              <li>Quand le streamer commence un live, vous recevez une alerte!</li>
            </ol>
          </IonCardContent>
        </IonCard>

        {/* API Info Card */}
        <IonCard className="config-card">
          <IonCardHeader>
            <IonCardTitle>🔑 Configuration requise</IonCardTitle>
          </IonCardHeader>
          <IonCardContent>
            <p>Pour que ce service fonctionne, assurez-vous que les variables d'env sont configurées:</p>
            <ul style={{ paddingLeft: "1.5rem" }}>
              <li><code>TWITCH_CLIENT_ID</code></li>
              <li><code>TWITCH_CLIENT_SECRET</code></li>
              <li><code>TWITCH_ACCESS_TOKEN</code></li>
            </ul>
            <p style={{ fontSize: "0.85rem", color: "#999", marginTop: "1rem" }}>
              Obtenez ces credentials sur{" "}
              <a href="https://dev.twitch.tv/console/apps" target="_blank" rel="noopener noreferrer">
                dev.twitch.tv
              </a>
            </p>
          </IonCardContent>
        </IonCard>
      </IonContent>
    </IonPage>
  );
};

export default TwitchArea;