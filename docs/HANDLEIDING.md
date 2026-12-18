# Fire Watch ZA · Afrikaanse handleiding

**Weergawe 0.6.0** · [English](MANUAL.md) · [Databronne en lisensies](SOURCES.md)

Fire Watch ZA help jou om satellietwaarnemings, weerstoestande en moontlike rook in Suid-Afrika te monitor. Satelliethitte kan ook deur landbou of nywerhede veroorsaak word. Geen nuwe waarnemings beteken nooit dat ’n brand geblus is nie. Volg amptelike waarskuwings en die instruksies van nooddienste. Moenie vir ’n kennisgewing wag voordat jy op ’n noodgeval reageer nie.

## Nuut in 0.6.0

Herbegin Home Assistant en herlaai die paneel op elke toestel. Die volgende geskeduleerde opdatering kan nuwe weervelde invul. Ouer opnames kan gapings hê.

**Rook en luggehalte.** Vergelyk die wind op 10, 80 en 180 m. Vir belyning op verskeie hoogtes moet die oppervlakwind en minstens een hoër vlak vir dieselfde twee ure ooreenstem. Die wind moet binne 30° van die rigting van die hittewaarneming wees en minstens 5 km/h waai. Teenstrydige wind en ontbrekende data word apart aangedui. Dit voorspel geen rookdigtheid of aankomstyd nie. Kies plaaslike PM10- en PM2.5-sensors en tot twee ekstra kamers. Vergelyk die jongste lesing en die afgelope uur se gemiddelde met die streeksvoorspelling. Die bron van deeltjies bly onbekend.

**Geskiedenis.** Volg ’n groep, spring na ’n plaaslike tyd of besluit en vergelyk twee datums op dieselfde tyd. Kleur die merkers volgens ouderdom of verander hul grootte volgens FRP. ’n Pixel se oppervlakte is benaderd. Die kaart gebruik die gestoorde uurlikse grense waar beskikbaar. Administrateurs kan notas byvoeg. Hou verslae met koördinate privaat. Die kalender tel individuele waarnemings. ’n Leë dag kan ontbrekende data beteken.

**Paneel en beheer.** Kies die volledige paneel of sewe afsonderlike kaarte. Die muurskerm kan elke 45 sekondes wissel. Op die Home Assistant-toestel kan jy die radius, wagtyd, deeltjiedrempel, sensitiwiteit en kennisgewings verander. Kies ekstra stil ure en ’n rugsteunfoon per toestel. Stel een tot drie herinnerings en ’n vervaltyd van 60 tot 240 minute in. Oggend- en aandverslae kan tot weeksdae of veranderings beperk word.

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

Erkenning op ’n foon kanselleer daardie toestel se herinnering. Met gedeelde erkenning word die ander fone se herinnerings vir dieselfde rekord ook gekanselleer. Erkenning op die paneel kanselleer alle herinnerings vir die rekord. Die sluimeropsie onderbreek direkte boodskappe vir die plek. Outomatiserings bly onafhanklik. Kies Fire Watch ZA in die visuele outomatiseringsredigeerder. Daar is 38 snellers, insluitend ’n ontbrekende stasielesing, windverskil, plaaslike windbelyning, vinnige deeltjiestyging, hitte in ’n benoemde gebied en ’n naderende rooktydperk.

Kies ’n besluit en speel dit weer af. Wissel tussen satelliettyd en eerste plaaslike ontvangs. Die besluitrekord toon die beskikbare reëls en voorspelling tydens die besluit. Ouer gebeure het geen terugwerkende rekord nie. Boekmerke geniet voorkeur binne die perk van 200 besluite en die bewaartyd. Vergelyk datums op gekoppelde kaarte en voer die uurlikse waardes as JSON uit.

Die standaardbewaring is sewe dae. Kies 14, 30, 60 of 90 dae vir langer terugspeel, of skakel dit af vir 24 uur. Die perk is 75 000 waarnemings vir tot 30 dae en 150 000 vir langer tydperke. Beskadigde dae word afgesonder. Die opsionele daaglikse tellings strek tot 90 dae of tot 365 dae met die jaaropsie. Beskerm uitvoerlêers en rugsteune wat jou ligging en sensorlesings bevat.

**Oefening** bied ses denkbeeldige voorbeelde. Die oefening stuur geen boodskappe en aktiveer geen outomatiserings nie. Werklike monitering gaan onafhanklik voort.
