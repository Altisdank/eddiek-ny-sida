# Eddie K-temat: lägg in hela sajten i Shopify

`eddiek-tema.zip` är ett komplett Shopify-tema. Hela butiken får designen: startsida, produktsidor, kollektioner, varukorg, sök, 404, kundkonto och lösenordssida. Produkter, varukorg och kassa kommer från Shopify som vanligt.

## Installation (ca 5 minuter)

1. Ladda ner `eddiek-tema.zip` från repot (klicka på filen → **Download raw file**). Packa inte upp den.
2. Shopify-admin → **Onlinebutik → Teman**.
3. Under *Temabibliotek*: **Lägg till tema → Ladda upp zip-fil** → välj `eddiek-tema.zip`.
4. Temat hamnar i biblioteket, inte live. Klicka **⋯ → Förhandsgranska** och klicka runt: startsida, en produkt, lägg i varukorgen, gå till kassan.
5. **Anpassa** för att ändra texter, bilder, menyer och produkter (se nedan).
6. När allt ser rätt ut: **Publicera**. Det gamla temat ligger kvar i biblioteket och kan slås på igen med ett klick.

## Det här ser du direkt efter uppladdning

- Hero-bilden, EDK-loggan, LYSSNA-klippet och de suddiga Jakten på Kinesen-designerna visas automatiskt (de ligger i temat eller i butikens filer).
- Produktgriden visar butikens produkter. Limited-sektionen hittar automatiskt produkten som heter något med "canvas".
- Menyn i sidhuvudet är butikens *main-menu* och sidfoten *footer* (ändras under **Onlinebutik → Navigering**).

## Bra att ställa in i Anpassa

- **Temainställningar → Sociala medier**: länkar till Instagram, YouTube och TikTok (visas i sidfoten).
- **Temainställningar → Logga och ikon**: egen logga och favicon om du vill byta.
- **Startsidan** består av tre sektioner: *Eddie K – hero*, *Eddie K – nästa drop* och *Eddie K – shop*. Alla texter, bilder, video, kollektion och limited-produkt går att byta där. Dölj *nästa drop* när kollektionen släpps.
- **Produktsidan**: de utfällbara rutorna (Leverans, Material och skötsel) är block som går att ändra, ta bort eller lägga till.

## Innan du publicerar

- Kolla texterna om leverans, retur och betalning så att de stämmer med era villkor.
- Titel och metabeskrivning: **Onlinebutik → Inställningar**.
- Har butiken appar som lägger in egna block (recensioner, Klarna-meddelanden), lägg till dem via **Anpassa → Lägg till block/sektion → Appar**.

## Filer i repot

- `eddiek-tema.zip` – temat, färdigt att ladda upp.
- `theme/` – samma tema uppackat, för den som vill redigera koden.
- `index.html` + `assets/` – den fristående förhandsvisningen av startsidan.
- `sections/eddiek-home.liquid` – den gamla enkelsektionen (v2) för den som hellre klistrar in i ett befintligt tema.
