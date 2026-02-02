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
  IonGrid,
  IonRow,
  IonCol,
  IonIcon,
  IonButtons,
} from "@ionic/react";
import { logoYoutube, extensionPuzzle, person, logoDiscord, logOutOutline, logoTwitch, calendar, logoUsd, musicalNotes } from "ionicons/icons";
import { useEffect, useState } from "react";
import { useHistory } from "react-router-dom";
import { Capacitor } from '@capacitor/core';
import { getAboutData } from "../services/api";
import "./Services.css";

const Services: React.FC = () => {
  const [services, setServices] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const history = useHistory();

  // Charger le CSS approprié selon la plateforme
  useEffect(() => {
    const isNative = Capacitor.isNativePlatform();
    const platform = isNative ? 'Mobile' : 'Web';
    
    console.log(`✨ Services Platform: ${platform}`);
    
    if (isNative) {
      import('./Services.mobile.css').then(() => {
        console.log('✅ Services Mobile CSS loaded');
      });
    } else {
      import('./Services.css').then(() => {
        console.log('✅ Services Web CSS loaded');
      });
    }
  }, []);

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        setError("");
        const data = await getAboutData();
        console.log("Services data:", data);

        if (data && data.server && data.server.services) {
          setServices(data.server.services);
        } else {
          setError("No services data found");
        }
      } catch (error: any) {
        console.error("Impossible de charger les services", error);
        setError(error.message || "Failed to load services");
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const handleServiceClick = (serviceName: string) => {
    if (serviceName === "youtube") {
      history.push("/services/youtube");
    } else if (serviceName === "tiktok") {
      history.push("/services/tiktok"); // ✅ TikTok redirige vers la bonne page
    } else if (serviceName === "discord") {
      history.push("/services/discord");
    } else if (serviceName === "bitcoin") {
      history.push("/services/bitcoin");
    } else if (serviceName === "google-calendar") {
      history.push("/services/google-calendar");
    } else if (serviceName === "twitch") {
      history.push("/services/twitch");
    } else {
      alert(`Le service ${serviceName} n'a pas encore de page.`);
    }
  };

  const getIcon = (name: string) => {
    const iconMap: { [key: string]: string } = {
      "youtube": logoYoutube,
      "tiktok": musicalNotes,
      "discord": logoDiscord,
      "twitch": logoTwitch,
      "google-calendar": calendar,
      "bitcoin": logoUsd,
    };
    return iconMap[name.toLowerCase()] || extensionPuzzle;
  };

  const getIconClass = (name: string) => {
    return `service-icon ${name.toLowerCase()}`;
  };

  // ✅ Fonction de déconnexion
  const handleSignOut = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    localStorage.removeItem("google_calendar_token");
    history.push("/login");
  };

  return (
    <IonPage>
      <IonHeader>
        <IonToolbar>
          <IonTitle>Available Services</IonTitle>
          <IonButtons slot="end">
            <IonButton onClick={() => history.push('/dashboard')}>
              <IonIcon icon={person} />
            </IonButton>
            <IonButton onClick={handleSignOut} color="danger">
              <IonIcon icon={logOutOutline} />
            </IonButton>
          </IonButtons>
        </IonToolbar>
      </IonHeader>
      <IonContent fullscreen className="services-content">
        <div className="services-header">
          <h1>Automation Services</h1>
          <p>Connect and automate your favorite platforms</p>
        </div>

        {error && (
          <div className="error-message">
            {error}
          </div>
        )}

        {loading && (
          <div className="loading-message">
            Loading services from server...
          </div>
        )}

        {!loading && !error && services.length === 0 && (
          <div className="no-services-message">
            No services available.
          </div>
        )}

        <IonGrid className="services-grid">
          <IonRow>
            {services.map((service, index) => (
              <IonCol size="12" sizeMd="6" sizeLg="4" key={index}>
                <IonCard className="service-card">
                  <IonCardHeader>
                    <div className="service-icon-wrapper">
                      <div className={getIconClass(service.name)}>
                        <IonIcon icon={getIcon(service.name)} />
                      </div>
                      <IonCardTitle>{service.name}</IonCardTitle>
                    </div>
                  </IonCardHeader>
                  
                  <IonCardContent>
                    <p className="service-description">
                      {service.description || "Automate tasks and integrate with other services."}
                    </p>

                    {service.actions && service.actions.length > 0 && (
                      <div className="feature-section">
                        <strong>Actions</strong>
                        <ul>
                          {service.actions.slice(0, 2).map((act: any) => (
                            <li key={act.name}>{act.description}</li>
                          ))}
                          {service.actions.length > 2 && (
                            <li className="more-items">
                              +{service.actions.length - 2} more
                            </li>
                          )}
                        </ul>
                      </div>
                    )}

                    {service.reactions && service.reactions.length > 0 && (
                      <div className="feature-section">
                        <strong>Reactions</strong>
                        <ul>
                          {service.reactions.slice(0, 2).map((react: any) => (
                            <li key={react.name}>{react.description}</li>
                          ))}
                          {service.reactions.length > 2 && (
                            <li className="more-items">
                              +{service.reactions.length - 2} more
                            </li>
                          )}
                        </ul>
                      </div>
                    )}

                    <IonButton
                      expand="block"
                      className="connect-button"
                      onClick={() => handleServiceClick(service.name)}
                    >
                      Connect
                    </IonButton>
                  </IonCardContent>
                </IonCard>
              </IonCol>
            ))}
          </IonRow>
        </IonGrid>
      </IonContent>
    </IonPage>
  );
};

export default Services;
