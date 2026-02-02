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
  useIonViewWillEnter,
} from "@ionic/react";
import { useState } from "react";
import { useHistory } from "react-router-dom";
import "./BitcoinArea.css";
import { API_BASE_URL } from "../../config";

const BitcoinArea: React.FC = () => {
  const [triggerType, setTriggerType] = useState<string>("price_above");
  const [threshold, setThreshold] = useState("");
  const [email, setEmail] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const history = useHistory();

  // 🎨 Load mobile CSS when page enters (Ionic lifecycle)
  useIonViewWillEnter(() => {
    const isMobile = window.location.protocol === 'capacitor:' || 
                     window.location.protocol === 'ionic:';
    
    if (isMobile) {
      import('./BitcoinArea.mobile.css').then(() => {
        console.log('₿ Bitcoin mobile CSS loaded');
      });
    }
  });

  const handleCreateArea = async () => {
    if (!threshold.trim() || !email.trim()) {
      alert("Veuillez remplir tous les champs.");
      return;
    }

    const thresholdValue = parseFloat(threshold);
    if (isNaN(thresholdValue) || thresholdValue <= 0) {
      alert("Veuillez entrer un montant valide.");
      return;
    }

    const token = localStorage.getItem("token");
    if (!token) {
      history.push("/login");
      return;
    }

    console.log("₿ ========== CRÉATION AREA BITCOIN ==========");
    console.log("₿ Token:", token ? `${token.substring(0, 20)}...` : "MANQUANT");
    console.log("₿ API URL:", `${API_BASE_URL}/api/area/create`);
    console.log("₿ Trigger Type:", triggerType);
    console.log("₿ Threshold:", thresholdValue);
    console.log("₿ Email:", email);

    const requestBody = {
      actionService: "bitcoin",
      actionType: triggerType,
      actionParam: `${thresholdValue}|${triggerType}`,
      reactionService: "email",
      reactionType: "send_email",
      reactionParam: email,
    };
    console.log("₿ Request Body:", JSON.stringify(requestBody, null, 2));

    try {
      console.log("₿ Envoi de la requête...");
      const response = await fetch(`${API_BASE_URL}/api/area/create`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(requestBody),
      });

      console.log("₿ Response Status:", response.status);
      console.log("₿ Response OK:", response.ok);

      if (response.ok) {
        const data = await response.json();
        console.log("✅ AREA Bitcoin créée avec succès:", data);
        alert("🎉 Alerte Bitcoin créée avec succès !");
        history.push("/services");
      } else {
        const errorData = await response.json();
        console.error("❌ Erreur lors de la création:", errorData);
        alert(`Erreur: ${errorData.message || errorData.error}`);
      }
    } catch (error: any) {
      console.error("❌ Failed to create Bitcoin AREA:", error);
      console.error("❌ Error name:", error?.name);
      console.error("❌ Error message:", error?.message);
      console.error("❌ Error stack:", error?.stack);
      console.error("❌ Full error object:", JSON.stringify(error, Object.getOwnPropertyNames(error)));
      alert(`Échec de la création de l'alerte Bitcoin: ${error?.message || 'Network error'}`);
    }
    console.log("₿ ==========================================");
  };

  return (
    <IonPage>
      <IonHeader>
        <IonToolbar>
          <IonButtons slot="start">
            <IonBackButton defaultHref="/services" />
          </IonButtons>
          <IonTitle>Bitcoin Price Alert</IonTitle>
        </IonToolbar>
      </IonHeader>

      <IonContent className="ion-padding">
        <IonCard className="bitcoin-card">
          <IonCardHeader>
            <IonCardTitle>⚡ Configurez votre alerte Bitcoin</IonCardTitle>
          </IonCardHeader>
          <IonCardContent>
            <p style={{ marginBottom: "1.5rem", lineHeight: "1.5" }}>
              Recevez une alerte email quand le prix du Bitcoin dépasse ou descend en-dessous
              du seuil que vous définissez.
            </p>

            {/* TYPE DE DÉCLENCHEMENT */}
            <IonItem>
              <IonLabel position="floating">Type d'alerte</IonLabel>
              <IonSelect
                value={triggerType}
                onIonChange={(e) => setTriggerType(e.detail.value)}
              >
                <IonSelectOption value="price_above">
                  📈 Bitcoin dépasse le seuil
                </IonSelectOption>
                <IonSelectOption value="price_below">
                  📉 Bitcoin descend en-dessous du seuil
                </IonSelectOption>
              </IonSelect>
            </IonItem>

            {/* SEUIL EN USD */}
            <IonItem>
              <IonLabel position="floating">Seuil en USD ($)</IonLabel>
              <IonInput
                type="number"
                value={threshold}
                placeholder="Ex: 50000"
                onIonInput={(e) => setThreshold(e.detail.value!)}
                inputMode="decimal"
              />
            </IonItem>

            {/* EMAIL DE DESTINATION */}
            <IonItem>
              <IonLabel position="floating">Email pour l'alerte</IonLabel>
              <IonInput
                type="email"
                value={email}
                placeholder="votre@email.com"
                onIonInput={(e) => setEmail(e.detail.value!)}
              />
            </IonItem>

            <IonButton
              expand="block"
              onClick={handleCreateArea}
              className="ion-margin-top"
              color="primary"
            >
              Créer l'alerte Bitcoin
            </IonButton>
          </IonCardContent>
        </IonCard>

        {/* INFO CARD */}
        <IonCard className="bitcoin-info-card">
          <IonCardHeader>
            <IonCardTitle>📖 Comment ça marche ?</IonCardTitle>
          </IonCardHeader>
          <IonCardContent>
            <ol style={{ paddingLeft: "1.2rem", margin: 0 }}>
              <li>Choisissez le type d'alerte (hausse ou baisse)</li>
              <li>Définissez le seuil en USD</li>
              <li>Entrez votre email</li>
              <li>
                Dès que le Bitcoin franchit votre seuil, vous recevrez un email
                d'alerte avec le prix actuel
              </li>
              <li>L'alerte ne se déclenche qu'une fois par franchissement</li>
            </ol>
          </IonCardContent>
        </IonCard>

        {/* PRIX ACTUEL */}
        <IonCard className="bitcoin-price-card">
          <IonCardHeader>
            <IonCardTitle>💰 Prix en temps réel</IonCardTitle>
          </IonCardHeader>
          <IonCardContent>
            <p style={{ textAlign: "center", fontSize: "1.5rem", color: "#f7931a" }}>
              Données mises à jour chaque minute
            </p>
            <p style={{ textAlign: "center", fontSize: "0.9rem", color: "#aaa" }}>
              Source: CoinGecko API
            </p>
          </IonCardContent>
        </IonCard>
      </IonContent>
    </IonPage>
  );
};

export default BitcoinArea;