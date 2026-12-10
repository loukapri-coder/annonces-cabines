# Annonces Cabine

Lecteur d'annonces cabine pour simulateur de vol : banque de sons classée par compagnie et par phase de vol, carillon, effet interphone, file d'attente et raccourcis globaux.

## Télécharger
Dossier [`telechargement`](telechargement/AnnoncesCabine-portable.exe) → `AnnoncesCabine-portable.exe` → bouton « Download raw file » (Windows 64 bits, sans installation).

## Organisation de la banque
```
Documents/Annonces cabine/
├── AF Air France/
│   ├── 01_boarding/ … 10_disembark/
│   └── 90_irregular/
└── GEN Générique/
```
Noms de fichiers : `captain_mot-du-commandant_fr_01.mp3` (qui parle, titre, langue, variante).

## Raccourcis globaux
Alt+Shift+Entrée annonce au hasard · Alt+Shift+→/← phase · Alt+Shift+N phase suivante + annonce · Alt+Shift+1…0 phase directe · Alt+Shift+S stop · Alt+Shift+Q jouer la file

## Compiler
```
npm install
npm run dist
```
