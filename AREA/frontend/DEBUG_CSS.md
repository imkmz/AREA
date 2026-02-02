# 🔍 Comment vérifier que le bon CSS est chargé

## Méthode 1 : Console du navigateur/Xcode

### Sur iOS (Xcode) :
1. Lancez l'app dans Xcode
2. Ouvrez Safari sur Mac → Develop → Simulateur iOS → Votre App
3. Dans la console, vous verrez :
```
✨ Platform detected: 📱 Mobile
✅ Mobile CSS loaded
```

### Sur Web :
1. Lancez `npm run dev`
2. Ouvrez Chrome DevTools (F12)
3. Dans la console, vous verrez :
```
✨ Platform detected: 🌐 Web
✅ Web CSS loaded
```

---

## Méthode 2 : Inspect Element

### Sur iOS (Safari Remote) :
1. Safari → Develop → Simulateur iOS → Inspect Element
2. Regardez l'onglet **Sources** ou **Network**
3. Cherchez les fichiers CSS chargés : `DiscordArea.mobile.css` ou `DiscordArea.web.css`

### Sur Web (Chrome DevTools) :
1. F12 → Onglet **Network**
2. Filtrer par "CSS"
3. Vous verrez soit `DiscordArea.mobile.css` soit `DiscordArea.web.css`

---

## Méthode 3 : Styles visuels

Ajoutez des styles très différents pour chaque plateforme :

### DiscordArea.mobile.css
```css
.discord-area-card {
  border: 5px solid red !important; /* Rouge pour mobile */
  background: pink !important;
}
```

### DiscordArea.web.css
```css
.discord-area-card {
  border: 5px solid blue !important; /* Bleu pour web */
  background: lightblue !important;
}
```

Puis regardez la couleur de la bordure :
- **Rouge/Rose** = Mobile CSS ✅
- **Bleu/Bleu clair** = Web CSS ✅

---

## Méthode 4 : Computed Styles

### Dans les DevTools :
1. Inspect un élément (ex: `.discord-area-card`)
2. Onglet **Computed** ou **Styles**
3. Cherchez d'où vient le style (il indiquera le nom du fichier CSS)

Example :
```
padding: 20px;
  DiscordArea.mobile.css:4    ← Confirmé mobile !
```

ou

```
padding: 32px;
  DiscordArea.web.css:4       ← Confirmé web !
```

---

## Méthode 5 : Ajouter un indicateur visuel

Ajoutez temporairement dans chaque CSS :

### DiscordArea.mobile.css
```css
.discord-area-card::before {
  content: "📱 MOBILE CSS";
  display: block;
  background: red;
  color: white;
  padding: 10px;
  font-weight: bold;
  text-align: center;
}
```

### DiscordArea.web.css
```css
.discord-area-card::before {
  content: "🌐 WEB CSS";
  display: block;
  background: blue;
  color: white;
  padding: 10px;
  font-weight: bold;
  text-align: center;
}
```

Vous verrez un bandeau en haut de la card indiquant le CSS actif !

---

## 🚀 Test rapide

```bash
# Terminal 1 : Lancer le dev web
cd frontend
npm run dev

# Terminal 2 : Lancer iOS
cd frontend
npm run build && npx cap sync ios && npx cap open ios
```

Puis ouvrez les DevTools et regardez les logs console ! 🎉
