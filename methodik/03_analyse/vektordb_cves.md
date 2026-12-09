# Inventar veroeffentlichter CVEs und Advisories: Vektordatenbanken und ANN-Bibliotheken

Stand: Zugriff am 2026-12-09 (alle Zugriffsdaten in der Spalte "Zugriff" bzw. hier pauschal 2026-12-09). Nur Web-Recherche, read-only. Keine Eintraege aus dem Gedaechtnis: jede Zeile stuetzt sich auf eine tatsaechlich geoeffnete URL (Schluessel S1 ff. im Quellenverzeichnis am Ende). Nicht belegbare Felder sind leer oder mit "nicht verifiziert" markiert.

## 0. Methodik und Grenzen

- Quellen: NVD-API (CVE 2.0, Stichwortsuche und cveId-Abfrage), GitHub Security Advisories der Hersteller-Repos (REST-API), GitHub Advisory Database, Herstellerseiten (Redis, Aikido), Upstream-Issues (pgvector, hnswlib, Qdrant), GitLab Advisory DB.
- Die geoeffneten Seiten wurden ueber ein Abruf-Werkzeug mit Zusammenfassungsmodell gelesen. Kritische Felder der Speichersicherheits-Zeilen (CWE, CVSS-Vektor, Versionsbereiche) wurden gegen eine zweite Quelle gegengeprueft (NVD cveId-Abfrage plus Upstream-Issue bzw. Hersteller-Advisory). Fuer die uebrigen Zeilen gilt nur die jeweils genannte Quelle (Restrisiko Abschreibfehler; vor Zitat in der Arbeit Stichprobe im Original pruefen).
- Stichwortsuche in der NVD findet nur CVEs, deren Text den Produktnamen enthaelt. CVEs ohne Produktnamen im Text (z. B. nur ueber CPE) koennen fehlen. Die Liste ist daher eine Untergrenze, keine Vollerhebung.
- CVSS: In der NVD stammen die meisten Werte von CNAs (Quelle "Secondary"), nicht von der NVD selbst ("Primary"). Die Quelle steht jeweils dabei. Kennungen wie 6f8de1f0-..., f86ef6dc-..., 134c704f-... sind CNA-/ADP-IDs aus dem NVD-Feed. Klartextnamen wurden nicht verifiziert; 134c704f-... erscheint im Feed als "CISA Coordinator" (nur SSVC, kein CVSS).
- Die CVE-Nummern mit sechs Stellen (z. B. CVE-2026-124959) stehen so im NVD-Feed.
- Sprache der Komponente: "(*)" bedeutet: aus der Hauptimplementierungssprache des Produkts abgeleitet, nicht auf Komponentenebene belegt. Ohne Stern ist die Sprache durch Dateipfad, Paket-Oekosystem oder Quelltext-Verweis in der Quelle belegt.
- Speichersicherheit (MS) = CWE aus der Familie 119/120/121/122/125/415/416/190/191/787/843 UND Mechanismus laut Upstream-Beschreibung tatsaechlich Speicherverletzung.

## 1. Kernprodukte: Speichersicherheits-Eintraege (Hypothesen-relevant)

| ID | Produkt, Version | CWE (Quelle) | Sprache | CVSS (Quelle) | Mechanismus (eine Zeile) | Fix | Primaer-URL | Zugriff |
|---|---|---|---|---|---|---|---|---|
| CVE-2026-3172 | pgvector 0.6.0 bis 0.8.1 | CWE-191, CWE-787 (CNA f86ef6dc, Secondary) | C (*) | 8.1 v3.1 `AV:N/AC:L/PR:L/UI:N/S:U/C:H/I:N/A:H` (CNA f86ef6dc) | Ganzzahl-Unterlauf/Wraparound beim parallelen HNSW-Indexbau fuehrt zu Pufferueberlauf: Datenleck aus anderen Relationen oder Absturz, durch DB-Nutzer ausloesbar | 0.8.2 | https://github.com/pgvector/pgvector/issues/959 ; NVD S18 | 2026-12-09 |
| CVE-2026-18022 | pgvector < 0.8.6, nur 32-Bit-Systeme | CWE-190, CWE-787 (CNA f86ef6dc) | C (*) | 8.8 v3.1 `AV:N/AC:L/PR:L/UI:N/S:U/C:H/I:H/A:H` (CNA f86ef6dc) | Integer-Wraparound im IVFFlat-Indexbau erlaubt Out-of-bounds-Schreiben, ggf. Codeausfuehrung | 0.8.6 | https://github.com/pgvector/pgvector/issues/1006 ; NVD S19 | 2026-12-09 |
| CVE-2026-103484 | pgvector < 0.8.7 (Issue: 0.8.6 und darunter) | CWE-787, CWE-1284 (CNA f86ef6dc) | C (*) | 8.8 v3.1 `AV:N/AC:L/PR:L/UI:N/S:U/C:H/I:H/A:H` (CNA f86ef6dc) | IVFFlat-Indexbau erlaubt Out-of-bounds-Schreiben durch DB-Nutzer (Ursache im Issue nicht naeher beschrieben); Status NVD: Awaiting Analysis | 0.8.7 | https://github.com/pgvector/pgvector/issues/1036 ; NVD S20 | 2026-12-09 |
| CVE-2026-116489 | pgvectorscale < 0.9.1 | CWE-843 (CNA VulnCheck, Secondary) | Rust (Dateipfade .rs in den Referenzen, pgvectorscale/src/...) | 7.5 v3.1 `AV:N/AC:H/PR:L/UI:N/S:U/C:H/I:H/A:H`; 7.7 v4.0 (beide CNA VulnCheck) | Typverwechslung: Nutzer mit CREATE auf dem Schema ueberdeckt pgvectors Vektor-Typ/Operatoren, DiskANN-Index liest/schreibt out-of-bounds (Speicherleck, Absturz, Rechteausweitung) | 0.9.1 | NVD S21 ; https://github.com/timescale/pgvectorscale/releases/tag/0.9.1 (nur als Referenz in S21 genannt, nicht separat geoeffnet) | 2026-12-09 |
| CVE-2026-124959 | hnswlib 0.5.0 bis 0.9.0; Spotify Voyager 2.0.7 bis 2.1.1 | CWE-787 (ADP/CNA 134c704f im Feed, Secondary; NVD-Quelle cret@cert.org) | C++ (*) | 7.1 v3.1 `AV:L/AC:L/PR:N/UI:R/S:U/C:N/I:H/A:H` (134c704f, Secondary); NVD-Status: Deferred | `loadIndex` prueft Elementanzahl nicht gegen die Kapazitaet des Heap-Puffers: praeparierte Indexdatei schreibt ueber das Pufferende | kein Fix verifiziert; Autor-Writeup: hnswlib-PR #677 am 2026-11-05 noch offen, fuer Voyager kein oeffentlicher Fix | https://m00dy.sh/notes/when-an-hnsw-index-lies-about-its-capacity ; NVD S22 | 2026-12-09 |
| CVE-2023-37365 | hnswlib 0.7.0 (GitLab: alle Versionen vor 0.8.0) | CWE-415 (NVD, Primary) | C++ (*) | 6.5 v3.1 `AV:N/AC:L/PR:N/UI:R/S:U/C:N/I:N/A:H` (NVD, Primary) | Double Free in `init_index`, wenn Parameter M eine sehr grosse Ganzzahl ist (Abbruch "double free or corruption" im Destruktor) | 0.8.0 laut GitLab Advisory DB; Upstream-Issue nennt keine Release-Version (Fix-PR #484 laut Kommentar) | https://github.com/nmslib/hnswlib/issues/467 ; https://advisories.gitlab.com/pypi/hnswlib/CVE-2023-37365/ | 2026-12-09 |
| CVE-2024-51737 | RediSearch >= 2.0.0 < 2.6.24; >= 2.8.0 < 2.8.21; >= 2.10.0 < 2.10.10 | CWE-122, CWE-190 (GitHub CNA, Secondary) | C/C++ (*) | 7.0 v3.1 `AV:L/AC:H/PR:L/UI:N/S:U/C:H/I:H/A:H` (GitHub CNA) | Integer-Overflow durch praeparierten LIMIT- (FT.SEARCH/FT.AGGREGATE) oder KNN-Parameter (FT.SEARCH) fuehrt zu Heap-Overflow, ggf. RCE; authentifizierter Nutzer | 2.6.24, 2.8.21, 2.10.10 | https://redis.io/blog/security-advisory-cve-2024-46981-cve-2024-51737-cve-2024-51480-cve-2024-55656/ ; https://github.com/RediSearch/RediSearch/security/advisories/GHSA-p2pg-67m3-4c76 (Daten ueber S23) | 2026-12-09 |

Zwischensumme: 7 Eintraege, davon 6 in C/C++ (pgvector 3, hnswlib 2, RediSearch 1) und 1 in Rust (pgvectorscale).

## 2. Kernprodukte: nominell oder grenzwertig Speichersicherheit (nicht mitgezaehlt)

| ID | Produkt, Version | CWE | Sprache | CVSS (Quelle) | Befund | Fix | Primaer-URL | Zugriff |
|---|---|---|---|---|---|---|---|---|
| CVE-2023-38975 | Qdrant 1.3.2 | CWE-120 (NVD, Primary) | Rust (Dateipfad chunked_vectors.rs) | 7.5 v3.1 `AV:N/AC:L/PR:N/UI:N/S:U/C:N/I:N/A:H` (NVD, Primary) | CWE-Einstufung "Buffer Overflow" ist irrefuehrend: laut Upstream-Issue Divide-by-zero-Panic (Dimension 2^63, Groessenberechnung wird 0) bzw. Out-of-memory-Abbruch (2^59). Keine Speicherverletzung belegt, reiner DoS. | Fix-PR #2544 laut Issue; Release-Version nicht verifiziert | https://github.com/qdrant/qdrant/issues/2268 ; NVD S3 | 2026-12-09 |
| CVE-2023-38976 | Weaviate 1.20.0 und frueher | NVD: CWE-617 (Primary); GitHub-Advisory-Seite: CWE-704 | Go | NVD 7.5 v3.1 `AV:N/AC:L/PR:N/UI:N/S:U/C:N/I:N/A:H` (NVD, Primary). GitHub-API lieferte abweichend 2.7 (Low); uneinheitlich, nicht aufgeloest | Falsche Typumwandlung in `handleUnbatchedGraphQLRequest` fuehrt zu Panic, DoS. Kein Speicherfehler (Go). | 1.20.6, 1.19.13, 1.18.6 | https://github.com/weaviate/weaviate/security/advisories/GHSA-8697-479h-5mfp ; NVD S4 | 2026-12-09 |
| AIKIDO-2026-664390 (keine CVE-ID) | faiss-cpu 1.0.0 bis 1.14.2 (PyPI) | nicht verifiziert (Seite nennt keine CWE) | C++ (Datei index_read.cpp) | Aikido-eigener Score "41, Medium"; kein CVSS | Deserialisierung manipulierter Index-Dateien: Absturz, Null-Dereferenz innerer Indizes, hoher CPU-Verbrauch beim Laden. Ob Speicher korrumpiert wird: nicht verifiziert. Kein CVE, Drittanbieter-Advisory (Aikido Intel). | 1.14.3 (Changelog 2026-06-12) | https://intel.aikido.dev/cve/AIKIDO-2026-664390 | 2026-12-09 |

Zusatz Redis (nicht vektor-spezifisch, nur Kontext): Die Redis-Software-Release-Notes 8.0.18-36 (S25) fuehren fuer Redis 8.0 bis 8.6 den Eintrag "VSET: Large VADD REDUCE values can lead to out-of-memory crashes or buffer overflow" (Vector Sets), ohne CVE-ID. Dieselbe Seite listet viele Speichersicherheits-CVEs des Redis-Kerns (z. B. CVE-2025-32023 HyperLogLog-OOB-Write, CVE-2026-23479 Use-after-free, CVE-2025-62507 Stack-Overflow in XACKDEL). Diese betreffen Redis als Datenbank, nicht den Vektor-Code, und sind nicht in die Zaehlung aufgenommen.

## 3. Kernprodukte: uebrige Eintraege (keine Speichersicherheit)

Klassen-Kuerzel: AUTH = Authentifizierung/Autorisierung, PATH = Path Traversal/Dateizugriff, CODE = Code-Injection/Deserialisierung, DOS = Ressourcenerschoepfung, CRYPTO = schwacher Hash.

| ID | Produkt, Version | Klasse, CWE (Quelle) | Sprache | CVSS (Quelle) | Mechanismus | Fix | Primaer-URL | Zugriff |
|---|---|---|---|---|---|---|---|---|
| CVE-2026-45829 | Chroma (PyPI chromadb) >= 1.0.0 <= 1.5.9 | CODE; CWE-94 (CNA 6f8de1f0), CWE-502 (Red Hat) | Python | 10.0 v3.1 (Red Hat, via NVD; GHSA ebenfalls 10.0); 9.3 v4.0 (GHSA) | Unauthentifizierte Code-Injection ueber boesartiges Modell-Repo mit `trust_remote_code=true` am Collections-Endpoint | keiner genannt (GHSA: "Patched: none listed") | https://github.com/advisories/GHSA-f4j7-r4q5-qw2c | 2026-12-09 |
| CVE-2026-45833 | chromadb >= 0.4.17 <= 1.5.9 | CODE; CWE-94 | Python (CPE-Zielsoftware python) | 8.8 v3.1 (NVD); 9.4 v4.0 (GHSA); 7.5 (Red Hat) | Authentifizierter Nutzer mit UPDATE_COLLECTION fuehrt via `trust_remote_code` Code aus | keiner genannt | https://github.com/advisories/GHSA-36p7-vc44-83pf | 2026-12-09 |
| CVE-2026-45830 | chromadb >= 0.4.17 <= 1.5.9 | AUTH; CWE-639 (CNA), CWE-266 (Red Hat/GHSA) | Python | 8.8 v3.1 (NVD); 8.1 (Red Hat) | Fehlende Mandanten-Pruefung: jeder authentifizierte Nutzer liest/schreibt/loescht Collections fremder Tenants | keiner genannt | https://github.com/advisories/GHSA-2wm9-hf6c-p5cr | 2026-12-09 |
| CVE-2026-45831 | chromadb >= 0.5.0 <= 1.5.9 | AUTH; CWE-863 | Python | 8.8 v3.1 (NVD); 8.8 v4.0 (GHSA) | SimpleRBACAuthorizationProvider prueft Recht, aber nicht Tenant/DB/Collection | keiner genannt | https://github.com/advisories/GHSA-xph7-9rjv-w5fr | 2026-12-09 |
| CVE-2026-45832 | chromadb >= 0.5.0 <= 1.5.9 | AUTH; CWE-639 (CNA), CWE-551 (Red Hat) | Python | 8.8 v3.1 (NVD); 8.1 (Red Hat) | V1-Collection-Endpoints uebergeben None fuer Tenant/DB an die Autorisierung (Bypass) | keiner genannt | S1 (NVD-Stichwortsuche chromadb; GHSA-Eintrag nicht geoeffnet) | 2026-12-09 |
| CVE-2026-8828 | Chroma (Rust) >= 1.0.0 | AUTH; CWE-639 (CNA 6f8de1f0) | Rust | 8.8 v4.0 (CNA 6f8de1f0) | Wie CVE-2026-45830, in der Rust-Implementierung | nicht verifiziert | S1 | 2026-12-09 |
| CVE-2026-85664 | chromadb (PyPI) 0 bis 1.5.9 | DOS; CWE-770 (CNA VulnCheck) | nicht verifiziert (Python- oder Rust-Teil unklar) | 7.5 v3.1; 8.7 v4.0 (beide CNA VulnCheck) | Keine Obergrenzen fuer HNSW-Parameter (max_neighbors, ef_construction, ef_search) beim Collection-Create: unauthentifizierte Speichererschoepfung | nicht verifiziert | S13 | 2026-12-09 |
| CVE-2025-64513 | Milvus Proxy < 2.4.24; >= 2.5.0 < 2.5.21; >= 2.6.0 < 2.6.5 | AUTH; CWE-287 (GitHub CNA) | Go (Proxy-Komponente, Sprache nicht explizit verifiziert) | 9.3 v4.0 (GitHub CNA, Secondary) | Auth-Bypass im Proxy ueber `sourceID`-Header: unauthentifizierter Admin-Zugriff | 2.4.24, 2.5.21, 2.6.5 | https://github.com/milvus-io/milvus/security/advisories/GHSA-mhjq-8c7m-3f7p | 2026-12-09 |
| CVE-2026-26190 | Milvus < 2.5.27; >= 2.6.0 < 2.6.10 | AUTH; CWE-306 | Go (GHSA-Oekosystem go) | 9.8 v3.1 (GitHub CNA, GHSA) | Unauthentifizierte REST-API auf Port 9091, `/expr`-Endpoint mit vorhersagbarem Token | 2.5.27, 2.6.10 | https://github.com/milvus-io/milvus/security/advisories/GHSA-7ppg-37fh-vcr6 | 2026-12-09 |
| CVE-2025-15453 | Milvus 2.6.0 bis 2.6.7 | CODE (Deserialisierung); CWE-20, CWE-502 (CNA VulDB) | Go (Datei pkg/util/expr/expr.go laut Suchtreffer) | 6.3 v3.1; 2.1 v4.0 (CNA VulDB, Secondary) | Schwachstelle in `expr.Exec` am HTTP-Endpoint, oeffentlicher Exploit | nicht verifiziert | S2 | 2026-12-09 |
| CVE-2026-69111 | Milvus <= 2.6.22 und 3.0.0 | AUTH/DOS; CWE-306 (CNA VulnCheck) | nicht verifiziert (vermutlich Go) | 7.5 v3.1; 8.7 v4.0 (CNA VulnCheck) | `/management/stop` auf Port 9091 ohne Authentifizierung stoppt Proxy/Datanode/Querynode | nicht verifiziert | S2 | 2026-12-09 |
| CVE-2026-10814 | Milvus <= 2.6.13 | CRYPTO; CWE-327, CWE-328 (CNA VulDB) | Go (Datei kv_catalog.go) | 7.0 v3.1 (NVD, Primary); 4.5 v3.1 (VulDB) | Schwacher Hash im Grantee-ID-Hash-Handler, lokal, hohe Komplexitaet | nicht verifiziert | S2 | 2026-12-09 |
| GHSA-v48h-wg8v-4qxq (kein CVE) | Milvus >= 2.6.16 < 2.6.25; >= 3.0.0 < 3.0.3 | AUTH; CWE-306 | Go (GHSA go) | 9.8 v3.1 (GHSA) | Unauthentifizierte Management-Endpunkte erlauben Konfigurationsaenderung (Auth abschaltbar) | 2.6.25, 3.0.3 | https://github.com/milvus-io/milvus/security/advisories/GHSA-v48h-wg8v-4qxq | 2026-12-09 |
| GHSA-wmff-wfqp-j3gr (kein CVE) | Milvus >= 2.6.16 < 2.6.25; >= 3.0.0 < 3.0.3 | AUTH; CWE-200, CWE-306 | Go | 7.5 v3.1 (GHSA) | Offenlegung sensibler Konfiguration ueber alternative Key-Schreibweisen am Management-Port | 2.6.25, 3.0.3 | https://github.com/milvus-io/milvus/security/advisories/GHSA-wmff-wfqp-j3gr | 2026-12-09 |
| GHSA-gg6q-4562-83ww (kein CVE) | Milvus >= 2.6.10 < 2.6.25; >= 3.0.0 < 3.0.3 | AUTH; CWE-862 | Go | kein CVSS gelistet | Fehlende Autorisierung an der Legacy-REST-API des Metrics-Ports | 2.6.25, 3.0.3 | https://github.com/milvus-io/milvus/security/advisories/GHSA-gg6q-4562-83ww | 2026-12-09 |
| GHSA-hr46-v5qw-wr2q (kein CVE) | Milvus >= 2.6.2 < 2.6.23; >= 3.0.0 < 3.0.1 | AUTH; CWE-285, CWE-306 | Go | kein CVSS gelistet | Fehlende Authentifizierung/Autorisierung an Streaming-gRPC-Endpunkten | 2.6.23, 3.0.1 | https://github.com/milvus-io/milvus/security/advisories/GHSA-hr46-v5qw-wr2q | 2026-12-09 |
| GHSA-jh4h-22hq-x74p (kein CVE) | Milvus < 2.6.25; >= 3.0.0 < 3.0.3 | AUTH/PATH; CWE-22, CWE-863 | Go | 6.5 v3.1 (GHSA) | Import umgeht Collection-RBAC und liest interne Storage-Daten | 2.6.25, 3.0.3 | https://github.com/milvus-io/milvus/security/advisories/GHSA-jh4h-22hq-x74p | 2026-12-09 |
| GHSA-39xr-fgh7-mh3c (kein CVE) | Milvus >= 3.0.0 < 3.0.4 | AUTH; CWE-862 | Go | kein CVSS gelistet | Fehlende Autorisierung bei Client-Telemetrie-Admin-APIs | 3.0.4 | https://github.com/milvus-io/milvus/security/advisories/GHSA-39xr-fgh7-mh3c | 2026-12-09 |
| GHSA-6hp9-pxpj-9f64 (kein CVE) | Milvus >= 2.6.0 < 3.0.4 | AUTH; CWE-863 | Go | 4.3 v3.1 (GHSA) | Import-Job-Status legt datenbankuebergreifende Metadaten offen | 3.0.4 (fuer 2.6.x kein Patch gelistet) | https://github.com/milvus-io/milvus/security/advisories/GHSA-6hp9-pxpj-9f64 | 2026-12-09 |
| GHSA-9xrh-vcf6-jc93 (kein CVE) | Milvus >= 2.6.0 < 3.0.3 | AUTH; CWE-200, CWE-862, CWE-863 | Go | 4.3 v3.1 (GHSA) | DescribeCollection-Cache und ID-Lookup umgehen Sichtbarkeitspruefung | 3.0.3 (fuer 2.6.x kein Patch gelistet) | https://github.com/milvus-io/milvus/security/advisories/GHSA-9xrh-vcf6-jc93 | 2026-12-09 |
| GHSA-cp38-9g49-9wvw (kein CVE) | Milvus >= 2.6.0 < 3.0.3 | AUTH; CWE-862 | Go | 4.3 v3.1 (GHSA) | Fehlende Collection-Autorisierung bei Statistik- und Topologie-RPCs | 3.0.3 (fuer 2.6.x kein Patch gelistet) | https://github.com/milvus-io/milvus/security/advisories/GHSA-cp38-9g49-9wvw | 2026-12-09 |
| CVE-2024-3078 | Qdrant 1.6.0 bis 1.6.1, 1.7.0 bis 1.7.4, 1.8.0 bis 1.8.2 | PATH; CWE-22 (CNA VulDB) | Rust (Datei snapshots.rs) | 9.8 v3.1 (NVD, Primary); 5.5 v3.1 (CNA VulDB) | Path Traversal in der Full-Snapshot-REST-API | 1.8.3 | S3 | 2026-12-09 |
| CVE-2024-2221 | Qdrant < 1.8.0 | PATH; CWE-22, CWE-434 (NVD, Primary) | Rust (*) | 9.8 v3.0 (huntr, Secondary) | Path Traversal und beliebiger Datei-Upload ueber `/collections/{c}/snapshots/upload`, Dateiueberschreibung, potentielle RCE | nicht explizit genannt | S3 | 2026-12-09 |
| CVE-2024-3584 | Qdrant 1.9.0-dev (vor 1.9.0) | PATH; CWE-20 (huntr), NVD-CWE-noinfo (NVD) | Rust (*) | 7.5 v3.1 (NVD, Primary); 9.8 v3.0 (huntr) | URL-kodierter Name im Snapshot-Upload erlaubt beliebiges Schreiben von Dateien | 1.9.0 | S3 | 2026-12-09 |
| CVE-2024-3829 | Qdrant 1.9.0-dev (vor 1.9.0); qdrant-client (pip) < 1.9.0 | PATH; CWE-59 (huntr), CWE-20 | Rust (*) fuer Server | 9.1 v3.1 (NVD, Primary); 9.8 v3.0 (huntr) | Beliebiges Lesen/Schreiben von Dateien bei Snapshot-Wiederherstellung ueber Symlinks | 1.9.0 | https://github.com/advisories/GHSA-7m75-x27w-r52r (qdrant-client) ; S3 | 2026-12-09 |
| CVE-2026-25628 | Qdrant >= 1.9.3, NVD: < 1.16.0, GHSA: < 1.15.6 | PATH; CWE-73 (GitHub CNA) | Rust (GHSA-Oekosystem rust) | 8.5 v3.1 (GitHub CNA); 8.8 v3.1 (NVD, Primary) | Anfuegen an beliebige Dateien ueber `/logger`-Endpoint (on_disk.log_file), nur Lesezugriff noetig | Widerspruch: NVD 1.16.0, GHSA 1.15.6; nicht aufgeloest | https://github.com/qdrant/qdrant/security/advisories/GHSA-f632-vm87-2m2f | 2026-12-09 |
| GHSA-frc7-44gm-99qq (kein CVE) | Qdrant < 1.20.0 | AUTH; CWE-306, CWE-770 | Rust (*) | 9.8 v3.1 (GHSA) | Interne gRPC-API im verteilten Modus standardmaessig ohne Authentifizierung | 1.20.0 | https://github.com/qdrant/qdrant/security/advisories/GHSA-frc7-44gm-99qq | 2026-12-09 |
| GHSA-3gph-6c29-p29v (kein CVE) | Qdrant >= 1.18.0 < 1.19.2 | AUTH; CWE-863 | Rust (*) | 8.3 v3.1 (GHSA) | Read-only-API-Key/JWT auf interner gRPC-API akzeptiert, wenn enforce_internal_auth aktiv | 1.19.2 | https://github.com/qdrant/qdrant/security/advisories/GHSA-3gph-6c29-p29v | 2026-12-09 |
| CVE-2025-67818 | Weaviate < 1.33.4 | PATH; CWE-22 (CNA 134c704f im Feed) | Go (*) | 7.2 v3.1 (134c704f, Secondary) | Path Traversal ueber manipulierte Backup-Eintragsnamen, Dateien ausserhalb des Restore-Roots | 1.33.4 | S4 | 2026-12-09 |
| CVE-2025-67819 | Weaviate 1.30.0 bis 1.30.19, 1.31.0 bis 1.31.18, 1.32.0 bis 1.32.15, 1.33.0 bis 1.33.3 | PATH; CWE-22 | Go (*) | 4.9 v3.1 (134c704f, Secondary) | `fileName` im GetFile-Transfer nicht validiert, beliebiges Lesen bei pausierter Shard | 1.33.4 (laut "before 1.33.4") | S4 | 2026-12-09 |
| CVE-2026-11500 | Weaviate 1.37.0 bis 1.37.7 | AUTH; CWE-285, CWE-639 (CNA VulDB) | Go (*) | 5.0 v3.1; 1.3 v4.0 (CNA VulDB) | Autorisierungs-Bypass in `validateConfig` des Static-API-Key-Handlers | 1.38.0-rc.0 | S4 | 2026-12-09 |
| CVE-2026-59093 | Weaviate < 1.38.0 | AUTH; CWE-266 (CNA VulnCheck) | Go (*) | 8.8 v3.1; 8.7 v4.0 (CNA VulnCheck) | RBAC: Nutzer mit Assign-Recht kann sich selbst oder anderen Admin-Rechte geben | 1.38.0 | S4 | 2026-12-09 |
| GHSA-x8v2-vj73-gfwm (kein CVE) | LanceDB (pip) <= 0.40.0 | CODE; CWE-94 | Python (pip) | kein CVSS gelistet | Codeausfuehrung beim Oeffnen/Abfragen einer Tabelle, deren Embedding-Metadaten ein Remote-Code-Modell nennen (`trust_remote_code` Default True) | >= 0.41.0 | https://github.com/lancedb/lancedb/security/advisories/GHSA-x8v2-vj73-gfwm | 2026-12-09 |
| GHSA-jw4x-p897-vx6q (kein CVE) | LanceDB < 0.40.0 (pip, npm, rust) | PATH; CWE-23, CWE-116, CWE-441 | Rust/Python/TypeScript (Client-Bibliotheken) | 4.7 v3.1 (GHSA) | Tabellenname/Namespace unvalidiert in REST-URLs der LanceDB Cloud, `../` aendert die Route | 0.40.0 | https://github.com/lancedb/lancedb/security/advisories/GHSA-jw4x-p897-vx6q | 2026-12-09 |
| GHSA-v86h-xr9p-pgm5 (kein CVE) | Vespa <= 8.746.22 | PATH; keine CWE gelistet | nicht verifiziert (Java/C++ gemischt) | 6.8 v3.1 (GHSA) | Local File Inclusion ueber die Deployment-REST-API, Dateien lesbar fuer den Config-Server-Prozess | >= 8.748.3 | https://github.com/vespa-engine/vespa/security/advisories/GHSA-v86h-xr9p-pgm5 | 2026-12-09 |

Hinweis: Die Fix-Spalte fuer die Chroma-Zeilen bedeutet "in der GHSA kein gepatchter Stand gelistet", nicht dass kein Fix existiert.

## 4. Integrations- und Anwendungsschicht (nicht Teil der Kernprodukte, Kontext)

Diese Eintraege betreffen Bibliotheken und Anwendungen, die Vektor-DBs ansprechen (LangChain4j, Spring AI, Langflow, Flowise usw.). Sie sind getrennt gefuehrt, weil die Schwachstelle nicht im Vektor-DB-Code liegt. Alle Zeilen: Quelle NVD-Stichwortsuche (Schluessel in der letzten Spalte), CVSS-Quelle jeweils CNA (Secondary), sofern nicht anders genannt, Zugriff 2026-12-09. Sprache: Java (LangChain4j, Spring AI), TypeScript (langgraphjs, langchainjs, Flowise, AnythingLLM), Python (uebrige) jeweils aus Paketangaben abgeleitet (*), nicht verifiziert fuer Einzelkomponenten.

| ID | Produkt (Bereich) | Klasse, CWE | CVSS | Fix | Schluessel |
|---|---|---|---|---|---|
| CVE-2026-145153 | langchain4j (pgvector, MariaDB, Milvus, MongoDB Atlas, Chroma) vor 1.5.4-beta11 / 1.11.12-beta19 / 1.19.4-beta29 / 1.23.0-beta33 | Filter-Injection; CWE-89, CWE-943 | 8.1 v3.1; 9.2 v4.0 (VulnCheck) | 1.5.4-beta11, 1.11.12-beta19, 1.19.4-beta29, 1.23.0-beta33 | S5, S2 |
| CVE-2026-55405 | langchain4j pgvector/MariaDB (vor 1.2.1-beta8 usw.) | SQL-Injection; CWE-89 | 7.6 v3.1 (GitHub CNA) | 1.2.1-beta8, 1.5.1-beta11, 1.11.8-beta19, 1.16.3-beta26 | S5 |
| CVE-2026-41705 | Spring AI MilvusVectorStore (>= 1.0.0 < 1.0.7; >= 1.1.0 < 1.1.6) | Filter-Injection; CWE-917 | 8.6 v3.1 (VMware CNA) | nicht verifiziert (CPE-Obergrenzen 1.0.7 / 1.1.6) | S2 |
| CVE-2026-59319 | Spring AI RedisChatMemoryRepository 2.0.0 | Query-Injection; CWE-943 | 4.3 v3.1 (VMware CNA) | 2.0.1 (aus CPE-Bereich abgeleitet) | S8 |
| CVE-2026-59348 | Spring AI RedisChatMemoryRepository 2.0.0 bis < 2.0.2.1 | Query-Injection; CWE-89 | 4.8 v3.1 (VMware CNA) | 2.0.2.1 / 2.0.3 (aus Bereich abgeleitet) | S8 |
| CVE-2026-59361 | Spring AI RedisVectorStore (1.0.0 < 1.0.11; 1.1.0 < 1.1.10; 2.0.0 < 2.0.2.1) | Filter-Injection; CWE-89 | 7.5 v3.1 (VMware CNA) | 1.0.11, 1.1.10, 2.0.2.1 (aus Bereich abgeleitet) | S8 |
| CVE-2026-27022 | @langchain/langgraph-checkpoint-redis < 1.0.2 | Query-Injection (RediSearch); CWE-74 | 6.5 v3.1 (GitHub CNA) | 1.0.2 | S8 |
| CVE-2026-105799 | @langchain/redis < 1.1.1 | Query-Injection; CWE-943 | 2.3 v4.0 (GitHub CNA) | 1.1.1 | S8 |
| CVE-2026-60090 | PraisonAI < 4.6.78 (PGVector/Cassandra create_collection) | SQL/CQL-Injection; CWE-89 | 9.8 v3.1; 9.3 v4.0 (VulnCheck) | 4.6.78 | S5 |
| CVE-2026-54019 | Open WebUI < 0.9.6 (Milvus-Multitenancy) | ACL-Bypass/Expression-Injection; CWE-862, CWE-943 | 6.5 v3.1 (GitHub CNA) | 0.9.6 (aus CPE-Bereich abgeleitet) | S2 |
| CVE-2024-45848 | MindsDB 23.12.4.0 bis < 24.7.4.1 (ChromaDB-Engine) | Code-Injection (eval); CWE-94 | 8.8 v3.1 (NVD, Primary) | 24.7.4.1 (aus Bereich abgeleitet) | S1 |
| CVE-2024-45846 | MindsDB 23.10.3.0 bis < 24.7.4.1 (Weaviate-Integration) | Code-Injection (eval); CWE-94 | 8.8 v3.1 (NVD, Primary) | 24.7.4.1 (aus Bereich abgeleitet) | S4 |
| CVE-2026-24477 | AnythingLLM < 1.10.0 (Qdrant-API-Key im Klartext) | Informationsleck; CWE-201 | 7.5 v3.1 (NVD, Primary) | 1.10.0 | S3 |
| CVE-2026-70473 | Flowise < 3.1.3 (Upsert-History legt Qdrant-URL offen) | Autorisierung/Leck; CWE-200, CWE-202, CWE-862 | 8.5 v3.1 (NVD, Primary) | 3.1.3 | S3 |
| CVE-2026-55640 | nextcloud-mcp-server < 0.117.2 (Webhook ohne Auth, Qdrant-Embeddings loeschbar) | Fehlende Authentifizierung; CWE-306 | 9.1 v3.1 (GitHub CNA) | 0.117.2 | S3 |
| CVE-2026-56273 | Flowise < 3.1.0 (Faiss/SimpleStore) | Path Traversal; CWE-22 | 6.5 v3.1; 4.9 v4.0 (VulnCheck) | 3.1.0 | S6 |
| CVE-2024-5998 | langchain < 0.2.9 (FAISS.deserialize_from_bytes) | Pickle-Deserialisierung; CWE-502 | 7.8 v3.1 (NVD, Primary) | 0.2.9 | S6 |
| CVE-2026-3357 | IBM Langflow Desktop 1.6.0 bis 1.8.2 (FAISS) | Deserialisierung; CWE-502 | 8.8 v3.1 (IBM) | 1.8.3 (aus CPE-Bereich abgeleitet) | S6 |
| CVE-2026-13442 | IBM Langflow OSS 1.0.0 bis 1.10.1 (FAISS-Namespace-Wiederverwendung) | Autorisierung/Datenleck; CWE-520 | 7.1 v3.1 (IBM) | 1.10.2 (aus CPE-Bereich abgeleitet) | S6 |
| CVE-2026-136146 | vanna 2.0.0 bis 2.0.2 (FAISS-AgentMemory `_load_index`) | Deserialisierung; CWE-20, CWE-502 | 5.3 v3.1; 1.9 v4.0 (VulDB) | nicht verifiziert | S6 |
| CVE-2026-25211 | llama-stack < 0.4.0rc3 (pgvector-Passwort im Log) | Informationsleck; CWE-532 | 3.2 v3.1 (MITRE CNA) | 0.4.0rc3 | S5 |
| CVE-2026-105145 | Weaviate Verba 2.1.0 bis 2.1.3 | Informationsleck; CWE-200, CWE-284 | 5.3 v3.1; 5.5 v4.0 (VulDB) | nicht verifiziert | S4 |
| CVE-2026-11479 | grepai 0.35.0 (Qdrant-Backend) | Schwacher Hash; CWE-327, CWE-328 | 4.2 v3.1; 1.3 v4.0 (VulDB) | nicht verifiziert | S3 |
| CVE-2026-125325 | pgEdge RAG Server < 2.0.0 | Race Condition/Mandantenleck; CWE-362, CWE-488 | 5.9 v3.1 (GitHub CNA) | 2.0.0 | S5 |
| CVE-2026-125326 | pgEdge RAG Server < 2.0.0 | Fehlermeldung legt Teil eines API-Keys offen; CWE-209, CWE-522 | 5.8 v3.1 (GitHub CNA) | 2.0.0 | S5 |
| CVE-2026-125327 | pgEdge RAG Server < 2.0.0 | Ressourcenerschoepfung; CWE-405, CWE-770 | 7.5 v3.1 (GitHub CNA) | 2.0.0 | S5 |

Zwischensumme: 26 Eintraege, davon 0 Speichersicherheit.

## 5. Gepruefte Produkte ohne verifizierten Treffer

- LanceDB: NVD-Stichwortsuche (S9): 0 CVEs; nur die 2 GHSAs oben (ohne CVE).
- Pinecone: NVD-Stichwortsuche (S10) liefert nur CVE-2025-27155 (XSS im Pinecone-Simulator von matrix-org). Das ist ein Matrix-Netzwerkprojekt und nicht der Vektor-DB-Dienst Pinecone: nicht aufgenommen. GitHub-Advisory-Abfrage fuer `pinecone-client` und `pymilvus` (S31, S32): leer.
- Vespa: NVD-Stichwortsuche (S11) liefert nur einen Arista-Eintrag (CVE-2026-102164, "VESPA" ist dort ein Arista-Begriff), nicht die Vespa-Suchmaschine: nicht aufgenommen. Es bleibt die eine GHSA (LFI, Abschnitt 3).
- Elasticsearch/OpenSearch k-NN: NVD-Stichwortsuchen (S14, S15) 0 Treffer; die k-NN-GitHub-Advisories (S33) sind leer. Eine Websuche ergab ESA-2026-114 und ESA-2026-123 (Machine-Learning-Komponente, nicht k-NN) sowie ein Writeup zu einem Side-Channel ueber k-NN gegen Field-Level-Security ohne gefundene CVE-ID; diese Quellen wurden nicht geoeffnet (ESA-Seite: 403) und sind nicht aufgenommen. Ergebnis: nicht verifiziert, nicht "nicht vorhanden".
- FAISS (Kernbibliothek): GitHub-Advisories leer (S34), NVD-Stichwortsuche (S6) nur Integrationsfaelle. Nur der Aikido-Befund ohne CVE (Abschnitt 2).
- Milvus-Knowhere/Segcore (C++): NVD-Suche "knowhere" (S16) 0 Treffer; Websuche fand keine C++-Speichersicherheits-Advisory. Alle Milvus-Eintraege betreffen Go-Code.
- Redis Vector Sets: eine NVD-Abfrage lief in ein Rate-Limit (HTTP 429), nicht wiederholt. Nur der CVE-lose Release-Notes-Eintrag (Abschnitt 2).
- Chroma: GitHub-Repo-Advisories leer (S35), die 4 Python-CVEs stehen in der GitHub Advisory Database. Ob Chroma die verwundbare hnswlib-Version (CVE-2026-124959) einbindet: nicht verifiziert.

## 6. Auswertung

Zaehlung (Kernprodukte, Abschnitte 1 bis 3, ohne Integrationsschicht; 44 Eintraege, davon 30 mit CVE-ID und 14 reine Hersteller-GHSAs, dazu 1 CVE-loser Drittanbieter-Eintrag zu FAISS):

| Klasse | Anzahl | Anteil an 44 |
|---|---|---|
| Authentifizierung/Autorisierung (AUTH) | 20 (Chroma 4, Milvus 12, Qdrant 2, Weaviate 2) | 45 % |
| Path Traversal/Dateizugriff (PATH) | 9 (Qdrant 5, Weaviate 2, LanceDB 1, Vespa 1) | 20 % |
| Code-Injection/Deserialisierung (CODE) | 4 (Chroma 2, Milvus 1, LanceDB 1) | 9 % |
| DoS durch Panic/Ressourcen (DOS) | 3 (Chroma 1, Qdrant CVE-2023-38975, Weaviate CVE-2023-38976) | 7 % |
| Schwacher Hash (CRYPTO) | 1 (Milvus) | 2 % |
| Speichersicherheit, belegt (MS) | 7 (pgvector 3, hnswlib 2, RediSearch 1, pgvectorscale 1) | 16 % |

- Nur CVE-Eintraege (30): MS 7 von 30 = 23 %. Nominell nach CWE-Feld waeren es 8 (Qdrant CVE-2023-38975 traegt CWE-120), laut Upstream-Issue ist dies jedoch ein Panic/OOM-DoS und keine Speicherverletzung.
- SSRF: kein einziger Eintrag in den Kernprodukten oder der Integrationsschicht gefunden (nicht verifiziert, ob nicht existent: Stichwortsuche).
- Integrationsschicht (26 Eintraege): 0 Speichersicherheit; Injection in Filter-/Query-Ausdruecken 10, Code-Injection (eval) 2, Deserialisierung 3, Auth/Leck 8, uebrige 3.

Implementierungssprachen (Kernprodukte, 44 Eintraege): Go 19 (43 %; Milvus 14, Weaviate 5), Rust 12 (Qdrant 8, LanceDB 2, pgvectorscale 1, Chroma-Rust 1), Python 5 (Chroma), C/C++ 6 (pgvector 3, hnswlib 2, RediSearch 1), nicht verifiziert 2 (Vespa, CVE-2026-85664). Speichersicherheits-Fehler: 6 von 7 in C/C++, 1 von 7 in Rust (pgvectorscale; Postgres-Erweiterung). In den Go-Komponenten (19 Eintraege) und den Python-Eintraegen findet sich kein Speicherfehler. Beachte: Die Sprachverteilung spiegelt auch wider, welche Produkte viele Advisories veroeffentlichen (Milvus: 14 Eintraege, davon 9 ohne CVE-ID), nicht nur Codequalitaet.

Zeitverlauf der 7 MS-Eintraege: 2023: 1, 2025: 1, 2026: 5 (Februar bis November). Wichtige Einschraenkung: 2026 ist auch insgesamt das Jahr mit den meisten Eintraegen im Datensatz (die meisten Chroma-, Milvus-, Weaviate-, Qdrant-GHSA- und Integrations-Eintraege stammen aus 2026); der MS-Anstieg ist also nicht von einem allgemeinen Meldeanstieg zu trennen. Mit n = 7 ist kein Trend statistisch belastbar.

Angriffsbedingungen der MS-Eintraege: durchweg Voraussetzung eines authentifizierten DB-Nutzers (PR:L; pgvector, RediSearch, pgvectorscale) oder einer vom Opfer geladenen praeparierten Indexdatei (UI:R; hnswlib/Voyager). Das ist relevant fuer RAG: Der Angriffspfad "nicht vertrauenswuerdige Index-/Snapshot-Datei laden" betrifft hnswlib und (Aikido-Befund) FAISS und ist ein Deserialisierungs-/Parser-Pfad; ein Angreifer ueber Dokumentinhalt (Prompt-Ebene) erreicht diese Komponenten in keinem der gefundenen Faelle direkt.

### Bewertung der Hypothese ("Speichersicherheits-Bugs sind die naechste grosse Klasse in Vektordatenbanken, analog zu SQL-Injection")

Ehrliche Einschaetzung: Die Evidenz ist duenn und stuetzt die starke Fassung der Hypothese nicht.

1. Anteil: 7 von 44 (16 %) bzw. 7 von 30 CVEs (23 %) in den Kernprodukten sind belegte Speichersicherheits-Fehler. Die Mehrheit sind Authentifizierungs-/Autorisierungsfehler (45 %) und Dateizugriffsfehler (20 %). Das gilt hauptsaechlich fuer Go- und Rust-Server.
2. Konzentration: MS-Fehler treten fast nur in den C/C++-Teilen auf (pgvector, hnswlib, RediSearch) und dort in Index-Aufbau, Index-Laden und Query-Parameter-Parsing, also in nativen ANN-Komponenten. Das passt zur Teilthese "native Komponenten sind die Quelle", nicht zu "Vektor-DBs allgemein".
3. Schwere: Die MS-Eintraege haben mit CVSS 6.5 bis 8.8 vergleichbare oder niedrigere Werte als die AUTH-Fehler (bis 9.8 bzw. 10.0), meist mit Authentifizierung als Voraussetzung. Eine "SQL-Injection-artige" Breitenwirkung (unauthentifiziert, trivial ausnutzbar, massenhaft) ist nicht belegt.
4. Analogie zur SQL-Injection: In der Integrationsschicht (LangChain4j, Spring AI, Redis-Wrapper) gibt es dagegen 10 Eintraege zu Filter-/Query-/SQL-Injection und 2 zu eval-Code-Injection, ohne einen einzigen MS-Fehler. Die klassische Injection-Analogie trifft nach dieser Datenlage eher auf die Anwendungs-/Wrapper-Schicht zu als auf native Speicherfehler.
5. Schwache Indizien fuer die Hypothese: 5 der 7 MS-Eintraege stammen aus 2026; mehrere sind erst "Awaiting Analysis" oder "Deferred"; ein Fix fuer hnswlib/Voyager war am 2026-11-05 noch offen; FAISS hat einen CVE-losen Befund zu manipulierten Indexdateien; Redis fuehrt einen CVE-losen Vector-Sets-Eintrag (Buffer Overflow bei grossen REDUCE-Werten). Das sind Hinweise auf noch nicht systematisch erfasste Faelle, aber keine Bestaetigung.
6. Methodische Untergrenze: Die Erhebung beruht auf Stichwortsuche und Hersteller-Advisories. Nicht erfasst sind u. a. CVEs ohne Produktnamen im Text, nicht geoeffnete Elasticsearch-/OpenSearch-Advisories, die Chroma-eigene C++/Rust-Abhaengigkeiten und CVE-lose Fixes in Commit-Historien. Ein systematischer Abgleich (OSV-Gesamtabfrage, Commit-/Release-Notes-Analyse der C/C++-Projekte) wuerde die Zahlen verlaessiger machen.

Fazit fuer die Arbeit: Formulierbar ist "Speichersicherheits-Fehler treten in den nativen ANN-/Index-Komponenten (C/C++) von Vektordatenbanken auf und haben 2026 zugenommen; sie machen aber nur etwa ein Sechstel bis ein Viertel der erfassten Schwachstellen aus, die Mehrheit sind Zugriffskontroll- und Dateizugriffsfehler." Nicht formulierbar ist "naechste grosse Klasse" ohne weitere Evidenz.

## 7. Quellenverzeichnis (alle am 2026-12-09 geoeffnet)

NVD-API-Stichwortsuchen (https://services.nvd.nist.gov/rest/json/cves/2.0?keywordSearch=...):
- S1 `chromadb&resultsPerPage=50`
- S2 `milvus&resultsPerPage=50`
- S3 `qdrant&resultsPerPage=50`
- S4 `weaviate&resultsPerPage=50`
- S5 `pgvector&resultsPerPage=50`
- S6 `faiss&resultsPerPage=50`
- S7 `hnswlib&resultsPerPage=50`
- S8 `redisearch&resultsPerPage=50`
- S9 `lancedb&resultsPerPage=50` (0 Treffer)
- S10 `pinecone&resultsPerPage=50`
- S11 `vespa&resultsPerPage=50`
- S12 `%22vector%20database%22&resultsPerPage=50` (0 Treffer)
- S13 `hnsw&resultsPerPage=50`
- S14 `%22k-NN%22%20opensearch&resultsPerPage=50` (0 Treffer)
- S15 `elasticsearch%20knn&resultsPerPage=50` (0 Treffer)
- S16 `knowhere&resultsPerPage=50` (0 Treffer)
- S17 `%22vector%20set%22%20redis` (HTTP 429, nicht erhalten)

NVD-API cveId-Abfragen (https://services.nvd.nist.gov/rest/json/cves/2.0?cveId=...):
- S18 CVE-2026-3172
- S19 CVE-2026-18022
- S20 CVE-2026-103484
- S21 CVE-2026-116489
- S22 CVE-2026-124959
- (CVE-2023-38975: cveId-Abfrage lief in HTTP 429; Daten aus S3)

Weitere:
- S23 https://api.github.com/repos/RediSearch/RediSearch/security-advisories
- S24 https://redis.io/blog/security-advisory-cve-2024-46981-cve-2024-51737-cve-2024-51480-cve-2024-55656/
- S25 https://redis.io/docs/latest/operate/rs/release-notes/rs-8-0-releases/rs-8-0-18-36/
- S26 https://api.github.com/repos/qdrant/qdrant/security-advisories
- S27 https://api.github.com/repos/weaviate/weaviate/security-advisories
- S28 https://api.github.com/repos/milvus-io/milvus/security-advisories
- S29 https://api.github.com/advisories?affects=chromadb&per_page=50
- S30 https://api.github.com/repos/lancedb/lancedb/security-advisories ; https://api.github.com/repos/vespa-engine/vespa/security-advisories
- S31 https://api.github.com/advisories?affects=pinecone-client&per_page=50 (leer)
- S32 https://api.github.com/advisories?affects=pymilvus&per_page=50 (leer) ; https://api.github.com/advisories?affects=qdrant-client&per_page=50
- S33 https://api.github.com/repos/opensearch-project/k-NN/security-advisories (leer)
- S34 https://api.github.com/repos/facebookresearch/faiss/security-advisories (leer)
- S35 https://api.github.com/repos/chroma-core/chroma/security-advisories (leer) ; https://api.github.com/repos/pgvector/pgvector/security-advisories (leer) ; https://api.github.com/repos/nmslib/hnswlib/security-advisories (leer)
- https://api.github.com/advisories/GHSA-8697-479h-5mfp
- https://github.com/pgvector/pgvector/issues/959 , /issues/1006 , /issues/1036
- https://github.com/qdrant/qdrant/issues/2268
- https://github.com/nmslib/hnswlib/issues/467
- https://advisories.gitlab.com/pypi/hnswlib/CVE-2023-37365/
- https://m00dy.sh/notes/when-an-hnsw-index-lies-about-its-capacity
- https://intel.aikido.dev/cve/AIKIDO-2026-664390
- https://osv.dev/vulnerability/MINI-7rwg-6hw3-xfcm und https://api.github.com/advisories/GHSA-jv6h-4262-q663 (geprueft, betrifft Bouncy Castle CVE-2025-12194, nicht k-NN: nicht aufgenommen)

Nicht geoeffnet (nur Suchtreffer, daher nicht in den Tabellen): ESA-2026-114/-123 (Elastic), AWS-Bulletin 2026-079, Hugging-Face-PoC zu FAISS, Snyk-/Chainguard-Seiten.
