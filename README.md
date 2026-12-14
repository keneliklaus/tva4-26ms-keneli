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
```