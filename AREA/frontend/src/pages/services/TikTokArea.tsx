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
import { DISCORD_CONFIG, sendDiscordWebhook } from "../../config/discord";
import "../../theme/variables.css";

const TikTokArea: React.FC = () => {
  const [username, setUsername] = useState("");
  const [reactionType, setReactionType] = useState<string>("email");
  const [email, setEmail] = useState("");
  const [webhookUrl, setWebhookUrl] = useState("");
  const history = useHistory();

  // Charger le CSS approprié selon la plateforme
  useEffect(() => {
    const isNative = Capacitor.isNativePlatform();
    const platform = isNative ? '📱 Mobile' : '🌐 Web';
    
    console.log(`✨ Platform detected: ${platform}`);
    
    if (isNative) {
      import('./TikTokArea.mobile.css').then(() => {
        console.log('✅ Mobile CSS loaded for TikTokArea');
      }).catch(err => {
        console.warn('⚠️ Could not load mobile CSS:', err);
      });
    } else {
      import('./TikTokArea.css').then(() => {
        console.log('✅ Web CSS loaded for TikTokArea');
      }).catch(err => {
        console.warn('⚠️ Could not load web CSS:', err);
      });
    }
  }, []);

  const sendDiscordNotification = async (areaData: any) => {
    const webhookUrl = "https://discord.com/api/webhooks/1445771647884853248/oWLj0K3XM2A-mjZVduuZvbEuD2JBg56-uoDWcsVPfu7YPJ-UVAPOQZ6DMC8w5hbo82Er";

    if (!webhookUrl || webhookUrl.includes("YOUR_WEBHOOK")) {
      console.warn("Discord webhook not configured, skipping notification");
      return;
    }

    const embed = {
      title: "✅ Nouvelle AREA créée !",
      description: "Une automatisation TikTok → Email a été configurée avec succès.",
      color: DISCORD_CONFIG.COLORS.SUCCESS,
      fields: [
        {
          name: "🎵 Service Action",
          value: "TikTok - Nouvelle vidéo",
          inline: true
        },
        {
          name: "📧 Service Réaction",
          value: "Email",
          inline: true
        },
        {
          name: "👤 TikTok Username",
          value: areaData.actionParam || "N/A",
          inline: false
        },
        {
          name: "📬 Email destination",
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
    console.log("\n🎵 ========== TIKTOK AREA CREATION ==========");
    console.log("📥 Inputs:", { username, reactionType, email, webhookUrl });
    
    // Validation selon le type de réaction
    if (!username.trim()) {
      console.log("❌ Validation échouée: username vide");
      alert("Veuillez entrer un username TikTok.");
      return;
    }

    if (reactionType === "email" && !email.trim()) {
      console.log("❌ Validation échouée: email vide");
      alert("Veuillez entrer une adresse email.");
      return;
    }

    if (reactionType === "discord" && !webhookUrl.trim()) {
      console.log("❌ Validation échouée: webhook URL vide");
      alert("Veuillez entrer une URL de webhook Discord.");
      return;
    }

    // Validation simple du username TikTok
    if (username.length < 2 || username.length > 24) {
      console.log("❌ Validation échouée: username invalide");
      alert("Le username TikTok doit faire entre 2 et 24 caractères.");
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
      actionService: "tiktok",
      actionType: "new_video",
      actionParam: username.replace("@", ""), // Enlever le @ s'il y en a un
      reactionService: reactionType === "email" ? "email" : "discord",
      reactionType: reactionType === "email" ? "send_email" : "send_webhook",
      reactionParam: reactionType === "email" ? email : webhookUrl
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
        
        // Envoyer notification Discord
        console.log("📨 Envoi notification Discord...");
        await sendDiscordNotification(data.area);
        console.log("✅ Notification Discord envoyée");
        
        alert("✅ AREA TikTok créée avec succès !");
        console.log("🎵 ==========================================\n");
        history.push("/services");
      } else {
        const errorData = await response.json();
        console.error("❌ Erreur HTTP:", response.status);
        console.error("📋 Error Data:", JSON.stringify(errorData, null, 2));
        console.log("🎵 ==========================================\n");
        alert(`❌ Erreur: ${errorData.error || errorData.message}`);
      }
    } catch (error) {
      console.error("❌ EXCEPTION lors de la création:", error);
      console.error("📋 Stack:", error instanceof Error ? error.stack : "N/A");
      console.log("🎵 ==========================================\n");
      alert("Échec de la création de l'AREA TikTok");
    }
  };

  return (
    <IonPage>
      <IonHeader>
        <IonToolbar>
          <IonButtons slot="start">
            <IonBackButton defaultHref="/services" />
          </IonButtons>
          <IonTitle>TikTok AREA</IonTitle>
        </IonToolbar>
      </IonHeader>

      <IonContent className="ion-padding">
        <IonCard className="tiktok-area-card">
          <IonCardHeader>
            <IonCardTitle>🎵 Nouvelle vidéo TikTok</IonCardTitle>
          </IonCardHeader>
          <IonCardContent>
            <p>
              Recevez une notification quand votre créateur TikTok préféré poste une nouvelle vidéo.
            </p>
            <IonItem>
              <IonLabel position="floating">Username TikTok *</IonLabel>
              <IonInput
                value={username}
                placeholder="Ex: cristiano (sans @)"
                onIonInput={(e) => setUsername(e.detail.value!)}
              />
            </IonItem>

            <IonItem>
              <IonLabel position="floating">Type de notification *</IonLabel>
              <IonSelect
                value={reactionType}
                placeholder="Choisir une réaction"
                onIonChange={(e) => setReactionType(e.detail.value!)}
              >
                <IonSelectOption value="email">📧 Email</IonSelectOption>
                <IonSelectOption value="discord">💬 Discord Webhook</IonSelectOption>
              </IonSelect>
            </IonItem>

            {reactionType === "email" && (
              <IonItem>
                <IonLabel position="floating">Email de destination *</IonLabel>
                <IonInput
                  type="email"
                  value={email}
                  placeholder="votre@email.com"
                  onIonInput={(e) => setEmail(e.detail.value!)}
                />
              </IonItem>
            )}

            {reactionType === "discord" && (
              <IonItem>
                <IonLabel position="floating">URL du Webhook Discord *</IonLabel>
                <IonInput
                  type="url"
                  value={webhookUrl}
                  placeholder="https://discord.com/api/webhooks/..."
                  onIonInput={(e) => setWebhookUrl(e.detail.value!)}
                />
              </IonItem>
            )}

            <IonButton expand="block" onClick={handleCreateArea} className="ion-margin-top">
              Créer l'AREA TikTok
            </IonButton>
          </IonCardContent>
        </IonCard>

        {/* Info Card */}
        <IonCard className="info-card">
          <IonCardHeader>
            <IonCardTitle>📖 Comment ça marche ?</IonCardTitle>
          </IonCardHeader>
          <IonCardContent>
            <ol>
              <li>Entrez le username TikTok (sans @)</li>
              <li>Choisissez le type de notification (Email ou Discord)</li>
              <li>AREA vérifie toutes les minutes</li>
              <li>Vous recevez une notification quand une nouvelle vidéo est postée !</li>
            </ol>
          </IonCardContent>
        </IonCard>

        {/* Tips Card */}
        <IonCard className="tips-card">
          <IonCardHeader>
            <IonCardTitle>💡 Conseils</IonCardTitle>
          </IonCardHeader>
          <IonCardContent>
            <ul>
              <li>N'incluez pas le @ avant le username</li>
              <li>Assurez-vous que le compte TikTok est public</li>
              <li>Les vérifications se font toutes les minutes</li>
              <li>Vous recevrez un email dès qu'une nouvelle vidéo est détectée</li>
            </ul>
          </IonCardContent>
        </IonCard>
      </IonContent>
    </IonPage>
  );
};

export default TikTokArea;