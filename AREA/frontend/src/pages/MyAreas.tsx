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
  IonButtons,
  IonBackButton,
  IonList,
  IonItem,
  IonLabel,
  IonIcon,
  IonBadge,
} from "@ionic/react";
import { trashOutline, warningOutline } from "ionicons/icons";
import { useEffect, useState } from "react";
import { useHistory } from "react-router-dom";
import { API_BASE_URL } from "../config";

interface Area {
  id: number;
  actionService: string;
  actionType: string;
  actionParam: string;
  reactionService: string;
  reactionType: string;
  reactionParam: string;
  lastExecutedData: string | null;
}

const MyAreas: React.FC = () => {
  const [areas, setAreas] = useState<Area[]>([]);
  const [loading, setLoading] = useState(true);
  const history = useHistory();

  useEffect(() => {
    loadAreas();
  }, []);

  const loadAreas = async () => {
    console.log("\n📋 ========== CHARGEMENT DES AREAS ==========");
    try {
      const token = localStorage.getItem("token");
      console.log("🔑 Token présent:", !!token);
      console.log("🔑 Token:", token ? `${token.substring(0, 20)}...` : "null");
      
      if (!token) {
        console.log("❌ Pas de token, redirection vers login");
        history.push("/login");
        return;
      }

      console.log("🌐 API URL:", `${API_BASE_URL}/api/area/list`);
      console.log("🚀 Envoi de la requête...");
      
      const response = await fetch(`${API_BASE_URL}/api/area/list`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      console.log("📡 Réponse reçue:");
      console.log("  - Status:", response.status);
      console.log("  - Status Text:", response.statusText);
      console.log("  - OK:", response.ok);

      if (response.ok) {
        const data = await response.json();
        console.log("✅ Data reçue:", JSON.stringify(data, null, 2));
        console.log(`📊 Nombre d'AREAs: ${data.areas?.length || 0}`);
        setAreas(data.areas);
      } else {
        const errorData = await response.json();
        console.error("❌ Erreur HTTP:", response.status);
        console.error("📋 Error Data:", JSON.stringify(errorData, null, 2));
      }
    } catch (error) {
      console.error("❌ EXCEPTION lors du chargement:", error);
      console.error("📋 Stack:", error instanceof Error ? error.stack : "N/A");
    } finally {
      setLoading(false);
      console.log("📋 ========================================\n");
    }
  };

  const handleDelete = async (id: number) => {
    if (!confirm("Êtes-vous sûr de vouloir supprimer cette AREA ?")) return;

    try {
      const token = localStorage.getItem("token");
      const response = await fetch(`${API_BASE_URL}/api/area/delete/${id}`, {
        method: "DELETE",
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (response.ok) {
        alert("AREA supprimée avec succès !");
        loadAreas();
      } else {
        alert("Échec de la suppression de l'AREA");
      }
    } catch (error) {
      console.error("Error deleting area:", error);
      alert("Erreur lors de la suppression de l'AREA");
    }
  };

  // Validation d'un ID YouTube
  const isValidYouTubeId = (channelId: string): boolean => {
    return /^UC[a-zA-Z0-9_-]{22}$/.test(channelId);
  };

  return (
    <IonPage>
      <IonHeader>
        <IonToolbar>
          <IonButtons slot="start">
            <IonBackButton defaultHref="/services" />
          </IonButtons>
          <IonTitle>Mes AREAs Actives</IonTitle>
        </IonToolbar>
      </IonHeader>

      <IonContent className="ion-padding">
        {loading ? (
          <p style={{ textAlign: "center", color: "#fff" }}>Chargement...</p>
        ) : areas.length === 0 ? (
          <IonCard>
            <IonCardContent>
              <p>Vous n'avez aucune AREA active.</p>
              <IonButton onClick={() => history.push("/services")}>
                Créer votre première AREA
              </IonButton>
            </IonCardContent>
          </IonCard>
        ) : (
          <IonList>
            {areas.map((area) => {
              const hasIssue =
                area.actionService === "youtube" &&
                !isValidYouTubeId(area.actionParam);

              return (
                <IonCard
                  key={area.id}
                  style={{
                    border: hasIssue ? "2px solid #ff9800" : "none",
                  }}
                >
                  <IonCardHeader>
                    <div
                      style={{
                        display: "flex",
                        justifyContent: "space-between",
                        alignItems: "center",
                      }}
                    >
                      <IonCardTitle>
                        {area.actionService} → {area.reactionService}
                      </IonCardTitle>
                      {hasIssue && (
                        <IonBadge color="warning">
                          <IonIcon icon={warningOutline} /> ID Invalide
                        </IonBadge>
                      )}
                    </div>
                  </IonCardHeader>
                  <IonCardContent>
                    <IonItem lines="none">
                      <IonLabel>
                        <h3>🎬 Déclencheur</h3>
                        <p>
                          <strong>Service:</strong> {area.actionService}
                        </p>
                        <p>
                          <strong>Type:</strong> {area.actionType}
                        </p>
                        <p>
                          <strong>Paramètre:</strong>{" "}
                          <code
                            style={{
                              background: hasIssue ? "#ff9800" : "#333",
                              padding: "2px 6px",
                              borderRadius: "4px",
                            }}
                          >
                            {area.actionParam}
                          </code>
                        </p>
                        {hasIssue && (
                          <p style={{ color: "#ff9800", marginTop: "8px" }}>
                            ⚠️ Cet ID de chaîne YouTube semble invalide. Il doit
                            commencer par "UC" et faire 24 caractères.
                          </p>
                        )}
                      </IonLabel>
                    </IonItem>

                    <IonItem lines="none">
                      <IonLabel>
                        <h3>⚡ Réaction</h3>
                        <p>
                          <strong>Service:</strong> {area.reactionService}
                        </p>
                        <p>
                          <strong>Type:</strong> {area.reactionType}
                        </p>
                        <p>
                          <strong>Cible:</strong> {area.reactionParam}
                        </p>
                      </IonLabel>
                    </IonItem>

                    {area.lastExecutedData && (
                      <IonItem lines="none">
                        <IonLabel>
                          <p>
                            <strong>Dernière exécution:</strong>{" "}
                            {area.lastExecutedData.substring(0, 30)}...
                          </p>
                        </IonLabel>
                      </IonItem>
                    )}

                    <IonButton
                      color="danger"
                      expand="block"
                      onClick={() => handleDelete(area.id)}
                      style={{ marginTop: "1rem" }}
                    >
                      <IonIcon icon={trashOutline} slot="start" />
                      Supprimer l'AREA
                    </IonButton>
                  </IonCardContent>
                </IonCard>
              );
            })}
          </IonList>
        )}
      </IonContent>
    </IonPage>
  );
};

export default MyAreas;