import { Redirect, Route } from "react-router-dom";
import { IonApp, IonRouterOutlet, setupIonicReact } from "@ionic/react";
import { IonReactRouter } from "@ionic/react-router";
import BitcoinArea from "./pages/services/BitcoinArea";
import Home from "./pages/Home";
import Login from "./pages/Login";
import Register from "./pages/Register";
import Services from "./pages/Services";
import YouTubeArea from "./pages/services/YouTubeArea";
import DiscordArea from "./pages/services/DiscordArea"; // AJOUTER CETTE LIGNE
import GoogleCalendarArea from "./pages/services/GoogleCalendarArea";
import TwitchArea from "./pages/services/TwitchArea";
import ServerStatus from "./components/ServerStatus";
import Dashboard from "./pages/Dashboard";
import MyAreas from "./pages/MyAreas"; // Importer le composant MyAreas
import TikTokArea from "./pages/services/TikTokArea"; // AJOUTER CETTE LIGNE
/* Core CSS required for Ionic components to work properly */
import "@ionic/react/css/core.css";

/* Basic CSS for apps built with Ionic */
import "@ionic/react/css/normalize.css";
import "@ionic/react/css/structure.css";
import "@ionic/react/css/typography.css";

/* Optional CSS utils that can be commented out */
import "@ionic/react/css/padding.css";
import "@ionic/react/css/float-elements.css";
import "@ionic/react/css/text-alignment.css";
import "@ionic/react/css/text-transformation.css";
import "@ionic/react/css/flex-utils.css";
import "@ionic/react/css/display.css";

/**
 * Ionic Dark Mode
 * -----------------------------------------------------
 * For more info, please see:
 * https://ionicframework.com/docs/theming/dark-mode
 */

/* import '@ionic/react/css/palettes/dark.always.css'; */
/* import '@ionic/react/css/palettes/dark.class.css'; */
/* import "@ionic/react/css/palettes/dark.system.css"; */

/* Theme variables */
import "./theme/variables.css";
import "./theme/dark-global.css";

setupIonicReact();

const App: React.FC = () => (
  <IonApp>
    <ServerStatus />
    <IonReactRouter>
      <IonRouterOutlet>
        <Route exact path="/home">
          <Home />
        </Route>

        <Route exact path="/services">
          <Services />
        </Route>

        <Route exact path="/services/youtube">
          <YouTubeArea />
        </Route>

        <Route exact path="/services/discord">
          <DiscordArea />
        </Route>

        <Route exact path="/services/bitcoin">
          <BitcoinArea />
        </Route>

        <Route exact path="/services/google-calendar">
          <GoogleCalendarArea />
        </Route>

        <Route exact path="/services/twitch">
          <TwitchArea />
        </Route>

        <Route exact path="/login">
          <Login />
        </Route>

        <Route exact path="/register">
          <Register />
        </Route>

        <Route exact path="/dashboard">
          <Dashboard />
        </Route>

        <Route exact path="/my-areas">
          <MyAreas />
        </Route>

        <Route exact path="/services/tiktok"> {/* AJOUTER CETTE LIGNE */}
          <TikTokArea />
        </Route>

        <Route exact path="/">
          <Redirect to="/home" />
        </Route>
      </IonRouterOutlet>
    </IonReactRouter>
  </IonApp>
);

export default App;