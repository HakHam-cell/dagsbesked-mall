# Uppdatering till en dagsbeskedsajt som redan är byggd

Läs det här **i stället för** `NYTT-PROJEKT.md` eller `DAGSBESKED-FRAN-BORJAN.md` om
sajten redan finns och fungerar. De två filerna är byggbeskrivningar från noll och ska
inte köras mot en färdig sajt.

Det här är två rättelser som gör att sajten ser likadan ut som de andra dagsbeskeden.
**Ändra ingenting annat.** Rör inte innehåll, dagar, scener, rekvisita, navigering
eller skript. Om något nedan redan stämmer, lämna det som det är.

---

## 1. Typsnittet

Sök i stilmallen och i dagsidorna efter `googleapis`, `gstatic` och `@font-face`.

**Finns det en typsnittslänk: ta bort den.** Sajten ska inte ladda ner något typsnitt.
Den ska öppna direkt även när mottagningen är dålig på inspelningsplatsen, och ett
typsnitt som kommer efterkälken får sidan att hoppa.

Dessa två rader ska stå ordagrant, och inga andra `font-family`-värden ska finnas:

```css
/* löptext (body) */
font-family:"Barlow",-apple-system,"Segoe UI",Roboto,sans-serif;

/* rubriker, dagnummer, klockslag i band, scennummer, knappetiketter */
font-family:"Barlow Condensed","Arial Narrow",sans-serif;
```

Barlow laddas alltså aldrig. På en telefon utan Barlow blir löptexten systemtypsnittet
och rubrikerna Arial Narrow — det är så det ska se ut.

## 2. Tidslinjen i vänsterkanten

De här sex reglerna ska stå exakt så här:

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

Tre saker att kontrollera särskilt:

1. **Prickarna är inverterade mot varandra.** Scenens prick är mörk med guldring,
   bandets prick är guld med mörk ring. Tvärtom är fel — då läses bandet som ännu en
   scen i stället för som ett avbrott i dagen.
2. **Prickarna ligger på `left:-18px`,** scenens `top:16px` och bandets `top:14px`, så
   att båda hamnar mitt för sin första textrad.
3. **Linjen slutar 6 px in i båda ändar** och avståndet mellan korten är 10 px.

Och: **`.tid` ska inte ha någon egen CSS-regel.** Klockslaget i scenkortet ärver
löptexten i 17 px. Har någon gjort den guldfärgad, fetstilt eller i Barlow Condensed —
ta bort den regeln. Klockslaget ska inte ta över kortet från scennumret.

Färgvariablerna de bygger på:

```css
:root{ --ink:#17150F; --paper:#FAF7EF; --gold:#E6B31E;
       --grey:#6B665C; --line:#E4DFD2; --alert:#FFF4D6; }
```

---

## Till sist

- En commit för de här ändringarna, inget annat i samma.
- Öppna en dagsida i mobilläge efteråt och se att tidslinjen och prickarna ser rätt ut.
- Skriv en rad i projektets ändringslogg om det finns en.

Allt annat i mallen hittar du i `https://github.com/HakHam-cell/dagsbesked-mall`.
