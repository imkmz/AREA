# 📱 Système de CSS conditionnels Mobile / Web

Ce projet utilise un système de chargement dynamique de CSS selon la plateforme (mobile ou web).

## 🎯 Concept

Au lieu d'avoir deux projets séparés, on garde **un seul projet** mais avec **des CSS différents** :
- `ComponentName.mobile.css` - Chargé sur iOS/Android
- `ComponentName.web.css` - Chargé sur navigateur web

## 🔧 Comment ça marche ?

### 1. Structure des fichiers

```
src/pages/services/
├── DiscordArea.tsx
├── DiscordArea.mobile.css    ← Styles iOS/Android
├── DiscordArea.web.css        ← Styles Web
├── YouTubeArea.tsx
├── YouTubeArea.mobile.css
└── YouTubeArea.web.css
```

### 2. Utilisation du hook `usePlatformCSS`

Dans chaque composant :

```tsx
import { usePlatformCSS } from "../../hooks/usePlatformCSS";

const MyComponent: React.FC = () => {
  // Charge automatiquement MyComponent.mobile.css ou MyComponent.web.css
  usePlatformCSS('MyComponent');
  
  return (
    <IonPage>
      {/* ... */}
    </IonPage>
  );
};
```

### 3. Le hook se charge du reste !

```typescript
// hooks/usePlatformCSS.ts
export const usePlatformCSS = (componentName: string) => {
  useEffect(() => {
    const isNative = Capacitor.isNativePlatform();
    const cssFile = isNative ? 'mobile' : 'web';
    
    import(`./${componentName}.${cssFile}.css`);
  }, [componentName]);
};
```

## 📝 Créer une nouvelle page avec CSS conditionnels

### Étape 1 : Créer les fichiers

```bash
cd src/pages/services

# Créer le composant
touch MyNewArea.tsx

# Créer les CSS
touch MyNewArea.mobile.css
touch MyNewArea.web.css
```

### Étape 2 : Dans MyNewArea.tsx

```tsx
import { IonPage, IonContent } from "@ionic/react";
import { usePlatformCSS } from "../../hooks/usePlatformCSS";

const MyNewArea: React.FC = () => {
  // ✨ Cette ligne charge le bon CSS automatiquement
  usePlatformCSS('MyNewArea');
  
  return (
    <IonPage>
      <IonContent>
        <div className="my-new-area-card">
          {/* Votre contenu */}
        </div>
      </IonContent>
    </IonPage>
  );
};

export default MyNewArea;
```

### Étape 3 : MyNewArea.mobile.css

```css
/* Styles optimisés pour iPhone/Android */
.my-new-area-card {
  margin: 0 0 20px 0;
  padding: 20px;
  border-radius: 16px;
}

.my-new-area-card ion-button {
  height: 54px;  /* Plus grand pour mobile */
  font-size: 17px;
}

@media (max-width: 430px) {
  /* iPhone 17 Pro spécifique */
  .my-new-area-card {
    padding: 18px;
  }
}
```

### Étape 4 : MyNewArea.web.css

```css
/* Styles optimisés pour navigateur desktop */
.my-new-area-card {
  max-width: 800px;
  margin: 20px auto;
  padding: 32px;
  border-radius: 12px;
}

.my-new-area-card ion-button {
  height: 48px;  /* Plus petit pour web */
  font-size: 16px;
  max-width: 300px;
}
```

## 🚀 Avantages

✅ **Un seul projet** - Pas besoin de maintenir deux codebases  
✅ **CSS séparés** - Styles optimisés pour chaque plateforme  
✅ **Automatique** - Le hook détecte la plateforme et charge le bon CSS  
✅ **Performances** - Seul le CSS nécessaire est chargé  
✅ **Maintenabilité** - Facile d'ajouter de nouvelles pages  

## 📋 Fonctions utilitaires disponibles

Le hook `usePlatformCSS` expose aussi des fonctions pratiques :

```tsx
import {
  isNativePlatform,
  isWebPlatform,
  getPlatform,
  isIOS,
  isAndroid
} from "../../hooks/usePlatformCSS";

const MyComponent = () => {
  if (isIOS()) {
    // Code spécifique iOS
  }
  
  if (isWebPlatform()) {
    // Code spécifique web
  }
  
  const platform = getPlatform(); // 'ios', 'android', 'web'
};
```

## 🎨 Conventions de nommage

| Type | Convention | Exemple |
|------|------------|---------|
| Composant | PascalCase | `DiscordArea.tsx` |
| CSS Mobile | ComponentName.mobile.css | `DiscordArea.mobile.css` |
| CSS Web | ComponentName.web.css | `DiscordArea.web.css` |
| Classes CSS | kebab-case | `.discord-area-card` |

## 🔄 Workflow de développement

### Pour tester sur mobile :
```bash
npm run build
npx cap sync ios
npx cap open ios
```

### Pour tester sur web :
```bash
npm run dev
# Ouvrir http://localhost:5173
```

## 📊 Pages actuelles avec CSS conditionnels

- ✅ `DiscordArea` - CSS mobile et web séparés
- ✅ `YouTubeArea` - CSS mobile et web séparés
- ⚠️ `TwitchArea` - À migrer
- ⚠️ `GoogleCalendarArea` - À migrer

## 🛠️ Pour migrer une page existante

1. Renommer le CSS actuel en `.mobile.css`
2. Créer un nouveau `.web.css`
3. Ajouter `usePlatformCSS('ComponentName')` dans le composant
4. Supprimer l'ancien import CSS statique

Exemple :
```tsx
// ❌ Avant
import "./MyComponent.css";

// ✅ Après
import { usePlatformCSS } from "../../hooks/usePlatformCSS";

const MyComponent = () => {
  usePlatformCSS('MyComponent');
  // ...
};
```

---

**Enjoy coding! 🎉**
