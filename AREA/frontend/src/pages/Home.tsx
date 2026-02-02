import { IonContent, IonPage } from '@ionic/react';
import { useHistory } from 'react-router-dom';
import './Home.css';

const Home: React.FC = () => {
  const history = useHistory();

  const handleLogin = () => {
    console.log('Login clicked');
    // Navigate to a route
    history.push('/login');
  };

  return (
    <IonPage>
      <IonContent fullscreen className="home-content">
        <div className="home-container">
          <h1 className="home-title">Welcome to AREA</h1>
          <button className="login-button" onClick={handleLogin}>
            Login
          </button>
        </div>
      </IonContent>
    </IonPage>
  );
};

export default Home;
