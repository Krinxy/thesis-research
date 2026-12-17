# Screening-Kriterien (Entwurf, vom Autor zu bestätigen)

Grundlage für das KI-Screening im Blatt `KI` von `01_literature/paper_ratings.xlsx`. Dein eigenes Screening im Blatt `Ich` läuft unabhängig davon. Ändere diese Datei, wenn dir ein Kriterium nicht passt; das KI-Screening lässt sich danach neu laufen.

Scope laut Autor: RAG, MCP und Agenten; Ziel ist Threat Modeling, mit Red-Team- und Reverse-Engineering-Anteil.

## Einschluss (include, wenn I1 zutrifft und mindestens ein weiteres)
- **I1** Sicherheit oder Datenschutz von RAG, MCP/Tool-Anbindung oder LLM-Agenten (Angriff, Abwehr, Risiko, Bedrohungsmodell).
- **I2** Threat-Modeling-Bezug (STRIDE, PASTA, LINDDUN, Attack Trees, MAESTRO, OWASP-Mapping, Risikobewertung) auf LLM, RAG, MCP oder Agenten; auch Methodik mit klarer Übertragbarkeit.
- **I3** Enterprise- oder On-Prem-Relevanz oder übertragbar (Datenfluss, Trust Boundaries, Supply Chain, Compliance).
- **I4** Belegqualität: Evaluation, Spezifikation oder Primärquelle; reine Konzeptpapiere nur mit explizitem Modell.
- **I5** Reverse-Engineering-Bezug (Binär-/Paketanalyse, Dekompilierung, Black-Box-Rekonstruktion von RAG, Modell- oder Prompt-Extraktion) im Kontext von LLM-Systemen.

## Ausschluss (exclude)
- **E1** Kein Bezug zu RAG, MCP oder Agenten (reine Modell-Safety oder Jailbreak ohne RAG, Tool oder Agent).
- **E2** Threat Modeling ohne LLM-Bezug und ohne erkennbare Übertragbarkeit (z. B. reines IoT, Fahrzeug, Energie).
- **E3** Keine prüfbare Primärquelle, Marketing ohne Substanz, nicht auffindbar.
- **E4** Duplikat oder Vorversion einer bereits aufgenommenen Arbeit.

## unsicher
Die Relevanz hängt vom Volltext oder von einer Entscheidung des Autors ab. Die Begründung nennt, was fehlt.

## Regeln für das KI-Screening
1. Nur nach Titel und Abstract (Lesetiefe `Abstract`) oder nur nach Titel (`Titel`); bei den Papern mit Lesenotiz `Lesenotiz`. Die Lesetiefe steht in der Spalte `Lesetiefe`.
2. Bei Lesetiefe `Titel` höchstens `unsicher`, außer der Titel ist eindeutig fachfremd (dann `exclude` mit E1 oder E2).
3. Jede Begründung nennt die Kriterien-Codes (I1, E1, …) und höchstens zwei Sätze Inhalt aus dem Abstract. Nichts, was nicht im Abstract steht.
4. Sterne: 1 verwerfen, 2 Randnotiz, 3 nützlich, 4 wichtig, 5 Kernquelle.
5. Thema: RAG, MCP, Agent, Threat Modeling oder Sonstiges; bei Mischung die zweite Seite in `gemischt mit`.
6. Red Team: was genau angegriffen oder gebaut wird (z. B. Backdoor, Prompt Injection, Tool Poisoning, Datenabfluss, Supply Chain, Reverse Engineering); leer lassen, wenn der Abstract das nicht hergibt.
7. Evidenz: konzept, poc, empirisch oder vn; nur wenn aus dem Abstract erkennbar.
8. Die KI-Einschätzung ersetzt dein Screening nicht. Die Spalte `scr:` für Zotero kommt später aus dem Blatt `Ich`.

## Offen (Autor)
Zeitfenster (Vorschlag: ab 2023), Sprachen, Umgang mit grauer Literatur (`src:grey-t1` bis `t3`), Mindest-Lesetiefe für `include`.
