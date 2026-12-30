# flgtrkr. — UI redesign

This refresh updates the Hangar and brings the radar page into the same visual system. It keeps the existing aircraft collection model, rarity logic, radar data flow, and collection API.

## Files

- `collection.html` — refreshed hangar structure. Existing JavaScript hook IDs are preserved.
- `collection.css` — complete responsive hangar visual system.
- `collection.js` — refreshed rendering and interaction details; still expects your existing `config.js`, `utils.js`, `specs.js`, and `store.js`.
- `cards.css` — shared aircraft-card, rarity, flip, claim-button and collection-celebration styling. Used by both pages.
- `index.html` — radar page with refreshed font setup and the additional map theme stylesheet. Existing script order and IDs are preserved.
- `map-refresh.css` — additive radar header and aircraft-detail-panel styling. It does not replace Leaflet or your map scripts.

## Apply it

Back up your current files first, then:

1. Replace `collection.html` and `collection.css` in the site root.
2. Replace `cards.css` in the site root.
3. Replace `index.html` in the site root and add `map-refresh.css` beside it.
4. Replace `js/collection.js` with the supplied `collection.js`.
5. Keep `config.js`, `utils.js`, `specs.js`, `store.js`, `cards.js`, `map.js`, `lessons.js`, `panel.js`, `app.js`, and your API/server files as they are.

The map refresh is deliberately additive: it loads after your existing `style.css`. Because that stylesheet was not included in the files you shared, check the radar page after replacing the files and adjust any site-specific rules if your current `style.css` uses unusually high-specificity selectors.

git init                                                                                                           
git add . 
git commit -m "v1.1" 
git branch -M main 
git remote add origin https://github.com/Raphleouf74/flgtrkr..git 
git push -u origin main
