# romain-laurent.fr

Portfolio d'une page, en HTML/CSS/JS sans framework, servi en statique par Vercel.

```bash
node build.mjs                      # génère dist/
python3 -m http.server -d dist 8000 # aperçu local sur http://localhost:8000
```

Aucune dépendance : seul Node est nécessaire. Vercel lance la même commande à chaque push (voir `vercel.json`).

## Où modifier quoi

| Fichier | Contenu |
| --- | --- |
| `src/content.mjs` | Tous les textes FR/EN, le titre et la description pour Google, les textes de partage, les profils publics (`PROFILES`) |
| `src/page.html` | Le gabarit HTML commun aux deux langues |
| `src/style.css` | Les styles |
| `src/script.js` | Curseur façon Figma, sélection et déplacement des mots, horloge, « ciao » |
| `public/` | Copié tel quel : polices, icônes, images de partage (`og/`), `robots.txt`, manifeste |
| `build.mjs` | Construit `dist/` (voir ci-dessous) |

## Ce que fait le build

- Une page par langue : `/` (FR) et `/en` (EN), avec le CSS et le JS intégrés dans le HTML pour éviter toute requête bloquante.
- SEO : `<title>`, description, URL canonique, liens `hreflang` FR/EN, données structurées JSON-LD (`Person`, `ProfilePage`, `WebSite`).
- Partage : balises Open Graph et Twitter, image 1200×630 par langue.
- Sécurité : Content-Security-Policy avec les empreintes (`sha256`) du style et du script intégrés, recalculées à chaque build.
- `sitemap.xml` daté du jour du build, et une page `404.html`.

Les anciennes URLs (`/experience`, `/formations`, `/en/...`, `/fr`) redirigent en 308 vers les nouvelles pages (`vercel.json`).

## Si tu changes…

- **les polices** : change aussi leur nom de fichier, elles sont mises en cache un an (`immutable`).
- **le texte de la page** : pense à mettre à jour les images de partage dans `public/og/` si le titre ou le rôle changent.
