# reservation_stock_frontend

Interface React de réservation de stock. L'API NestJS tourne sur `http://localhost:3000`.

Backend : https://github.com/clems023/reservation_stock_backend

```bash
npm install
npm run dev
```

L'app est disponible sur [http://localhost:5173](http://localhost:5173).

Chaque clic sur Réserver envoie un en-tête `Idempotency-Key` (UUID). Un double clic sur le même produit réutilise la tentative en cours au lieu d'ouvrir une deuxième réservation.

Les succès et erreurs s'affichent en snackbar en haut à droite, fermable.

```bash
npm test
```
