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
  IonSegment,
  IonSegmentButton,
} from "@ionic/react";
import { useState, useEffect } from "react";
import { useHistory } from "react-router-dom";
import { Capacitor } from '@capacitor/core';
import { API_BASE_URL } from "../../config";
import { DISCORD_CONFIG, sendDiscordWebhook } from "../../config/discord";
import "../../theme/variables.css";

const YouTubeArea: React.FC = () => {
  const [channelId, setChannelId] = useState("");
  const [reactionService, setReactionService] = useState<"email" | "telegram">("email");
  const [reactionParam, setReactionParam] = useState("");

  // Charger le CSS approprié selon la plateforme
  useEffect(() => {
    const isNative = Capacitor.isNativePlatform();
    const platform = isNative ? '📱 Mobile' : '🌐 Web';
    
    console.log(`✨ Platform detected: ${platform}`);
    
    if (isNative) {
      import('./YouTubeArea.mobile.css').then(() => {
        console.log('✅ Mobile CSS loaded for YouTubeArea');
      }).catch(err => {
        console.warn('⚠️ Could not load mobile CSS:', err);
      });
    } else {
      import('./YouTubeArea.css').then(() => {
        console.log('✅ Web CSS loaded for YouTubeArea');
      }).catch(err => {
        console.warn('⚠️ Could not load web CSS:', err);
      });
    }
  }, []);
  const history = useHistory();

  const sendDiscordNotification = async (areaData: any) => {
    const webhookUrl = "https://discord.com/api/webhooks/1445771647884853248/oWLj0K3XM2A-mjZVduuZvbEuD2JBg56-uoDWcsVPfu7YPJ-UVAPOQZ6DMC8w5hbo82Er";

    if (!webhookUrl || webhookUrl.includes("YOUR_WEBHOOK")) {
      console.warn("Discord webhook not configured, skipping notification");
      return;
    }

    const embed = {
      title: "✅ Nouvelle AREA créée !",
      description: "Une automatisation YouTube → Email a été configurée avec succès.",
      color: DISCORD_CONFIG.COLORS.SUCCESS,
      fields: [
        {
          name: "🎥 Service Action",
          value: "YouTube - Nouvelle vidéo",
          inline: true
        },
        {
          name: "📧 Service Réaction",
          value: reactionService === "email" ? "Email" : "Telegram",
          inline: true,
        },
        {
          name: "📺 Chaîne YouTube",
          value: areaData.actionParam || "N/A",
          inline: false
        },
        {
          name: reactionService === "email" ? "📬 Email destination" : "📨 Chat ID Telegram",
          value: areaData.reactionParam || "N/A",
          inline: false
        },
        {
          name: "🆔 AREA ID",
          value: `#${areaData.id}`,
          inline: true
        },
        {
          name: "👤 User ID",
          value: `#${areaData.userId}`,
          inline: true
        },
        {
          name: "🕐 Date de création",
          value: new Date(areaData.createdAt).toLocaleString("fr-FR"),
          inline: false
        }
      ],
      timestamp: new Date().toISOString(),
      footer: {
        text: "AREA Platform - Mobile App"
      }
    };

    await sendDiscordWebhook(webhookUrl, [embed]);
  };

  const handleCreateArea = async () => {
    console.log("\n📺 ========== YOUTUBE AREA CREATION ==========");
    console.log("📥 Inputs:", { channelId, reactionService, reactionParam });
    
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

    const reactionType = reactionService === "email" ? "send_email" : "send_message";

    const body = {
      actionService: "youtube",
      actionType: "new_video",
      actionParam: channelId,
      reactionService,
      reactionType,
      reactionParam,
    };

    console.log("📦 Request body:", JSON.stringify(body, null, 2));
    console.log("🌐 API URL:", `${API_BASE_URL}/api/area/create`);

    try {
      console.log("🚀 Envoi de la requête...");

      const response = await fetch(`${API_BASE_URL}/api/area/create`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(body),
      });

      console.log("📡 Réponse reçue:");
      console.log("  - Status:", response.status);
      console.log("  - Status Text:", response.statusText);
      console.log("  - OK:", response.ok);

      if (response.ok) {
        const data = await response.json();
        console.log("✅ Succès! Data:", JSON.stringify(data, null, 2));
        
        console.log("📨 Envoi notification Discord...");
        await sendDiscordNotification(data.area);
        console.log("✅ Notification Discord envoyée");
        
        alert("AREA créée avec succès !");
        console.log("📺 ==========================================\n");
        history.push("/services");
      } else {
        const errorData = await response.json();
        console.error("❌ Erreur HTTP:", response.status);
        console.error("📋 Error Data:", JSON.stringify(errorData, null, 2));
        console.log("📺 ==========================================\n");
        alert(`Erreur: ${errorData.error || errorData.message || "Erreur inconnue"}`);
      }
    } catch (error) {
      console.error("❌ EXCEPTION lors de la création:", error);
      console.error("📋 Stack:", error instanceof Error ? error.stack : "N/A");
      console.log("📺 ==========================================\n");
      alert(`Échec de la création de l'AREA: ${error instanceof Error ? error.message : "Erreur réseau"}`);
    }
  };

  return (
    <IonPage>
      <IonHeader>
        <IonToolbar>
          <IonButtons slot="start">
            <IonBackButton defaultHref="/home" />
          </IonButtons>
          <IonTitle>YouTube AREA</IonTitle>
        </IonToolbar>
      </IonHeader>
      <IonContent className="ion-padding">
        <IonCard className="youtube-area-card">
          <IonCardHeader>
            <IonCardTitle>Nouvelle vidéo YouTube → Notification</IonCardTitle>
          </IonCardHeader>
          <IonCardContent>
            <p>
              Cette AREA enverra une notification lorsqu'une nouvelle vidéo sera publiée sur une chaîne YouTube spécifique.
            </p>
            <IonItem>
              <IonLabel position="floating">ID de la chaîne YouTube</IonLabel>
              <IonInput
                value={channelId}
                placeholder="UCX6OQ3DkcsbYNE6H8uQQuVA"
                onIonInput={(e) => setChannelId(e.detail.value!)}
              ></IonInput>
            </IonItem>

            <IonSegment
              value={reactionService}
              onIonChange={(e) => {
                setReactionService(e.detail.value as "email" | "telegram");
                setReactionParam(""); // Reset le champ quand on change
              }}
              className="ion-margin-vertical"
            >
              <IonSegmentButton value="email">
                <IonLabel>Email</IonLabel>
              </IonSegmentButton>
              <IonSegmentButton value="telegram">
                <IonLabel>Telegram</IonLabel>
              </IonSegmentButton>
            </IonSegment>

            <IonItem>
              <IonLabel position="floating">
                {reactionService === "email" ? "Email de destination" : "Chat ID Telegram"}
              </IonLabel>
              <IonInput
                type={reactionService === "email" ? "email" : "text"}
                value={reactionParam}
                placeholder={
                  reactionService === "email" ? "votre@email.com" : "-100... ou @channel"
                }
                onIonInput={(e) => setReactionParam(e.detail.value!)}
              ></IonInput>
            </IonItem>
            <IonButton expand="block" onClick={handleCreateArea} className="ion-margin-top">
              Créer l'AREA
            </IonButton>
          </IonCardContent>
        </IonCard>
      </IonContent>
    </IonPage>
  );
};

export default YouTubeArea;