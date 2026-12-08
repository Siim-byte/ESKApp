# EestiSkateparkideKaardiApp
rakenduses saab vaatada erinavaid skateparke üle eesti maakese
### tegijad
- Saimon siipan
- Siim Belõi
- Airon Tatrik

### arendaja keskkona seadistamine ja projekti käivaitamine
1. klooni repositoorium
1. ava kaust VS Code-iga või muu IDE-GA
1. Ava terminal `cmd` ja mine `backend` kausta
Installi andmebaasi draiveri pakett: `npm install mariadb`
1. install Node-i paketid `npm install`
1. käivita arendus `npm run dev`

Link to project https://github.com/users/Siim-byte/projects/4

### produktsiooni käivitamine
1. `backend` kausta
1. konstrueeri produktsiooni kood käsuga `npm run build`
1. käivita toodangu kood käsuga `npm run start`

### terve produktsiooni käivitamine (backend ja frontend)
1. ava terminal `cmd`
2. installi Node-i paketid `npm install`
3. käivita arendus `npm run dev`
4. kui annab veakoodi seadista backendi .env, .env example järgi
5. seadista frontend .env lisades backendi address

<img width="715" height="415" alt="{9C4BFE48-C164-4C1F-B1B4-5D060AD8CE64}" src="https://github.com/user-attachments/assets/b0ff885d-079c-42dc-a8e3-492cf60ea958" />

## Keskkonnamuutujate seadistamine (.env)

Enne projekti käivitamist pead looma `backend` kausta sisse `.env` faili. 

1. Tee failist `.env.example` koopia ja nimeta see ümber **`.env`** failiks.
2. Täida vajalikud andmebaasi ja serveri seadistused:

```env
DB_NAME="sinu_andmebaasi_nimi"
DB_USERNAME="sinu_andmebaasi_kasutajanimi"
DB_PASSWORD="sinu_andmebaasi_parool"
DB_HOSTNAME="localhost"
PORT=8080
SYNC=true
