# Adding a New Service (Frontend)

The frontend uses Ionic/React. Adding a service implies creating a configuration form so the user can input their parameters (e.g., YouTube Channel ID, Target Email).

## Step 1: Create the Component

Create a file `src/pages/services/TwitchArea.tsx`. It must contain a form interacting with the backend.

```tsx
// Simplified example
const TwitchArea: React.FC = () => {
  const [channel, setChannel] = useState("");
  
  const handleSave = async () => {
    // POST request to backend
    await fetch("http://localhost:8080/api/area/create", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
            actionService: "twitch",
            actionParam: channel,
            // ... other params like reactionType
        })
    });
  };

  return (
    <IonPage>
       <IonInput value={channel} onIonChange={e => setChannel(e.detail.value!)} />
       <IonButton onClick={handleSave}>Activate</IonButton>
    </IonPage>
  );
};

Step 2: Register Routing

Open src/App.tsx and register the new route so the router knows it exists.
  
  import TwitchArea from "./pages/services/TwitchArea";
  
  // ... inside IonRouterOutlet
  <Route exact path="/services/twitch">
    <TwitchArea />
  </Route>
  
Step 3: Connect Service Card

Open src/pages/Services.tsx. Update the handleServiceClick function to redirect the user to your new page when they click "Connect".

const handleServiceClick = (serviceName: string) => {
  if (serviceName === "youtube") {
    history.push("/services/youtube");
  } else if (serviceName === "twitch") {
    // Add this block
    history.push("/services/twitch");
  }
};
