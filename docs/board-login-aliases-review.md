# Bestuursleden: tweede inlognaam — 30 november 2026

## Uitvoering en status
- Basiscommit: `fe0bdbaf`. Werkstand was schoon bij aanvang.
- Databankfuncties toegepast via migraties `0099_board_direct_login_aliases.sql` en `0100_board_alias_null_membership_guard.sql`.
- Geen account, rol, contact, profiel, sessie, factor, wachtwoord of actieve alias gewijzigd; geen mails/codeaanvragen/verzendingen.
- Huub: behouden `huub@coffeeshopbond.nl`, extra `huub@splif.nl`; eenduidige contactrij lid 4 en gepinde bestaande identiteit gecontroleerd. Status: klaar voor **Direct koppelen**.
- Tim: behouden `timdewilde87@gmail.com`, lid 37, rol user; extra `tim@coffeeshopbond.nl`. Status: klaar voor **Direct koppelen**, geen roltoekenning.
- Joachim: bestaande actieve alias `joachim@coffeeshopbond.nl` bij persoonlijk account bevestigd; geen mutatieknop/aanroep toegestaan.
- Simone: geen ondubbelzinnig tweede adres in bestuurs-/contactbron; overgeslagen.
- Bernard, Dorine en Stef: primaire bestuurlijke accounts behouden, maar de tweede adressen zijn nog primaire adressen van aparte ledenaccounts. Geen koppeling/consolidatie uitgevoerd.

## Concrete consolidatieblokkade
De bestaande Joachim-procedure is expliciet éénpersoonsgebonden: zij verhuist alleen bepaalde notulen-/projecttoewijzingen en bevat een specifieke rolbeslissing. Ze is geen algemene, verliesvrije conversie voor deze paren.

De ledenaccounts hebben eigen ledenprofielen: Bernard lid 8, Dorine lid 21, Stef lid 14. Hun bestuurlijke accounts hebben adminrechten en eigen taak-/bestuursnotulentoewijzingen; ledenprofielen staan niet op die bestuurlijke identiteiten. Dorines ledenaccount heeft 2 sessies/2 niet-ingetrokken refresh tokens, Stefs 4/4. Bernard heeft geen sessies/refresh tokens maar wel een afzonderlijke enquêtevoltooiing; Stef eveneens. De bestuurlijke accounts hebben respectievelijk 7/1/0 sessies. Deze aantallen zijn read-only waarnemingen, geen bewijs dat elke sessie nog actief wordt gebruikt.

Geen native geverifieerde MFA-factoren of opgeslagen passkeys gevonden voor de zes accounts; dit bewijst niet dat de bestaande mail-MFA-/biometrieketen afwezig is. Er is niets gereset of overgedragen. Het houden van het bestuurlijke UUID beschermt bestaande credentials, maar profiel-/zakelijke koppelingen, historische enquête-eigendom, sessieintrekking, revocatie van oude API-rechten en volledige rollback moeten gezamenlijk worden afgehandeld voordat een conversie veilig is. Daarom blijft de knop voor deze drie paren afwezig; een ruwe e-mail- of profieloverschrijving is niet uitgevoerd.

## Veiligheidsgrenzen
- Namen worden uit actuele `board_members` gelezen; uitsluitend type `bestuurslid`, geen secretariaat/aspirant.
- Voor ieder uitvoerbaar paar: gepinde UUID/primair adres plus eenduidige contactrij uit samengevoegde `members_data`/`member_edits`; ontbrekende/null ledenbinding blokkeert.
- Server verifieert de bestaande sessie en `user_roles` via caller-client voordat de serviceclient wordt geladen. Input accepteert alleen een bestuurs-ID, nooit een actor of vrij gekozen e-mail.
- Service-only functies controleren admin opnieuw, locken de voorwaarden en controleren primaire/aliasconflicten. Pending codes vervallen; vastlegging is admin-toewijzing, niet fictieve mailboxverificatie.
- Eén bestaande UUID; geen rechtenwijziging. Alleen aliasrij en audit bij een echte beheerklik. Herroepen via bestaande aliasbediening; herstel/OTP/registratie blijven de bestaande aliasblokkades volgen.

## Verificatie
- Tijdelijke PostgreSQL, geen productie-fixtures: 19 positieve SQL-asserties plus expliciete niet-admin-, duplicaat- en Joachim-weigering; link, herhaling, intrekken, NULL-lidkoppeling, contactconflict, niet-bevestigd account, aliasconflict en behoud van Auth/rollen/profielen.
- 9 bestaande wachtwoord-/aliaslogintests geslaagd; 6 nieuwe schermtests voor knop, uitsluitend bestuurs-ID, conflictweigering en statusreadback.
- Schermtests zonder defecte optionele canvasmodule via tijdelijke testpreload; applicatie/dependencies niet veranderd.
- Automatische previewbouw geslaagd.
- Productiereadback: nieuwe actieve aliases **0**; Joachim actief; beide nieuwe functies niet uitvoerbaar door anon/authenticated, wel service_role.
- De eigen bestaande beheerderssessie is niet beschikbaar. Geen vervangende/synthetische productieaccount of sessie aangemaakt; geen echte wachtwoord-/MFA-login of ingelogde productiekoppeling geclaimd.
- Geen ander projectwerk gewijzigd; publicatie is de volledige bestaande portaalversie plus deze wijziging. Geen selectieve publicatieclaim.
- Publicatie vanaf `08a22267` aangevraagd voor https://leden.coffeeshopbond.nl; afronding niet bevestigd. Laatste DB-scan uitgevoerd na commit: uitsluitend 3 bestaande informatieve opslagbevindingen; niets daarvan aangepast.