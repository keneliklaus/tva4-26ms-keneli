# TVA4 projekt
## Veebiserver ja rakendusserver

**Veebiserver** (Nginx) annab kätte valmis faile: HTML, CSS, pildid. Ta ei arvuta midagi,
vaid saadab selle faili, mille aadress päringus on.

**Rakendusserver** (minu Node.js märkmete API) on programm, mis käivitub, võtab päringu vastu,
teeb midagi (nt salvestab märkme) ja koostab vastuse. Minu serveris on Nginx ees ja edastab
päringud rakendusele pordil 3013.

## 404 ja 502 erinevus

- **404 Not Found**: server töötab ja vastab, aga sellist aadressi või faili pole.
  Minu katse: `/api/olematu` andis 404 ja vastuseks `{"error":"ei leitud"}`.
- **502 Bad Gateway**: aadress võiks olemas olla, aga Nginx ei saa rakenduseni, sest see
  ei tööta. Minu katse: peatasin teenuse käsuga `systemctl --user stop notes`
  ja `/api/health` andis 502.

Lühidalt: 404 on "seda asja pole", 502 on "server töötab, aga rakendus tema taga on maas".

## Minu deploy teekond

```mermaid
flowchart LR
    A[Minu arvuti] -->|git push| B[GitHub haru]
    B -->|Pull Request| C{CI: html-kontroll}
    C -->|punane| B
    C -->|roheline| D[Merge main harusse]
    D --> E[GitHub Actions: deploy]
    E -->|rsync üle SSH| F[Server]
    F --> G[Nginx]
    G --> H[Brauser]
        G --> H[Brauser]
```

## Miks märkmed kaovad taaskäivitusega?

Rakendus hoiab märkmeid muutujas (`let notes = [...]`), see tähendab arvuti **mälus**.
Mälu kuulub töötavale protsessile. Kui teenus taaskäivitub (`systemctl --user restart notes`,
igal deploy'l või serveri taaskäivitusel), protsess lõpeb ja mälu tühjeneb. Käivitudes
loob rakendus alguses uuesti ainult ühe märkme "Tere, maailm!".

**Kuidas parandada:** märkmed tuleb salvestada püsivalt, näiteks JSON-faili või
andmebaasi (SQLite, PostgreSQL). Rakendus loeb käivitamisel märkmed failist ja
kirjutab faili iga muudatuse (POST, PATCH, DELETE) järel.

**Oluline detail:** deploy kasutab `rsync --delete ./app/`, mis kustutab serveris
kõik, mida repos ei ole. Kui salvestan faili kausta `app/`, kustutaks iga deploy
selle ära. Seetõttu peab andmefail olema `app/` kaustast väljas, näiteks `~/data/notes.json`.