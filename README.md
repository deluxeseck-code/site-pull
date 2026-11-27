# Boutique « portant à cintres »

Boutique de sweats à capuche **mobile-first**, minimaliste et haut de gamme.
Les pièces pendent sur des cintres en bois accrochés à un fil tendu.
On fait défiler le portant au doigt, un premier toucher fait pivoter le sweat face à soi, un second le détache vers sa fiche produit.

- Next.js 16 (App Router) · TypeScript · Tailwind CSS 4 · Framer Motion
- Aucune base de données : tout le catalogue est dans [`data/products.ts`](data/products.ts)
- Toutes les animations sont des ressorts ; `prefers-reduced-motion` est respecté

## Lancer le projet

```bash
npm install
npm run dev
```

Next affiche deux adresses :

```
- Local:    http://localhost:3000
- Network:  http://192.168.x.x:3000   ← à ouvrir sur le téléphone (même Wi-Fi)
```

Les adresses du réseau local (`192.168.*`, `10.*`, `172.*`, `*.local`) sont déjà autorisées dans `next.config.ts` (`allowedDevOrigins`).
Sans ce réglage, Next 16 bloque le rechargement à chaud depuis le téléphone.

Pour un rendu « appli » plein écran sur iPhone : Safari → Partager → **Sur l'écran d'accueil**.
La page gère l'encoche et la barre d'accueil (`viewport-fit=cover` + `env(safe-area-inset-*)`), comme dans la vidéo de référence.

## Personnaliser

| Quoi | Où |
| --- | --- |
| Nom de la marque, sous-titre | `data/brand.ts` (le nom actuel, « Ourlet », est un **placeholder**) |
| Produits, prix, coloris, tailles | `data/products.ts` |
| Couleurs, polices | `app/globals.css` (`@theme`) et `app/layout.tsx` |
| Ressorts / vitesses | `lib/motion.ts` |
| Proportions de la scène | `lib/geometry.ts` |

### Mettre tes propres photos

Dépose des PNG détourés (fond transparent) dans `public/products/<produit>/` :

| Fichier | Taille | Rôle |
| --- | --- | --- |
| `<coloris>-front.png` | 720×864 | vue de face (obligatoire) |
| `<coloris>-side.png` | 432×864 | vue de profil, capuche vers la droite. Sert sur le portant ; sans elle, la vue de face est tournée aux 3/4 |
| `<coloris>-back.png` | 720×864 | vue de dos. Sans elle, la rotation est désactivée |

Le crochet s'accroche au **centre horizontal, à 48 px du haut** de l'image.
Aligne le col de tes photos sur ce point.
Les ombres portées sont calculées automatiquement à partir de la transparence.

Les images actuelles sont des illustrations générées. Pour les régénérer après avoir modifié le catalogue :

```bash
npm run placeholders            # tous les produits (Playwright + sharp)
npm run placeholders -- heather # un seul produit
```

## Structure

```
app/            layout (polices, viewport), page, styles globaux
components/
  Shop.tsx          orchestration : états, mesures, transitions, envol vers le sac
  Rail.tsx          le portant : glisser + inertie + snap, focus, clavier
  Piece.tsx         une pièce (layoutId partagé portant ↔ fiche) : crochet + sweat + étiquette
  Hanger.tsx        crochet métallique qui s'enroule sur le fil
  Garment.tsx       faces 3D face / profil / dos, ombre portée, transition « teinture »
  PriceTag.tsx      étiquette en carton et sa ficelle
  Wire.tsx          le fil qui pend et vibre
  ProductSheet.tsx  fiche produit (glisser pour tourner, coloris, tailles, ajout au sac)
  ColorPicker.tsx · SizePicker.tsx · AddToBagButton.tsx · Header.tsx · RailFooter.tsx
data/           catalogue et marque
lib/            géométrie, ressorts, pendule physique, ombres, préchargement
scripts/        génération des PNG placeholders
```

## Détails d'animation

- **Balancement** : chaque cintre est un vrai pendule, θ'' = −(g/L)·sin θ − c·θ' + k·(a/L)·cos θ.
  Il traîne quand le portant démarre, part vers l'avant quand il s'arrête (≈ ±3°), puis s'amortit.
  L'étiquette a son propre pendule, plus court et plus vif. Le fil s'affaisse et vibre avec la vitesse.
- **Rotation** : chaque photo est un plan 3D (`rotateY` + perspective).
  Face et dos disparaissent par la tranche, les profils apparaissent en fondu autour de 90° et 270°.
- **Transition partagée** : la boîte de la pièce porte un `layoutId` (Framer Motion).
  Le balancement et le grossissement vivent sur des calques intérieurs pour que la transition reste nette.
- **Teinture** : le nouveau coloris est révélé par un masque (`public/masks/dye.png`) au bord ondulé et flou, qui remonte depuis l'ourlet.

## Accessibilité

- Portant : `Tab` pour entrer, `←`/`→` pour changer de pièce, `Entrée` pour tourner puis ouvrir, `Échap` pour revenir.
- La fiche est un `dialog` : le focus va sur « fermer », puis revient sur la pièce à la fermeture.
- Pastilles de couleur et tailles en `radiogroup` (flèches du clavier).
- Libellés `aria-label` sur toutes les icônes et pièces.

## Tests visuels

`?safe=47,34` dans l'URL simule l'encoche et la barre d'accueil d'un iPhone.
Pratique pour comparer des captures 390×844 avec la vidéo de référence.
