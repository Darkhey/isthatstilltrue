# Fakten vielfältiger und stärker an Land und Jahr gebunden

## Problem (im Code bestätigt)
Der Auftrag für moderne Jahrgänge (ab 1900) ist fast für alle Länder und Jahre gleich: dieselben Beispiele (Glas, Pluto, Fledermäuse), dieselbe feste Liste "gute Themen" (Pluto, Brontosaurus, Ernährungspyramide …). Land und Jahr tauchen nur im Satz "Schüler in X um Y" auf. Ergebnis: USA 1995 und Deutschland 1975 bekommen ähnliche, weltweite Mythen.

## Was sich ändert
1. **Länder- und Jahresanker pro Fakt**
   - Mindestens 5 der 8 Fakten müssen typisch für genau dieses Land sein (Lehrplan, nationale Geschichte, Landeskarten, Sprache/Rechtschreibung, Gesundheitsempfehlungen des Landes).
   - Jeder Fakt bekommt ein neues Feld `whyThisPlaceAndTime`: ein kurzer Satz, warum das in diesem Land in diesen Schuljahren gelehrt wurde. Wird auf der Karte klein angezeigt.
   - Höchstens 2 weltweite Klassiker pro Runde.
2. **Zeitfenster statt Jahr**
   - Der Auftrag nennt die echten Schuljahre (ca. Abschluss −12 bis Abschluss) und das Jahrzehnt mit seinen prägenden Ereignissen (z. B. Kalter Krieg, Wende, frühes Internet).
   - Fakten müssen in diesem Zeitfenster gelehrt worden sein; eine Korrektur, die vor dem Fenster passierte, wird verworfen (bestehende Jahresprüfung wird um "nicht schon vorher widerlegt" erweitert).
3. **Feste Beispiellisten entfernen**
   - Die festen Themenlisten werden durch Hinweise ersetzt, die aus Land + Jahrzehnt erzeugt werden (z. B. "DDR-Lehrplan", "Rechtschreibreform 1996", "US Food Pyramid 1992").
   - Beispielsätze im Prompt dienen nur noch dem Ton, nicht als Themenvorlage.
4. **Wiederholungsschutz über Runden**
   - Bereits gespeicherte Fakten anderer Länder/Jahre werden als "nicht wiederholen"-Liste (kurze Stichworte) mitgegeben, damit nicht jedes Land Pluto bekommt.
   - Zusätzlich lokale Prüfung: Ein Fakt, der in mehr als 3 anderen gespeicherten Runden fast gleich vorkommt, zählt als schwach und wird ersetzt.
5. **Qualitätsbewertung**
   - Bewertung bekommt einen Punkt "Ortsbezug": Land oder landestypischer Begriff im Fakt/Erklärung. Das beeinflusst, welche Runden gespeichert werden.
6. **Gespeicherte Runden erneuern**
   - Alle gespeicherten Runden werden geleert, damit die neuen Regeln sofort greifen; danach die 8 beliebten US-Jahrgänge neu vorbereiten (kostet je eine Opus-Anfrage).

## Prüfung
Live-Vergleich USA 1985, USA 2015, Deutschland 1985, Japan 2000: Überschneidung der Themen zwischen den Runden zählen (Ziel: höchstens 1 gleicher Fakt), Ortsbezug bei ≥5 von 8, weiterhin 8 Fakten, 8 Themenbereiche, saubere Quellen.

## Technische Details
- Datei: `supabase/functions/enhanced-fact-generator/index.ts` (`generateEnhancedRAGPrompt`, `validateAndScore`, `assessFactQuality`), neues reines Modul `locality.ts` mit Tests (Ortsbezug, Zeitfenster, Wiederholungsprüfung).
- "Nicht wiederholen"-Liste: eine Abfrage auf `cached_facts` vor dem einen KI-Aufruf (keine zusätzlichen KI-Aufrufe, Einzelanfrage-Regel bleibt).
- Frontend: `FactsDebunker.tsx` zeigt `whyThisPlaceAndTime`, wenn vorhanden; ältere gespeicherte Runden ohne Feld funktionieren weiter.
- Ära-Zweig vor 1900 bleibt unverändert.
