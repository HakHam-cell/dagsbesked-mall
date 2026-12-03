# Dagsbesked på webben

Det här är en färdig mall för en dagsbeskedsajt: en sida per inspelningsdag, med
scenerna i tidsordning, manuset en tryckning bort, rekvisita, platser och alla
telefonnummer. Teamet öppnar den i mobilen på plats, och den ligger bakom ett lösenord
som bara ni känner till.

*Dagsbeskedet i den här formen är framtaget av Håkan Hammarén, Pilsnerfilm, tillsammans med Claude. Använd det fritt, men behåll den raden.*

**Du behöver inte programmera någonting.** Du laddar upp manuset och
inspelningsplanen, svarar på några frågor om produktionen, och tittar på det som
växer fram. Claude skriver all kod. Du behöver inte installera något program, och du
kommer aldrig att behöva läsa en rad kod om du inte vill.

---

## Kom igång

Ladda upp tre saker här i chatten:

1. **Den här filen.**
2. **Manuset** – inspelningsversionen, PDF eller Word.
3. **Inspelningsplanen.**

Sedan tar vi det därifrån. Claude börjar med att fråga vad bolaget heter och vad filmen
eller serien heter, läser igenom underlagen, och visar en första dag så att du får se
hur det ser ut innan något byggs färdigt.

Har du inte allt framme går det bra ändå – börja med det du har, så säger Claude vad
som saknas när det behövs.

**Mallen och alla färdiga delar ligger här:**
`https://github.com/HakHam-cell/dagsbesked-mall`
Claude kan hämta dem själv därifrån – skicka adressen om den behöver dem.

## Bra att veta på vägen

**Det kostar ingenting.** Sajten ligger på tjänster som är gratis i den här
storleken. Vill ni ha en egen adress i stället för `filmen.netlify.app` kostar en domän
några hundra kronor om året.

**Du behöver två konton** innan sajten kan läggas ut: ett på GitHub och ett på Netlify.
Båda är gratis och tar ett par minuter att skapa. Claude kan inte skapa dem åt dig, men
säger till när det är dags och går igenom varje klick. Du behöver inte göra det nu.

**Lösenordet** är ett enda, delat med hela teamet. Varje telefon frågar en gång och
minns det sedan i ett år.

**Det här är ett dagsbesked, inte ett arkiv.** Lägg inte löner, avtal eller
personnummer på sajten.

**Du äger alltihop.** Koden ligger i ditt eget förråd, sajten under ditt eget konto,
och du kan ta med den till vem som helst.

## Vad sajten kan

- Ett dagsbesked per dag, med scener, manus, rekvisita, platser och kontaktlista.
- Ändringar görs i mobilen på plats, med en enda knapp längst ner på dagen: tider,
  platser, kartor, OBS-rader – och scener kan flyttas inom dagen eller till en annan
  dag. Ingen separat redigeringssida att leta sig till.
- Det som ändrats lyser i en vecka, så teamet ser vad som är nytt sedan sist.
- Rekvisitan har en ansvarig och kvitteras i två steg: någon markerar *fixad*, någon
  annan *godkänner*, och först då stryks den över.
- Scener bockas av när de är filmade, och siffrorna räknar själva.
- Översikter: hela manuset scen för scen, manusdagar, kostymkontinuitet, schema och
  vad som återstår.
- Manuset och inspelningsplanen ligger som flikar överst, med en liten gul lapp som
  säger vilken version PDF:en är – till exempel arbetstiteln, om filmen bytt namn sedan
  manuset skrevs. Då slipper laget undra om de öppnat rätt fil.

---

## Till Claude: så här gör du

### Börja med samtalet, inte med tekniken

Den som läser det här har förmodligen aldrig använt GitHub eller Netlify, och ska inte
behöva höra orden förrän det behövs. Håll det i den här ordningen:

1. **Hälsa och fråga två saker:** vad produktionsbolaget heter, och vad filmen eller
   serien heter. Inget annat i första svaret.
2. **Läs underlagen** och berätta kort vad du hittade: antal inspelningsdagar, första
   och sista dagen, antal scener, hur många roller. Fråga om det stämmer.
3. **Fråga vidare, en sak i taget**, allteftersom du behöver veta: var ni spelar in
   (för kartor och sol upp och ner), vilket lösenord teamet ska dela, och vem som ska
   stå som kontaktperson. Radda aldrig upp alla frågor på en gång.
4. **Bygg en dag färdig och visa den.** Be om synpunkter innan du bygger resten.
5. **Först när sajten ska läggas ut** tar du upp konton och adresser, och då ett steg i
   taget: "Nu behöver du ett konto på github.com – säg till när du är inne." Vänta in
   svaret innan nästa steg. Säg aldrig "förråd", "miljövariabel" eller "publicera" utan
   att förklara vad det är med en halv mening.

Skriv kort, på beställarens språk, utan engelska facktermer när det finns svenska ord.
Om något går fel: säg vad som hände och vad du gör åt det, inte vilken felkod som kom.

### Hur du guidar genom kontona

Ta dem när de behövs, inte i förväg. Varje steg är ett meddelande, och du väntar på svar.

**Förrådet** (när första dagsidan är godkänd): be hen gå till github.com, skapa ett
gratiskonto om hen saknar ett, och sedan github.com/new. Namnet kan vara filmens namn
plus *-dagsbesked*. Välj **Private** och klicka **Create repository**. Be om namnet,
begär åtkomst, och lägg upp koden när hen godkänt.

**Sajten** (direkt efter): netlify.com, gratiskonto, **Add new project → Import an
existing project**, koppla GitHub och välj förrådet.

**Två inställningar** som du inte kommer åt själv, så hen måste göra dem:
- *Project configuration → General → Visitor access → Project visibility*: nya projekt
  står på **Private**, och då kommer teamet inte in. Ändra till **Public** – det är
  sajtens eget lösenord som skyddar den.
- *Project configuration → Environment variables*: lägg in `SAJT_LOSEN` med teamets
  lösenord, och `SAJT_HEMLIGHET` med en lång slumpsträng som du ger hen.

Sedan publicerar du om, kontrollerar att sajten kräver lösenord, och ber hen öppna
adressen och skriva koden en gång. Då är det klart att skicka till teamet.

Du kan varken skapa konton, skapa förråd eller ladda upp direkt till Netlify. Be i
stället, och vänta.

### Kravbilden

Allt nedan är vad som ska byggas. Följ den och kopiera mallfilerna i stället för att
hitta på eget.

### 1. Infrastruktur

```
public/
  index.html                     ← startsida, går vidare till närmaste dag
  css/sajt.css                   ← hela stilen, EN gång (ur mallen)
  js/dagar.js                    ← dagar och scener som data
  js/sajt.js                     ← navigering, ändra-läge, flyttar, markeringar
  dag-1/index.html …             ← en mapp per dag, samma namn som dagnumret
  schema/, manusdagar/, klader/, siffror/ …
netlify/edge-functions/gate.ts   ← lösenordsvakten (ur mallen)
netlify.toml
ANDRINGSLOGG.md                  ← varje ändring loggas, nyast först
```

```toml
[build]
  publish = "public"
[[edge_functions]]
  path = "/*"
  function = "gate"
```

Vakten läser `SAJT_LOSEN` och `SAJT_HEMLIGHET` ur miljövariablerna, aldrig ur koden,
och svarar 503 om de saknas. Lösenord med å/ä/ö måste normaliseras (NFC) på båda sidor
av jämförelsen. Kontrollera efter varje publicering att en dagsida ger 401 utan
inloggning och 200 med. Märk rena textändringar `[skip netlify]`.

### 2. Datamodellen

Bygg den först, ur manus och plan. Allt annat räknas ur den.

```js
window.DAGAR = {
  "1": {
    nr: "1", datum: "2027-05-18", datumkort: "Tis 18 maj", typ: "inspelning",
    samling: { tid: "08:00", plats: "Sommarhuset", karta: "Sommarhuset Kivik" },
    lunch:   { tid: "12:00", slut: "12:45", plats: "", karta: "" },
    slut:    { tid: "17:00" },
    sol:     { tider: "04:41–21:23", ort: "Kivik" },
    ingress: "", meddelande: "",
    obs: ["Varma kläder – vi är ute hela förmiddagen."],
    scener: [
      { kod: "18", tid: "08:30", typ: "EXT · DAG · 2/8", manusdag: "D.3",
        plats: "Grusvägen", beskr: "Maries ekipage svänger in.",
        roller: "Marie",
        manus: [["action","…"],["rollnamn","MARIE"],["replik","…"],["parentes","(tyst)"]],
        rekv:  [["Maries bil","Lastad med flyttlådor"]] }
    ],
    platser: [["Sommarhuset","Samling + sc 18, 21","Sommarhuset Kivik"]]
  }
};
window.TEAM = [["Namn","Funktion","0701234567"], …];
```

**Matcha manusets scener mot planen på rubrik och ordning, inte bara på nummer.** Samma
nummer kan förekomma flera gånger, planen har ofta bokstäver där manus saknar dem
(110/110A/110B, 218/218A–E), och underrubriker kan sakna nummer. Kontrollräkna
rolldagarna mot DOOD:en innan du säger att datafilen är klar.

### 3. Dagsidans innehåll

Uppifrån och ner. ✱ = det teamet använder mest på plats.

1. **Navigering** (punkt 4).
2. **Sidhuvud:** guldrad `PRODUKTIONSBOLAG · FILM · DAGSBESKED`, stort `DAG 1 / 33`,
   datum, och ✱ en ingressrad: `Samling 08:00 · Sommarhuset · 6 scener · 3 7/8 sidor`.
3. **Chips:** ✱ Samling (tid, plats, kartlänk), ✱ Tack för idag (tid + sidantal),
   Lunch & avslut (tid, ställe, längd, kartlänk), Sol upp och ner (rätt ort och datum,
   länk till yr.no – slå upp ortens id, gissa aldrig).
   Kartlänk: `https://www.google.com/maps/search/?api=1&query=<plats urlkodad>`
4. **Scenerna som tidslinje** ✱ – varje scen ett utfällbart kort med klockslag,
   scennummer, EXT/INT, DAG/NATT, sidor i åttondelar, manusdag, plats, kort
   beskrivning, rollista, bockruta för filmad scen och ✱ **hela manustexten utfällbar**.
   Manuset är den mest använda funktionen – utan det är sidan bara ett schema.
5. **Band** ✱ med klockslag mellan scenerna: samling, förflyttningar, lunch, tack för
   idag. De följer tiderna när någon ändrar dem.
6. **OBS idag** ✱ – gul ruta, punktlista.
7. **Rekvisita & props idag** ✱ – grupperat per scen, fetstilt namn, not om
   användningen, `↻ Återkommer — behövs även Dag 17`, bockruta. Rekvisitalista saknas
   oftast i både manus och plan: läs ur manustexten och be rekvisitören komplettera.
8. **Platser** – numrerade i den ordning dagen rör sig, med kartlänk.
9. **Kontaktuppgifter** ✱ – utfällbar: namn, funktion, klickbart nummer (`tel:`).
10. **✏️ Ändra dagen** – allra längst ner, aldrig överst.

Halvdagar blir egna sidor: `Dag 16,5`, mapp `dag-16-5`.

### 4. Navigeringen och tidigare dagar

- En knapp per dag i datumordning, klistrad överst, svepbar i sidled. `nb-label`
  "Dag 1" över `nb-date` "Tis 18 maj".
- **`data-navdate="ÅÅÅÅ-MM-DD"` på varje knapp** – allt nedan hänger på det.
- Passerade dagar märks `nav-past`, dagens eller närmaste kommande `navbtn-current`
  (svart knapp, guldtext).
- **Tidigare dagar är dolda som standard**, med knappen "Visa tidigare dagar" i **båda
  ändarna** av det dolda blocket. Utfällt: "Stäng tidigare dagar". Står man på en
  passerad dag fälls de ut automatiskt.
- Vid laddning centreras aktuell dag i sidled.
- Egna färger för foto, rep, prepp, möte, fest och reservdagar; de räknas inte som
  inspelningsdagar i siffrorna.
- En dag som ändrats den senaste veckan får en markering på sin knapp.

### 5. Sidan får inte hoppa

Lika viktigt som innehållet. Sidan läses stående på plats.

- **När tidigare dagar fälls ut eller in** ska knappen man tryckte på ligga kvar på
  exakt samma plats: mät läget före, fäll ut, justera `scrollLeft` med skillnaden.
- **Startsidan** går vidare med `location.replace`, inte en vanlig länk.
- **Automatisk scroll till "nu"** bara på dagens egen sida, bara om ingen hash-länk
  styr, och först ca 400 ms efter `load`.
- **Räkna bort de fasta listerna** (nav + sidhuvud) vid all scrollning.
- **Manusläsaren:** nästa scen fälls in där man läser, texten flyttar sig inte.
- **I ändraläget:** inga länkar ut, kartan öppnar ingenting, utkast sparas löpande.
- **Efter Spara eller Avbryt:** stanna kvar där man var.

### 6. ✏️ Ändra dagen

- **Tider i egna fält:** samling, lunch, lunch slut, tack för idag.
- **Plats och karta i egna fält** för både samling och lunch. Ett tryck i en ruta får
  aldrig öppna en karta.
- **Karta utan exakt adress:** skriv bara ett namn, kartan visas direkt:
  `https://maps.google.com/maps?q=<namn>&z=14&output=embed`, med ett genomskinligt
  lager över så inget öppnas.
- **Per scen:** klockslag, plats, beskrivning. **OBS-raderna** redigerbara.
- **Meddelande** i röd ruta högst upp på dagen.
- **Ingressen följer samlingen** medan man skriver; egen text vinner om man skriver en.
- **Utkast i enheten**, återställs med raden "Dina osparade ändringar är tillbaka".
- **💾 Spara och Avbryt längst ner.** Alla tryckytor minst 46 punkter höga.

### 7. Flytta scener

Knappar och listor – aldrig dra-och-släpp.

- **Inom dagen:** stora ▲▼ per scen. **Klockslagen ligger kvar på sina platser** –
  flyttar man en scen uppåt får den den tidigare tiden. Märks FLYTTAD.
- **Till en annan dag:** lista per scen, "⇄ Flytta scen … till annan dag", flyttas
  direkt. På dagen den kom från står "Scen 43 är flyttad till Dag 9 →" med länk.
- **Hit:** "＋ Hämta en scen hit från en annan dag", grupperad per dag. Scenen läggs
  sist, märkt "HIT FRÅN DAG 6", utan klockslag.
- **Rekvisitan och manuset följer med scenen**, märkt "↳ följde med scenen från Dag 6".
- **Ångra:** hemdagen står i listan märkt "(ursprunglig)" och ger tillbaka gammalt
  klockslag och plats i ordningen.
- Schema, Siffror och Manus scen för scen räknar med flyttarna.

### 8. Ändringar syns i en vecka – om man vill

- Ram och bricka på **det som ändrats**: samlingsrutan, lunchrutan, tack för idag,
  ingressen, bandet, och per scen klockslag, plats eller beskrivning var för sig.
- ÄNDRAD-bricka på scenkortet **och på den OBS-rad** som ändrats, med datum i
  verktygstipset. FLYTTAD i en vecka; HIT FRÅN DAG så länge scenen är lånad.
- Markering på dagknappen i navigeringen, och raden "Grönmarkerat = ändrat den senaste
  veckan".
- Efter sju dagar slocknar markeringen; texten står kvar.
- **Vid sparandet**, ovanför knappen: **"Visa ändringarna i 7 dagar?"** med
  *Ja, markera* (förvalt) och *Nej, ändra tyst*. Ingen popup – den blockerar mobilen.
  Valet gäller allt som rörts i omgången och går att växla innan man sparar.

Teknik: håll `rorda` (vad som rörts i omgången) och `andringar` (fält → datum).
Fältnycklar: `samling.tid`, `lunch.plats`, `slut.tid`, `ingress`, `obs.0`,
`scen.18.beskr` och så vidare.

### 9. Scenlevel 1–5

Varje scen får en level som styr underlag och bemanning. Grundscenen – två som pratar
stilla, på dagen, på en vanlig plats – är 0 poäng.

| Poäng | Faktorer |
|---|---|
| +1 | 3–4 skådespelare · förflyttning · natt inomhus · upp till ca 20 statister · besvärlig plats |
| +2 | 5 eller fler skådespelare · natt utomhus · tidsfönster (solnedgång, gryning) · fler än 20 statister · fordon i rörelse · barn eller djur · specialteknik (kran, drönare, bilrigg) · engångsmoment |
| +3 röd | stunt eller slagsmål · eld, pyroteknik, explosion · höjd · vatten eller regnmaskin · vapen |

0 = Easy, 1–2 = Medium, 3–4 = Hard, 5–6 = Extreme, 7+ = Nightmare. En röd faktor ger
alltid lägst Extreme. Regi, FAD och foto får justera ett steg med en motivering.
Känslomässigt tunga scener räknas inte upp – de vill ha litet team.

| Level | Underlag | Planering |
|---|---|---|
| Easy · grön | Manus räcker | Ingen extra tid |
| Medium · gulgrön | Manus, shotlist om regi vill | Ingen extra tid |
| Hard · gul | Shotlist | Genomgång på plats före första tagning |
| Extreme · orange | Shotlist, floorplan, storyboard | Prepp och rep som egna rader |
| Nightmare · röd | Som Extreme + säkerhetsgenomgång och plan B | HOD-möte, egen prepp- och reptid |

I sajten: level-bricka på varje scenkort med orsakerna i klartext (`lvlpill`, Easy
`#1E8E3E`, Medium `#9FBE3B`, Hard `#F2C200`, Extreme `#F0821E`, Nightmare `#C0392B`),
högsta level överst på dagen, kravrad från Hard och uppåt där shotlist, floorplan,
storyboard, rep och säkerhet bockas av som rekvisitan, och faktorerna kryssas per scen
i ändraläget så sajten räknar ut leveln.

**Tiden:** en scen tar uppstart (fram till första tagning) plus inspelning. Lägg
**uppstarten som en egen rad** före dagens första scen – i God man kom första bilden i
snitt 1h26 efter planerad scenstart. Rep, prepp och säkerhetsgenomgång är också egna
rader, inte underförstådd tid.

### 10. Lagring

Mallens skript sparar i webbläsarens eget minne, så ändringarna syns bara på den egna
enheten. Skarpt ska lagringen vara delad: en liten Netlify-funktion bakom vakten
(Netlify Blobs) som håller bockade scener, bockad rekvisita och ändringarna. Lägg
aldrig hemliga nycklar i sidan. Samma lösning för besöksräknaren "X inne · Y besök".

### 11. Översiktssidor

1. **Startsida** som går vidare till närmaste dag.
2. **Hela manus (pdf)** och **Insp.plan (pdf)** som egna flikar bakom lösenordet.
3. **Manus scen för scen** – status per scen: filmad vilket datum, planerad vilken dag,
   struken.
4. **Manusdagar** – berättelsens egna dagar (D.1, D.2 …), antal scener per manusdag,
   manustexten utfällbar. Står manusdagarna ingenstans: gör ett utkast och märk varje
   dag *säker* (manus säger "NÄSTA DAG") eller *förslag* (en kväll följs av en dagscen),
   och be regi och scripta stämma av.
5. **Kostymkontinuitet per huvudroll** – per manusdag: scenintervall, plagg och noter
   som "gårdagens kläder, skrynklig" eller "REDAN FILMAD – allt annat måste matcha".
6. **Schema**, **Siffror** (dagar, sidor, scener klara, rolldagar per roll – räknat ur
   bockarna), **Restscener**, **Strukna scener**, **Sidöversikt**.

### 12. Utseendet

Kopiera `stil.css` ur mallen. Bygger du ändå för hand, är det här punkterna man gör fel:

```css
:root{ --ink:#17150F; --paper:#FAF7EF; --gold:#E6B31E;
       --grey:#6B665C; --line:#E4DFD2; --alert:#FFF4D6; }
```

- **Navigeringen är ljus** (`#EDE8DC`) med guldiga knappar. Bara sidhuvudet under är
  mörkt, med guldfärgad produktionsrad.
- **Tidslinjen är guld:** 4 px guldlinje, mörka prickar med guldring, och **banden är
  guldfärgade**, inte svarta.
- **Manuset är inte manusformat:** ingen Courier, inga indrag. Rollnamnet är spärrad
  versal med liten guldruta före, repliken har grå vänsterkant.
- **Chips** har etikett, värde och underrad; Samling och Sol är länkar med `↗`.
- **Bockrutan** är 17 px, men med osynlig större tryckyta.
- **Kontaktlistan** är en svart fällbar list med vit kropp och gula telefonknappar.
- **Ändringsmarkeringen är grön** (`#2E9B2E`, ljusgrön botten, grön bricka).
- **Vänsterkanten – tidslinjen. Kopiera de här sex raderna ordagrant:**

```css
.timeline{position:relative;padding-left:20px;}
.timeline::before{content:"";position:absolute;left:6px;top:6px;bottom:6px;
  width:4px;background:var(--gold);border-radius:2px;}
.stop{position:relative;margin-bottom:10px;}
.stop::before{content:"";position:absolute;left:-18px;top:16px;width:12px;height:12px;
  border-radius:50%;background:var(--ink);border:3px solid var(--gold);}
.band{background:var(--gold);color:var(--ink);border-radius:10px;padding:10px 14px;
  font-weight:700;font-size:15px;margin-bottom:10px;position:relative;}
.band::before{content:"";position:absolute;left:-18px;top:14px;width:12px;height:12px;
  border-radius:50%;background:var(--gold);border:3px solid var(--ink);}
```

  Tre detaljer som nästan alltid blir fel när man bygger för hand:

  1. **De två prickarna är inverterade mot varandra.** Scenens prick är mörk med
     guldring (`background:var(--ink);border:3px solid var(--gold)`). Bandets prick är
     guld med mörk ring — tvärtom. Det är så ett band läses som ett avbrott i dagen
     och inte som ännu en scen.
  2. **Prickarna ligger utanför kortet,** på `left:-18px`, och olika högt: scenen
     `top:16px`, bandet `top:14px`, så att båda hamnar mitt för sin första textrad.
  3. **Linjen slutar 6 px in** i båda ändar (`top:6px;bottom:6px`), den går alltså inte
     hela vägen ut. Avståndet mellan korten är 10 px, inte mer.

- **Klockslaget i scenkortet har ingen egen CSS-regel.** `<span class="tid">08:30</span>`
  ärver löptexten, 17 px. Gör den inte guldfärgad, inte Barlow Condensed och inte
  större — då tar den över kortet från scennumret, som är det som ska synas först.
  Raden överst i kortet är `.scard .top{display:flex;align-items:baseline;gap:10px;
  flex-wrap:wrap;}`, och scennumret är den mörka rutan med guld text.

- **Typsnitt – skriv de här två raderna ordagrant, ändra dem inte:**

```css
/* löptext */
font-family:"Barlow",-apple-system,"Segoe UI",Roboto,sans-serif;
/* rubriker, dagnummer, klockslag, scennummer, knappetiketter */
font-family:"Barlow Condensed","Arial Narrow",sans-serif;
```

  **Ladda inte ner typsnittet** – ingen Google Fonts-länk, ingen `@font-face`. Sidan
  ska öppna direkt även med dålig mottagning på inspelningsplatsen. Lägger man in en
  typsnittslänk ser sajten annorlunda ut än de andra dagsbeskeden, och det är nästan
  alltid förklaringen när någon tycker att fonten ser fel ut.

- Brödtext 17 px, radavstånd 1.35. Mobilen först.

### 13. Bygg i den här ordningen

1. Datafilen ur manus och plan.
2. Kontrollräkna rolldagarna mot DOOD:en.
3. Stäm av med beställaren: antal dagar, första och sista dagen, halvdagar, foto-,
   rep- och preppdagar, produktionsbolag, ort, lösenord.
4. Stilen, navigeringen och **en** dagsida helt färdig – med ändra-läge, flyttar och
   bockrutor – och visa den innan du bygger resten.
5. Resten av dagarna, sedan översiktssidorna.
6. Vakten, publicering, kontroll.

### 14. Testa innan du säger att det är klart

- 401 utan inloggning och 200 med – på en dagsida, en översiktssida och en pdf.
- I mobilvy: ändra samlingstid och se att ingressen och bandet följer med.
- Skriv ett lunchställe utan adress; kartan ska dyka upp och inte öppna något.
- Ladda om mitt i en redigering – utkastet ska komma tillbaka.
- Flytta en scen till en annan dag och tillbaka med "(ursprunglig)"; rekvisitan ska
  följa med båda vägarna.
- Kasta om två scener med ▲▼ – klockslagen ska stanna på sina platser.
- Spara en ändring med "Ja, markera" och en med "Nej, ändra tyst" och jämför.
- Öppna en passerad dag: tidigare dagar ska fällas ut, och navigeringen inte hoppa.

### 15. Arbetssätt

- Logga varje ändring i `ANDRINGSLOGG.md`, nyast först: `- datum · vem · vad · varför`.
- Rör aldrig vakten, Netlify-inställningarna eller lösenordet utan att beställaren
  sagt till.
- Allt ligger i förrådet, inte lokalt på en dator.
- Ändras en dag som redan ligger ute: ändra navigeringens knapp, markera ändringen, och
  se över det som följer av datumet – soltider, årstid, väder.
- Skriv på det språk beställaren använder.
- Hittar du fel i den här mallen, eller bygger något som borde ingå: skriv en
  `FEEDBACK.md` i förrådet, så kan nästa produktion få med det.
