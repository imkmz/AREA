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

const DiscordArea: React.FC = () => {
  const [actionType, setActionType] = useState<string>("new_message");
  const [channelId, setChannelId] = useState("");
  const [reactionType, setReactionType] = useState<string>("send_email");
  const [reactionParam, setReactionParam] = useState("");
  const history = useHistory();

  // Charger le CSS approprié selon la plateforme
  useEffect(() => {
    const isNative = Capacitor.isNativePlatform();
    const platform = isNative ? '📱 Mobile' : '🌐 Web';
    
    console.log(`✨ Platform detected: ${platform}`);
    
    if (isNative) {
      import('./DiscordArea.mobile.css').then(() => {
        console.log('✅ Mobile CSS loaded');
      }).catch(err => {
        console.warn('⚠️ Could not load mobile CSS:', err);
      });
    } else {
      import('./DiscordArea.css').then(() => {
        console.log('✅ Web CSS loaded');
      }).catch(err => {
        console.warn('⚠️ Could not load web CSS:', err);
      });
    }
  }, []);

  const handleCreateArea = async () => {
    console.log("\n💬 ========== DISCORD AREA CREATION ==========");
    console.log("📥 Inputs:", { actionType, channelId, reactionType, reactionParam });
    
    if (!channelId.trim() || !reactionParam.trim()) {
      console.log("❌ Validation échouée: champs vides");
      alert("Veuillez remplir tous les champs.");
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

    const requestBody = {
      actionService: "discord",
      actionType: actionType,
      actionParam: channelId,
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
        alert("AREA Discord créée avec succès !");
        console.log("💬 ==========================================\n");
        history.push("/services");
      } else {
        const errorData = await response.json();
        console.error("❌ Erreur HTTP:", response.status);
        console.error("📋 Error Data:", JSON.stringify(errorData, null, 2));
        console.log("💬 ==========================================\n");
        alert(`Erreur: ${errorData.message}`);
      }
    } catch (error) {
      console.error("❌ EXCEPTION lors de la création:", error);
      console.error("📋 Stack:", error instanceof Error ? error.stack : "N/A");
      console.log("💬 ==========================================\n");
      alert("Échec de la création de l'AREA. Vérifiez la console.");
    }
  };

  return (
    <IonPage>
      <IonHeader>
        <IonToolbar>
          <IonButtons slot="start">
            <IonBackButton defaultHref="/services" />
          </IonButtons>
          <IonTitle>Discord AREA</IonTitle>
        </IonToolbar>
      </IonHeader>

      <IonContent className="ion-padding">
        <IonCard>
          <IonCardHeader>
            <IonCardTitle>Configure Discord Automation</IonCardTitle>
          </IonCardHeader>
          <IonCardContent>
            <p style={{ marginBottom: "1.5rem" }}>
              Monitor Discord channels and trigger automated actions when events occur.
            </p>

            {/* ACTION SELECTION */}
            <IonItem>
              <IonLabel position="floating">Trigger Event</IonLabel>
              <IonSelect
                value={actionType}
                onIonChange={(e) => setActionType(e.detail.value)}
              >
                <IonSelectOption value="new_message">
                  New Message in Channel
                </IonSelectOption>
                <IonSelectOption value="user_joined">
                  User Joined Server
                </IonSelectOption>
              </IonSelect>
            </IonItem>

            {/* CHANNEL ID INPUT */}
            <IonItem>
              <IonLabel position="floating">Discord Channel ID</IonLabel>
              <IonInput
                value={channelId}
                placeholder="Ex: 123456789012345678"
                onIonInput={(e) => setChannelId(e.detail.value!)}
              ></IonInput>
            </IonItem>

            <div style={{ margin: "0.5rem 1rem", fontSize: "0.85rem", color: "#888" }}>
              💡 Right-click on a channel in Discord → Copy Channel ID
            </div>

            {/* REACTION SELECTION */}
            <IonItem>
              <IonLabel position="floating">Reaction Type</IonLabel>
              <IonSelect
                value={reactionType}
                onIonChange={(e) => setReactionType(e.detail.value)}
              >
                <IonSelectOption value="send_email">
                  Send Email
                </IonSelectOption>
                <IonSelectOption value="send_webhook">
                  Send Discord Webhook
                </IonSelectOption>
              </IonSelect>
            </IonItem>

            {/* REACTION PARAM INPUT */}
            <IonItem>
              <IonLabel position="floating">
                {reactionType === "send_email"
                  ? "Destination Email"
                  : "Discord Webhook URL"}
              </IonLabel>
              <IonInput
                type={reactionType === "send_email" ? "email" : "url"}
                value={reactionParam}
                placeholder={
                  reactionType === "send_email"
                    ? "Ex: your.email@example.com"
                    : "Ex: https://discord.com/api/webhooks/..."
                }
                onIonInput={(e) => setReactionParam(e.detail.value!)}
              ></IonInput>
            </IonItem>

            <IonButton
              expand="block"
              onClick={handleCreateArea}
              className="ion-margin-top"
            >
              Create Discord AREA
            </IonButton>
          </IonCardContent>
        </IonCard>

        {/* INFO CARD */}
        <IonCard>
          <IonCardHeader>
            <IonCardTitle>📖 How to get Discord IDs</IonCardTitle>
          </IonCardHeader>
          <IonCardContent>
            <ol style={{ paddingLeft: "1.5rem" }}>
              <li>
                <strong>Enable Developer Mode:</strong> Discord Settings →
                Advanced → Enable "Developer Mode"
              </li>
              <li>
                <strong>Get Channel ID:</strong> Right-click on any channel →
                "Copy Channel ID"
              </li>
              <li>
                <strong>Create Webhook:</strong> Channel Settings → Integrations
                → Webhooks → New Webhook
              </li>
            </ol>
          </IonCardContent>
        </IonCard>
      </IonContent>
    </IonPage>
  );
};

export default DiscordArea;