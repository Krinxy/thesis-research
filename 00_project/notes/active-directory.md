---
title: Active Directory im RAG-Angriff
date: 2026-12-17
tags: note, active-directory, enterprise
---

# Active Directory im RAG-Angriff

Sammelstelle fuer alles zu Active Directory (AD) im Kontext der Arbeit. Noch Rohnotizen, nichts belegt. Jede Behauptung spaeter mit Quelle oder eigenem Versuch im lokalen Lab belegen.

## Warum AD hier wichtig ist
- Enterprise-RAG laeuft selten isoliert: Zugriff, Rollen und Identitaeten kommen oft aus AD / Entra ID.
- Bezug zum 9-Ebenen-Modell: Ebene L1 (Organisation) und L4 (Anwendung und API, AuthZ).
- Verbindung zu bestehenden Findings: FIND-004 und FIND-005 (Rollen-Forgery, Rechte-Umgehung) im lokalen Lab.

## Offene Fragen (zu klaeren)
- [ ] Wie bindet das Lab Identitaeten an? (Noch kein AD im lokalen Compose, pruefen.)
- [ ] Welche AD-Angriffe sind fuer ein RAG-System ueberhaupt relevant? (Kerberoasting, ACL-Missbrauch, Gruppen-Rechte auf Retrieval.)
- [ ] Mapping AD-Angriff -> STRIDE und -> Ebene L1/L4.

## Notizen
(hier eintragen)
