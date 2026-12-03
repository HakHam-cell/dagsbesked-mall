# dagsbesked-mall

En färdig mall för en **dagsbeskedsajt**: en sida per inspelningsdag, med scenerna i
tidsordning, manuset en tryckning bort, rekvisita med ansvarig, platser med kartor och
hela kontaktlistan. Laget öppnar den i mobilen på plats, bakom ett lösenord.

*Dagsbeskedet i den här formen är framtaget av Håkan Hammarén, Pilsnerfilm, tillsammans
med Claude. Använd det fritt, men behåll den raden.*

---

## Så gör du

Du behöver inte programmera någonting. Öppna en ny chatt med Claude, ladda upp
**`DAGSBESKED-FRAN-BORJAN.md`** härifrån tillsammans med ert **manus** och er
**inspelningsplan**, och säg att ni vill bygga ett dagsbesked. Claude läser filen och
tar det därifrån, ett steg i taget.

Är du redan igång och vill att Claude hämtar mallen själv, ge den den här adressen:

```
https://github.com/HakHam-cell/dagsbesked-mall
```

---

## Vad som ligger här

| Mapp | Innehåll |
|---|---|
| `DAGSBESKED-FRAN-BORJAN.md` | Hela guiden. Det här är filen du laddar upp i Claude. |
| `mall/` | Grunden: `stil.css` (hela utseendet), `dagsida.js`, `schema.js`, `gate.ts` (lösenordsskyddet), `netlify.toml`, och `exempel-dagsida.html` – en komplett dagsida med påhittat innehåll som visar hur det ska se ut. |
| `komponenter/` | Delarna man lägger till en i taget: `andra-dagen.js` (ändra dagen direkt på sidan), `rekv-ansvar.js` (ansvarig och kvittering av rekvisita), `manus-reader.js`, `scenlevel.js`, `now-scroll.js`, `scene-jump.js`, `livecount.js`, `scennav-day.js`. |

Exempelsidan och alla exempel i filerna är påhittade – film, personer, telefonnummer,
repliker. Byt dem mot era egna.

## Har du redan en sajt?

Kör inte guiden på den — den bygger från noll. Använd
`UPPDATERING-till-befintliga-sajter.md` i stället, som bara innehåller rättelser att
göra på en sajt som redan fungerar.

## Två saker att veta

- **Nycklar.** Där det står `DIN_API_KEY`, `DITT-PROJEKT` eller `DITT_ADMINLOSENORD`
  ska dina egna värden in. Lägg aldrig ett riktigt lösenord i en publik kod.
- **En knapp, inga flikar.** Ändringar görs med knappen längst ner på varje dagsida.
  Bygg inte separata sidor för att ändra schema eller dagsbesked – det blev knöligt i
  det första projektet.
