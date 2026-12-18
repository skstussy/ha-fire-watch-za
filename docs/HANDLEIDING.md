# Fire Watch ZA · Afrikaanse handleiding

**Weergawe 0.8.1** · [English](MANUAL.md) · [Databronne en lisensies](SOURCES.md)

Fire Watch ZA help jou om satellietwaarnemings, weerstoestande en moontlike rook in Suid-Afrika te monitor. Satelliethitte kan ook deur landbou of nywerhede veroorsaak word. Geen nuwe waarnemings beteken nooit dat ’n brand geblus is nie. Volg amptelike waarskuwings en die instruksies van nooddienste. Moenie vir ’n kennisgewing wag voordat jy op ’n noodgeval reageer nie.

## Nuut in 0.8.1

Die sesuurtoets vereis die korrekte tydstempels. Huidige windverskille bly sigbaar. Ontbrekende lesings onderbreek die wagtyd sonder om ’n negatiewe lesing te skep. Terugspeel volgens ontvangs verberg latere waarnemings. Onvolledige provinsiale vergelykings word weerhou en ou datagapings blokkeer nie nuwe dae nie.

## Nuut in 0.8.0

Werk deur HACS by, herbegin Home Assistant en verfris elke blaaier. Geen nuwe dienssleutel is nodig nie. Die 20 afsonderlike kaarte sluit nou rookbewyse, ’n blootstellingstydlyn, belynde waarnemings en ’n herstelsentrum in.

### Lees die rookbewyse

Kies **Hersien bewyse**. Die sesuurbeoordeling vergelyk elke geskikte satellietpixel afsonderlik. Onvoldoende data beteken dat ’n vereiste bron of meting ontbreek. Beperkte steun beteken twee opeenvolgende ure van oppervlakbelyning. Matige steun vereis bykomende ooreenstemming op dieselfde hoër vlak. Sterk steun vereis ook huidige belyning, ’n verhoogde plaaslike buite-PM2.5-lesing en ’n streeksvoorspelling wat die ingestelde grens bereik. Teenstrydige wind word aangedui. Deeltjies kan ander bronne hê. Geen graad bevestig ’n brand, rookblootstelling of die einde van ’n brand nie.

Skuif op die 48-uur-tydlyn om PM2.5, PM10, wind en menghoogte te vergelyk. Pyle wys windaf. Die tweede dag is ’n baie onsekere beplanningscenario. Vergelyk vorige metings, tussenliggende plekke en veranderings in oorvleuelende voorspellingsure. Die ventilasie-aanwyser is slegs ’n benadering. Geen rookpluim of aankomstyd word voorspel nie.

### Kaart en geskiedenis

Kies **Datalae** om digtheid, vertroue, windlesings, plaaslike sensors en gapings te ondersoek. Kies **Meet** en tik twee punte vir afstand en peiling. Sleep afdelings of gebruik die pyltjies. Stoor tot agt uitlegte per plek in hierdie blaaier en dra uitlegte met JSON oor. Die muurskerm kan tussen eiendomme wissel en op nuwe waarskuwings fokus.

Kies afsonderlike waarnemings- en ontvangsklokke, stel elke spoed in of koppel die tydwysers. Onderbreek by gebeure, voeg notas by en voer ’n sessie uit. Die ondersoekruimte wys ’n tydlyn, verwante besluite, beskikbare toestande en ontbrekende bewyse. Koppel ondersoeke of laai ’n drukbare HTML-verslag af. Beskerm uitvoerlêers wat liggings en lesings bevat.

Provinsiale tellings vergelyk satellietpixels oor dae, weke en maande. Volledige plaaslike SAST-dae vereis geldige monitering in al 24 uur. ’n Ongewone toename verg minstens vyf vroeëre pixels en ’n verdubbeling. Herhaalde oorgange en wolke kan vergelykings beïnvloed.

### Reëls en herstel

Die radius bly verpligtend. Kies EN of OF vir bykomende wind- en deeltjievoorwaardes. Vereis desgewenst wind en afstand vir dieselfde waarneming. Kies die duur en wagtyd vir elke reël. Simuleer, dupliseer of onderbreek dit. Uurlikse geskiedenis kan kort veranderings mis. Groepering van herhaalde oorgange en herkontrole van oorspronklike hitte ná stil ure is opsioneel.

Daar is 75 visuele snellers en tot elf bykomende sensors. Die herstelsentrum toon reaksietye, publikasie-ouderdom, winddekking, mislukkings en beraamde kapasiteit. Kontroleer eenhede, toestemmings en verbindings voordat jy die indeks herbou. Die ontpersoonlikte aflaai laat koördinate, notas en foonname uit. Sien die [Engelse handleiding](MANUAL.md#using-v080) vir presiese drempels.

## Nuut in 0.7.1

Die herstelwerk dek oorvleuelende stil ure en sluimering, herinneringstye, oorspronklike waarnemings ná stil ure, hoë binnenshuise vlakke ná ’n onderbreking, bergingsgrense en vervalde vergelykingsdatums.

## Nuut in 0.7.0

Kies **Dag 1** of **Dag 2** en dan ’n uur. Die 48 uur begin by die huidige uur in SAST. Dag twee is baie onseker en slegs vir beplanning. Die gewone rookpassing dek steeds ses uur. Geen aanwyser bevestig blootstelling, brandverspreiding of die einde van ’n brand nie.

**Windkorridor** vergelyk die 10 m-wind by jou eiendom met beskikbare voorspellings by ander gestoorde plekke tussen die eiendom en die hittewaarneming. Die middelste 80% van die lyn tel. Die maksimum sywaartse afstand is 20% van die lengte, hoogstens 2 km. Pyle wys windaf. Modelle kan dieselfde sel gebruik. Geen ekstra navrae word gedoen nie. ’n Leë waarde beteken die meting ontbreek. Menghoogte maal windsnelheid in m/s gee ’n benaderde ventilasie-aanwyser.

**Voorspellingsakkuraatheid** vergelyk ’n raming van vyf tot ses uur tevore met een vars buite-PM2.5- of stasielesing per uur. Die gemiddelde absolute fout dek hoogstens sewe dae. **Kamerneigings** wys tyd bo of onder die binnenshuise grens. ’n Gaping langer as 30 minute begin die telling oor.

**Pas paneel aan** verander die kleurskema, volgorde en grootte van afdelings of versteek dit in dié blaaier. Gebruik die onderste kieslys of vee sywaarts op ’n foon. Vergelyk eiendomme op een skerm. Die volskermkaart het ’n opvoubare paneel. In die geskiedenis kan jy twee datums kies, elke tydwyser afsonderlik skuif, die wysers koppel en ses vergelykings plaaslik stoor. Die rou data moet steeds beskikbaar wees.

**Bewysversamelings** laat administrateurs oorgange verdeel, saamvoeg, klassifiseer en argiveer. Kopieë verander geen outomatiese waarskuwings nie. Vergelyk week- en seisoentellings asook die provinsiale rangorde teenoor die vorige 24 uur. Onvolledige tydperke en herhaalde waarnemings beïnvloed tellings.

**Simuleer reël** toets die afstand, wind en PM2.5 teen uurlikse geskiedenis sonder om boodskappe te stuur. Kies die herinnering waarop die rugsteuntoestel moet reageer, of skakel dit af. Die besluitgeskiedenis wys waarom boodskappe gestuur, uitgestel of teruggehou is. Diensaanvaarding bewys geen ontvangs nie. Gebruik **Stelseltoets** om stoorplek, sensors en instellings na te gaan, die indeks te herbou of plaaslike voorspellingsvergelykings te herstel.

Die tien nuwe snellers dek ’n vlak menglaag, skerp windverandering, hoër ventilasie, windbelyning op dag twee, groot PM2.5- en windrigtingfoute, volgehoue hoë en herstellende binnenshuise vlakke, kamerverskille en hitte op ’n ongewone uur. Dit is plaaslike aanduidings. Raadpleeg die [Engelse tabel](MANUAL.md#audit-notifications-and-maintain-the-installation) vir presiese drempels.

## Nuut in 0.6.1

’n Nuwe deeltjiesensor begin met ’n nuwe verwysingspunt. Die paneel gee nuwe satellietpare voorkeur. Herinnerings behou die toepaslike bewyse. Stilmaak op die kaart behou ander boodskappe en reëls word ná stiltetyd weer nagegaan.

## Nuut in 0.6.0

Maak eers ’n rugsteun. Werk deur HACS by, herbegin Home Assistant en herlaai die paneel op elke toestel. Bestaande plekke en geskiedenis bly behoue. Nuwe opsies vereis geen betaalde diens nie.

### Wind en luggehalte

Kies ’n uur op die strook en wissel tussen 10, 80 en 180 m. Die kompas wys waar die wind vandaan kom. Die bewegende punte dui die windrigting by die eiendom aan. Die sektor en merkers kan moontlike belyning aandui. Dit is geen waarneming van rook of voorspelling van brandverspreiding nie. ’n Vroeër of langer tydperk van minstens ’n uur vir dieselfde waarneming kan ’n kennisgewing veroorsaak. Die sesuurreël vir moontlike rook bly apart van die 48-uur-oorsig.

Vergelyk PM2.5 binne en buite, PM10 en die gemiddelde oor 15 minute, een uur en ses uur. Die getal langs die gemiddelde wys hoeveel lesings beskikbaar was. Kies opsioneel ’n lugsuiweraar om veranderinge in binnenshuise lesings tydens gebruik te monitor. ’n Daling bewys geen oorsaak nie.

### Ondersoeke en terugspeel

Die ondersoekregister hou tot 100 groepe per plek binne die bewaartyd. Kies ’n groep om die naam, boekmerk, waarnemings, naaste afstand en verslag te sien. Twee verskillende satelliete se waarnemings binne die gekose afstand en tyd kan ooreenstem. Dit bevestig geen brand nie. Stilte beteken geen onlangse waarneming nie. Onderbrekings word apart aangedui.

Kies **Kaartinstellings** vir die ouderdom en sekerheid van waarnemings, kleure, deursigtigheid en hoogte. Stoor tot agt voorkeure per plek. Die alternatiewe kleurpalet en minder beweging is ook in die visuele redigeerder beskikbaar. In Geskiedenis kan jy inzoem, ’n tydstip of besluit kies, ses sessies bewaar en ’n afsonderlike HTML-lêer aflaai vir gebruik sonder internet. Beskerm die lêer omdat dit koördinate bevat.

Klassifiseer herhalende bronne volgens jou eie kennis. ’n Tydelike uitsluiting in ’n benoemde gebied geld vir bekende selle met ’n FRP-verwysing. Nuwe selle, hoë sekerheid of groter FRP kan die uitsluiting omseil. Ander filters geld steeds.

### Kennisgewings en profiele

Kombineer afstand, belyning op verskeie hoogtes en die plaaslike PM2.5-drempel. Kies ’n foon en ’n herinnering. Die voorskou tel oorgange uit gestoorde uurlesings. Die eerste lesing stel die verwysingspunt. Toets elke foon of simuleer die stiltetyd en herinnerings. Aanvaarding deur die diens waarborg geen ontvangs nie. Groepering van verwante boodskappe is opsioneel.

Onder Plekke kan jy ’n profiel met ’n radius, wagtyd en sensitiwiteit kies. Tydelike modusse verval vanself. Hulle verander nie die verskaffers se opdateringstye nie. Gebruik Hulp om huishoudelike planne, toerusting, troeteldiere, vee, toegang en kontakbesonderhede in die huidige blaaier te bewaar. Laai ’n privaat afskrif vir vanlyn gebruik af. Gedeelde toestelle kan persoonlike inligting blootstel.

Onder Bronne wys die tydlyn suksesvolle en mislukte kontroles. ’n Leë tydperk kan normaal wees tussen versoeke. Verlaging van die ryperk kan ou rekords permanent verwyder. Die paneel beperk leestoegang per plek volgens die gebruiker se toestemmings vir die betrokke sensors. Slegs administrateurs kan instellings op die paneel verander.

## Funksies van 0.5.0 en 0.5.1

Herbegin Home Assistant en herlaai die paneel op elke toestel. Die volgende geskeduleerde opdatering kan nuwe weervelde invul. Ouer opnames kan gapings hê.

**Rook en luggehalte.** Vergelyk die wind op 10, 80 en 180 m. Vir belyning op verskeie hoogtes moet die oppervlakwind en minstens een hoër vlak vir dieselfde twee ure ooreenstem. Die wind moet binne 30° van die rigting van die hittewaarneming wees en minstens 5 km/h waai. Teenstrydige wind en ontbrekende data word apart aangedui. Dit voorspel geen rookdigtheid of aankomstyd nie. Kies plaaslike PM10- en PM2.5-sensors en tot twee ekstra kamers. Vergelyk die jongste lesing en die afgelope uur se gemiddelde met die streeksvoorspelling. Die bron van deeltjies bly onbekend.

**Geskiedenis.** Volg ’n groep, spring na ’n plaaslike tyd of besluit en vergelyk twee datums op dieselfde tyd. Kleur die merkers volgens ouderdom of verander hul grootte volgens FRP. ’n Pixel se oppervlakte is benaderd. Die kaart gebruik die gestoorde uurlikse grense waar beskikbaar. Administrateurs kan notas byvoeg. Hou verslae met koördinate privaat. Die kalender tel individuele waarnemings. ’n Leë dag kan ontbrekende data beteken.

**Paneel en beheer.** Kies die volledige paneel of 20 afsonderlike kaarte. Die muurskerm kan elke 45 sekondes wissel. Op die Home Assistant-toestel kan jy die radius, wagtyd, deeltjiedrempel, sensitiwiteit en kennisgewings verander. Kies ekstra stil ure en ’n rugsteunfoon per toestel. Stel een tot drie herinnerings en ’n vervaltyd van 60 tot 240 minute in. Oggend- en aandverslae kan tot weeksdae of veranderings beperk word.

**Gereedheid.** Soek ’n munisipaliteit onder Hulp. Stoor die kontrolelys, persoonlike kontakte, bymekaarkomplek en volgende toetsdatum in die plaaslike blaaier. Druk ’n afskrif vir vanlyn gebruik. Die laaste volledige kontrole onder Bronne kan verouderd wees. Ontkoppelde skerms ontvang geen nuwe lesings nie.

## Installeer en werk by

1. Gebruik Home Assistant Core 2026.12 of nuwer. Voeg [hierdie bewaarplek](https://github.com/skstussy/ha-fire-watch-za) by HACS as ’n pasgemaakte integrasie. Installeer Fire Watch ZA. Vir ’n handmatige installasie, kopieer die gids `custom_components/ha_fire_watch_za` uit die ZIP na die ooreenstemmende gids onder jou Home Assistant-opstelling.
2. Herbegin Home Assistant. Kies **Instellings → Toestelle en dienste → Voeg integrasie by**. Soek Fire Watch ZA en kies jou plek. Geen YAML of verpligte API-sleutel is nodig nie.
3. Herlaai die blaaier of Companion App. Voeg die Fire Watch ZA-kaart in die visuele redigeerder by. Kies jou verstekplek, tydperk, uitleg en lae. Kies **AF** op die paneel of Afrikaans in die redigeerder. Kies die taal vir foonkennisgewings afsonderlik per plek.
4. Vir ’n opdatering vanaf 0.3.0, behou die bestaande inskrywing en herbegin. Maak vooraf ’n rugsteun. Die entiteits-ID’s en oorspronklike snellers bly behoue. Wanneer jy die punt skuif, word plekgebonde geskiedenis herstel na die begintoestand. ’n Kleiner radius kan grense buite die sirkel verwyder.

## Beheersentrum

Kies die beheersentrum vir ’n groot skerm, die mobiele uitleg vir jou foon of die muurpaneel vir ’n tablet. Hoë kontras en die opsie om die kaartaansig op die toestel te onthou is beskikbaar. Die tyd van die laaste besoek word plaaslik in die blaaier gestoor. Vee die werfdata uit om die plaaslike voorkeure te verwyder.

Oranje merkers toon hittewaarnemings en blou merkers dui geskiedenis aan. Pers op die windstrook dui moontlike rook aan. Grys en strepies dui ontbrekende data aan. Tik ’n groep om in te zoem en kies ’n merker vir die tyd, afstand, rigting, sekerheid en satelliet. Kaartlae beïnvloed die vertoning. Die aanlyn straatkaart en eksterne skakels deel versoeke met die betrokke verskaffers.

**Bronne** wys wanneer data aangevra, nagegaan en ontvang is. ’n Suksesvolle kontrole waarborg geen satellietdekking van jou eiendom nie. Wolke, die tyd tussen satellietoorgange en publikasievertragings kan aktiwiteit verberg. Kyk onder **Hulp** vir noodnommers en maak seker dat dit die regte munisipaliteit is.

## Plekke en grense

Stel hoogstens 12 plekke op. Kies die radius, een of twee kleiner afstandsringe en die wagtyd. Elke ring het standaard sy eie wagtyd. ’n Nuwe waarneming nader aan jou bewys geen brandbeweging nie.

Onder **Monitor** kan jy ’n eiendomsgrens met 3–64 punte binne die sirkel teken of ’n eenvoudige geslote GeoJSON-veelhoek invoer. Gebruik lengtegraad voor breedtegraad. Voer jou grens uit voordat jy dit vervang. Vir tot agt bykomende gebiede kies ’n naam, kleur, buffersone van 0–10 km en die snelleropsie. Hergebruik van die naam vervang die grens. Kies die ooreenstemmende foonwaarskuwing in die instellings.

**Aktiwiteit** groepeer nabygeleë waarnemings. ’n Groep kan verskeie bronne bevat. Herhalende hittepunte is roosterselle van 0,01° met waarnemings op minstens drie plaaslike datums. Jy kan ’n sel benoem en gewone herhalings vir 1, 6 of 24 uur demp. Hoë sekerheid en ’n nuwe FRP-piek omseil dié demping. Die afsonderlike demping van 1 km geld steeds. Nuwe brande kan dieselfde sel deel. Hersien die gedempte gebiede gereeld.

## Weer, rook en deeltjies

Aktiveer die opsionele Open-Meteo-voorspellings vir persoonlike gebruik. Koördinate word tot twee desimale afgerond en aan die diens gestuur. Stel die temperatuur-, humiditeit- en rukwinddrempels in. Al drie moet in dieselfde uur bereik word. Kyk ook na die [SAWS-brandgevaarindeks](https://www.weathersa.co.za/forecast/FireIndex). GWIS en persoonlike drempels verskaf geen amptelike SAWS-klassifikasie nie.

Kies plaaslike sensors vir wind en rukwinde in km/h, m/s, mph of knope, windrigting vanaf noord in grade, temperatuur in °C of °F, humiditeit in persent en reënvaltempo in mm/h. Lesings ouer as 30 minute verval. Die voorspelling bly apart beskikbaar. Die windverskil word aangedui wanneer albei snelhede minstens 5 km/h is en die rigtings met meer as 45° verskil.

**Rook** wys moontlike tydperke oor 24 uur. Die waarskuwings gebruik die volgende ses uur. Onlangse hitte binne 0,5–25 km en die gekose radius moet vir twee opeenvolgende voorspelde ure binne 30° met die wind ooreenstem teen minstens 5 km/h. ’n Plaaslike windpassing kan afsonderlik ’n sneller aktiveer. Die skatting voorspel geen rookaankomstyd of brandverspreiding nie. Kies verskillende PM2.5-sensors binne en buite. Deeltjies kan baie bronne hê.

## Kennisgewings en terugspeel

Kies fone en waarskuwings per plek. Gebruik **Waarskuwings** om alle gekose gebeurtenisse, slegs sones en rook, of geen gewone boodskappe per toestel te kies. ’n Toetsboodskap gaan steeds na die ingestelde fone. Stel die paneelpad, stiltetyd in Suid-Afrikaanse tyd, oggendverslag en herinnering in. ’n Aanvaarde versoek waarborg geen aflewering op ’n foon nie.

Erkenning op ’n foon kanselleer daardie toestel se herinnering. Met gedeelde erkenning word die ander fone se herinnerings vir dieselfde rekord ook gekanselleer. Erkenning op die paneel kanselleer alle herinnerings vir die rekord. Die sluimeropsie onderbreek direkte boodskappe vir die plek. Outomatiserings bly onafhanklik. Kies Fire Watch ZA in die visuele outomatiseringsredigeerder. Daar is 75 snellers, insluitend ’n ontbrekende stasielesing, windverskil, plaaslike windbelyning, vinnige deeltjiestyging, hitte in ’n benoemde gebied en ’n naderende rooktydperk.

Kies ’n besluit en speel dit weer af. Wissel tussen satelliettyd en eerste plaaslike ontvangs. Die besluitrekord toon die beskikbare reëls en voorspelling tydens die besluit. Ouer gebeure het geen terugwerkende rekord nie. Boekmerke geniet voorkeur binne die perk van 200 besluite en die bewaartyd. Vergelyk datums op gekoppelde kaarte en voer die uurlikse waardes as JSON uit.

Die standaardbewaring is sewe dae. Kies 14, 30, 60 of 90 dae vir langer terugspeel, of skakel dit af vir 24 uur. Die perk is 75 000 waarnemings vir tot 30 dae en tot 250 000 (standaard 150 000) vir langer tydperke. Beskadigde dae word afgesonder. Die opsionele daaglikse tellings strek tot 90 dae of tot 365 dae met die jaaropsie. Beskerm uitvoerlêers en rugsteune wat jou ligging en sensorlesings bevat.

**Oefening** bied ses denkbeeldige voorbeelde. Die oefening stuur geen boodskappe en aktiveer geen outomatiserings nie. Werklike monitering gaan onafhanklik voort.
