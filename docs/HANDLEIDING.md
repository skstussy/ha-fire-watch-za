# Fire Watch ZA · Afrikaanse handleiding

**Weergawe 2.1.0** · [English](MANUAL.md) · [Databronne en lisensies](SOURCES.md)

## Daaglikse oorsig

Kies **Meer → Daagliks** vir die windkompas, satelliet-hitte, binnenshuise deeltjies, databronne en kaart. Kies **Gevorderd** vir die volledige paneel. Onder **Meer → Noodoorsig** verskyn die jongste verklikkerverslae en ’n skakel na noodkontakte. Die paneel bel niemand nie.

Kies **Lugmonitor** om ’n beskikbare PM2.5-sensor na te gaan. Bevestig die kamer en elke kanaal voordat jy stoor. Vir Tuya moet die kanale in HA beskikbaar wees. Die verwysing verg minstens 24 waargenome ure oor drie datums. Die persentasie toon intervalle met verslae oor hoogstens ses ure. Gehalte en oorsaak bly onseker. Herhaalde oorvleueling met buitedeeltjies en wind bevestig nie rook nie.

Kies **Herstel Home Assistant-voorkoms** onder Stelselstatus om die plaaslike kleuropsies te herstel. Gaan die anonieme diagnostiese voorskou na voordat jy dit plaaslik stoor.

## Stelselstatus

Kies Tuis → Stelselstatus. Gaan die verklikkers, databronne, PM2.5, fone en voorkoms na. Die hersieningsmerk geld vir dié weergawe en ligging in hierdie blaaier. Inisialisering beteken dat die toestand onbekend is. ’n Bestaande alarm bly sigbaar. Vergelyk onveranderde waardes of herhaalde gapings met die toestel. Kies Wys ouer vir meer geskiedenis.

## Gebruik die Home Assistant-tema

Kies **Appearance → Home Assistant** in die kaartredigeerder. Gaan ook **Customize dashboard → Appearance** op die tuisblad na. Die blaaier onthou dié keuse per ligging. Kies **Home Assistant** daar om die aktiewe tema te volg sonder om die uitleg te herstel.

Die agtergrond, kaarte, teks, skeidslyne en knoppies volg die gekose ligte, donker of pasgemaakte kleure. Die kaartbeelde en aktiewe alarms behou hul eie kleure. Ember Dark, Satellite Night en Daylight bly as vaste opsies beskikbaar.

## Weergawe 2.0.0

Kies **Tuis → Lugmonitor** of **Huishouding → Lugmonitor** op jou privaat administrateurpaneel. **Opstelling** bied drie opsies.

* Kies **Geen monitor** vir streekvoorspellings en windbewyse. Dit verander geen instellings nie.
* Kies **Handmatig** om die vertrek, tyd in SAST, PM2.5 en opsioneel PM10 in µg/m³ aan te teken. Geskiedenis moet aan wees. Teken kosmaak, skoonmaak, ’n venster of lugsuiweraar as konteks aan. **Korrigeer** behou die oorspronklike. Die maksimum is 256 inskrywings binne die bewaartyd. Geen handmatige inskrywing stuur ’n waarskuwing nie.
* Vir ’n gekoppelde toestel, gebruik die integrasie se lugmonitoropstelling. Kies bestaande Home Assistant-entiteite uitdruklik. Gebruik afsonderlike sensors binne en buite. ’n Tuya-model kan minder kanale blootstel as wat sy skerm wys. Gaan gedeaktiveerde entiteite na. Die spesifieke toestel moet steeds fisies getoets word.

Kies **Skuif monitor** vir elke handmatige skuif. Die verstek stabiliseringstyd is 30 minute. Daarna gebruik die vertrekmediaan minstens drie en hoogstens twaalf vorige kolmetings in dieselfde vertrek. Hou ’n gekoppelde sensor op een plek. Hersien ou waarskuwings voor koppeling. Gaan eenhede, skermwaardes, verslagtempo, aanskakeling en herkoppeling na voor bevestiging. Temperatuur, humiditeit, CO, CO₂, TVOC en HCHO verskaf slegs konteks. Hou rook- en gasalarms onafhanklik.

Die tydlyn wys 6, 12 of 24 uur. Die soliede lyn is die binnemeting, die stippellyn die streekmodel, die ruite kolmetings, die driehoeke hitteverslae en die pyle windbelyning. Gapings bly oop. Herhaling en A/B gebruik die inligting wat op elke tydstip beskikbaar was. Kies **Binne-PM2.5** om ’n privaat verslag sonder vertrekname of toestelbesonderhede te maak. Hoogstens 288 outomatiese metings uit die afgelope dag word behou. Toerustingvergelykings vereis drie pare van 15 minute met beginvlakke binne 5 µg/m³. Geen vergelyking bewys die oorsaak nie.

Die vyf nuwe snellers vereis bevestiging. Die verstekreël vereis minstens 35 µg/m³ én 10 µg/m³ bo die basislyn vir 15 minute. ’n Terugkeer vereis volgehoue vars metings onder die limiet en hoogstens die helfte van die styging bo die basislyn. Ontbrekende data bewys geen herstel nie. Die stil lugoefening toets styging, windoorvleueling, onderbreking, hervatting en afname sonder boodskappe of gebeure. Kies foonaflewering afsonderlik. Stil ure geld vir direkte aflewering. Die lugreëls vra geen noodklank nie.

## Weergawe 1.9.1

Die integrasie toets die sensortipe, eenheid en tyd van elke meting. Kies elke deeltjiesensor slegs een keer per plek. Vergelykings vereis metings binne vyf minute. ’n Gaping langer as dertig minute begin die tendens van voor af. Hersien PM10 en PM2.5 in die sensortabel. Die eerste uurlikse opname wys die werklike meettyd indien beskikbaar. Kyk na die aantal metings, dekking en ouderdom wanneer ’n gemiddelde min data het.

## Weergawe 1.9.0

Herbegin Home Assistant ná die opdatering en herlaai die paneel. Bestaande plekke en ontvangers bly behoue. Laat die ontvangerlys leeg om foonwaarskuwings af te hou.

- **Huishouding** wys elke verklikker, die laaste verandering, verslae en beskikbare batterywaardes. ’n Aktiewe alarm tydens herbegin stel die beginstaat vas. ’n Verbindingsverlies sluit geen alarm af nie. Die gaskanaal is slegs vir diagnose.
- **Stil oefening** gebruik fiktiewe data sonder klank, boodskappe of outomatiserings. Die QR-kodes wys na openbare klanklêers. Verlaag die volume voor die plaaslike voorskou. ’n Bevestigde foontoets stuur een regte toets en kan op volle volume speel. Toepontvangs en erkenning is afsonderlik en opsioneel. Nie een bewys dat die klank gespeel het nie.
- **Rook** vergelyk windure, stasiemetings en binne- en buite-PM2.5. Speld ’n bron vas om dit op die kaart of in die herhaling te volg. ’n Gaping bewys nie skoon lug nie. Toets wagtye en hersteltye sonder om die regstreekse reël te verander.
- **Herhaling** vergelyk A en B met ’n skuifbalk. Bekyk dekking per bron en filter die tydlyn volgens bewystipe. Slegs administrateurs kan die plaaslike, geredigeerde drukverslag aflaai. Gelyktydige gebeure bewys geen verband nie. Slegs ’n uitdruklike gepubliseerde berig kan bevestig dat ’n brand geblus is.

## Weergawe 1.8.1

Gebruik Tuis om ’n kontrolepunt per gebruiker en plek te stel. Kies ’n verandering vir herhaling of vergelyk twee tye met A en B. Rook wys die wind vir ’n gekose bron. Vergelyk twee reëls sonder kennisgewings. Huishouding wys alarmgeskiedenis, handmatige herinnerings en ’n oefening met fiktiewe inligting. Meer open die ander afdelings. Die nuwe Engelse detailtekste word in die volledige handleiding verduidelik.

## Weergawe 1.7.2

Windure word vir elke bron afsonderlik bereken. Kies 0 om af te skakel of 2 tot 12 uur. Hersien bestaande outomatiserings. Gedeelde skerms wys wanneer data verouder het. Die oefening gebruik slegs fiktiewe antwoorde. Herbegin Home Assistant en verfris die kaart.

Fire Watch ZA help jou om satellietwaarnemings, weerstoestande en moontlike rook in Suid-Afrika te monitor. Satelliethitte kan ook deur landbou of nywerhede veroorsaak word. Geen nuwe waarnemings beteken nooit dat ’n brand geblus is nie. Volg amptelike waarskuwings en die instruksies van nooddienste. Moenie vir ’n kennisgewing wag voordat jy op ’n noodgeval reageer nie.

## Nuut in 1.5.0

**Command Centre 9** wys veranderinge sedert die vorige besoek. Kies **Aa** vir groter teks. Die mobiele kaart se **Inspect** wys die ondersoek en die ouderdom van die waarneming.

Onder **Alerts** wys **Decision inspector** die bewyse en die uitkoms per toestel. Aanvaarding deur Home Assistant bewys nie ontvangs nie. **Run silent drill** gebruik slegs denkbeeldige data sonder kennisgewings of outomatiserings. Vergelyk twee van agt gestoorde weergawes met **Keep A** en **Load B**. **Restore to shadow** skakel die reël se aktiewe roetes af.

**Smoke** vergelyk wind op 10, 80 en 180 m, deeltjies en plaaslike metings. Die verskuiwing van ’n voorspelde drempel voorspel nie rook se aankomstyd nie. **History** wys latere waarnemings. **Air quality** wys ontbrekende of verouderde sensors en gemete tyd bo die grens. **Places** vergelyk dieselfde waarneming by verskillende eiendomme.

Gebruik **Sources → Verify archive** om die twee afskrifte en moontlike herstel te sien. Die kontrole verander geen lêers nie. ’n Gaping beteken nie dat ’n brand geblus is nie. Herbegin Home Assistant en herlaai die kaart ná die opdatering.

## Nuut in 1.4.1

Gelyktydige waarskuwings behou die belangrikste rede eerste. Elke toestel het sy eie wagtyd en skadumodus bly apart. Toetse wys bruikbare minute en gapings. Kamermetings en die argief word teen datagapings en onderbroke skryfwerk beskerm. Herbegin Home Assistant en verfris die paneel.

## Nuut in 1.4.0

Kies Command Centre 8, Everyday of Situation Room in die kaartredigeerder. Die vyf aanwysers open die betrokke bewyse. Kies ’n hittepunt om die wind op 10, 80 of 180 m te vergelyk. Die eerste ses uur kan onlangse hitte gebruik. Die res van die 48 uur wys voorspellings. Die sektor bevestig geen rook, verspreiding of aankomstyd nie.

Vergelyk binne- en buitemetings en die duur van hoë lesings. History bied ’n tydlyn en vier gekoppelde aansigte met afsonderlike zoem. Hersien privaat besonderhede voordat jy die verslag of JSON aflaai. ’n Waarnemingsgaping bevestig nooit dat ’n brand geblus is nie.

Toets reëls met Backtest en Save in shadow mode in Automation Studio 2.0. Skadumodus stuur geen boodskappe nie. Bestaande waarskuwings bly onafhanklik. Direkte kennisgewings vereis uitdruklike keuses. Sources wys betroubaarheid oor sewe en dertig dae. Laat ekstra skyfspasie toe vir ’n plaaslike kopie van die waarnemings. Twaalf opsionele entiteite is by verstek af. Herbegin Home Assistant ná die opdatering en verfris die paneel. [Volledige instruksies](REFERENCE.md#using-v140).

## Nuut in 1.3.1

Die paneel probeer weer terwyl Home Assistant begin. Alle toepaslike gevalle tel vir eskalasie. Voorspellings gebruik verstreke tyd en vergelykings vereis afsonderlike lesings. Onvolledige opnames bly duidelik gemerk.

## Nuut in 1.3.0

Herbegin Home Assistant ná die opdatering en herlaai die paneel. Hou die lys toestelle en gebeure leeg vir stil toetse. Geen nuwe sleutel is nodig nie.

- Kies een van die volgende ses uur om wind op drie hoogtes, moontlike bronne en PM2.5 te vergelyk. Die gekleurde waaiers wys onsekerheid oor windrigting. Hulle voorspel nie brandgrense nie.
- Vergelyk vorige voorspellings met plaaslike buitemetings. Ontbrekende lesings bly onbekend. Veranderinge per vertrek bewys nie dat ’n lugsuiweraar die oorsaak was nie.
- Hersien die tydlyn van ’n geval en laai ’n drukbare verslag af. Name en private notas word by verstek weggelaat. Gaan die verslag na voordat jy dit deel.
- Vergelyk die tyd van waarneming en ontvangs of twee satellietverbygange. Vorige groeperings kan eers ná hierdie opdatering vasgelê word.
- Toets twee reëls sonder om boodskappe te stuur. Administrateurs kan die laaste besluite nagaan. Twaalf bykomende sensors is opsioneel.

[Sien die volledige Engelse handleiding](REFERENCE.md#using-v130).

## Nuut in 1.2.1

Die vensterberekening gebruik alle toepaslike waarnemings. Die toetssentrum merk stiltye. Boekmerke behou hul tydperk waar moontlik.

## Nuut in 1.2.0

Werk die integrasie by, herbegin Home Assistant en herlaai die paneel. Die oorsig wys plaaslike hitte, ontbrekende data en windondersteuning. Kies die kompakte uitleg of skakel krag, ouderdom, wind, eiendom, herhaling en dekking afsonderlik op die kaart aan. Die blaaier onthou jou keuses.

Die gevalverkenner vergelyk tot 64 groepe per geval. Vergelyk slegs dieselfde platform en instrument. Kies ’n tyd vir terugspeel. Die tellings onderskei waarneming van plaaslike ontvangs. Historiese weergapings bly oop. Boekmerke en notas bly in die blaaierprofiel. Die privaat verslag sluit notas in. Verwyder dit op gedeelde toestelle.

Die rookpaneel verg vereenselwigbare wind vir dieselfde pixel en verhoogde voorspelde PM2.5 vir albei opeenvolgende ure. Pyle wys wind op drie hoogtes. Geen rookbron of brandverspreiding word bevestig nie. Die binnenshuise vergelyking beheer geen toestel nie.

Die toetssentrum gebruik gestoorde of denkbeeldige lesings sonder aflewering. Bewaar ses konsepte sonder ontvangers. Drie nuwe snellers dek oorvleueling, ’n volgehoue prioriteitsgeval van 15 minute en hoë binnenshuise deeltjies. Ses nuwe sensors is by verstek af. Raadpleeg die stelselgereedheid vir kapasiteit en die volgende poging na ’n onderbreking. [Volledige besonderhede](REFERENCE.md#using-v120).

## Nuut in 1.1.2

Toets reëls sonder ’n telefoon. Elke reël behou sy eie afstand. Sterk rookbewyse vereis verhoogde streekdeeltjies in albei ure van die betrokke windvenster. Vergelykings gebruik die werklike tyd tot die teikenuur.

## Nuut in 1.1.1

Die volskermkaart vul nou die ruimte bo die tydlyn. Die speelknoppie, spoed en tyd bly sigbaar. Kies **Verlaat volskerm** om die geskiedenis te behou of **Wys huidige** om die terugspeel te stop en na die huidige kaart terug te keer.

## Nuut in 1.1.0

Maak ’n rugsteunkopie, werk die integrasie by, herbegin Home Assistant en verfris die paneel. Jou bestaande instellings bly beskikbaar. Die bykomende 25 sensors is aanvanklik afgeskakel. Kies uit 153 snellers, 26 afsonderlike kaarte en [20 outomatiseringsjablone](REFERENCE.md#using-v120).

### Wind, rook en afspeel

Kies **Rook → Bekyk op kaart**. Vergelyk die wind op 10, 80 of 180 meter en speel die volgende ses uur deur. ’n Breër band wys groter rigtingsverskille tussen hoogtes. Die lengte is slegs vir vertoon. Dit is geen voorspelling van rookafstand, aankomstyd of brandverspreiding nie. ’n Draai van minstens 120° tussen twee ure vereis windsnelhede van minstens 5 km/h in albei ure. Tussenliggende plekke gee afsonderlike lesings waar beskikbaar.

Gebruik die vorige en volgende raam om die verloop van ’n ondersoek te volg. Die vier spore toon hitte, wind, buitedeeltjies en besluite vir die eiendom. Strepe dui ontbrekende lesings aan. Plaaslike ontvangs wys wanneer data die stelsel bereik het. Die agt voorste groepe word uurliks aangeteken vanaf hierdie weergawe. Ouer groeperings kan nie ten volle herskep word nie.

### Eiendomme en binnelug

Vergelyk gedeelde waarnemings in die eiendomsmatriks. Voeg tot 12 munisipaliteite by die plaaslike dophoulys. Vereenvoudigde grense en wisselende dekking beperk vergelykings per 100 km². Etikette vir ’n gebied verander geen waarskuwings nie. Huishoudelike notas is privaat en het geen amptelike status nie.

Kies tot ses PM2.5-sensors, ’n deur- of vensterkontak en ’n waaier of klimaatstoestel. Benoem die vertrekke onder **Luggehalte**. Vergelyk die lesings met die toestand van die toerusting. Die verband bewys geen oorsaak nie. Voorspellings van een, ses en twaalf uur word met plaaslike lesings vergelyk. Min data beperk die waarde van die vergelyking.

### Beheer en kennisgewings

Kies ’n windsektor, kombineer voorwaardes en keer die weergroep met NIE om. Onbekende waardes bly onbekend. Vergelyk die konsep met ’n gestoorde reël. Bykomende eiendomme moet dieselfde ontvangers hê. Groepering oor instrumente geld net vir roetinewaarnemings binne dieselfde groep en tienminuutvak. Toets die werklike fone afsonderlik.

Sleep die afstandspaneel sywaarts om tussen ondersoeke te beweeg. Die privaatheidskerm versteek besonderhede tydelik. Gebruik Home Assistant se toegangsbeheer vir werklike privaatheid. Verslae en kaartbeelde kan die ligging identifiseer. Hou dit privaat.

## Nuut in 1.0.1

Die laaste uur van die rookvenster word weer nagegaan. Laat ontvangste, geargiveerde ondersoeke en groepe buite die eerste 20 word korrek getel. Lesingsgapings onderbreek die suiweraarvergelyking. Die geskiedenis behou tot 4 096 pixels per ondersoek. Onbekende winddata verskyn afsonderlik en kaartbeelde laai onafhanklik.

## Nuut in 1.0.0

Maak eers ’n volledige rugsteunkopie van Home Assistant. Dateer via HACS of die vrystelling se ZIP-lêer op. Herbegin Home Assistant en verfris elke skerm. Die nuwe argief lees die ou geskiedenis en skryf gewysigde dae na afsonderlike lêers voordat die indeks verander. Kyk onder **Instellings → Stelsel → Herstelwerk** vir waarskuwings oor ontbrekende dae en herhaalde bronfoute. Gebruik die rugsteunkopie as jy na ’n ouer weergawe moet terugkeer.

### Ondersoeke en kennisgewings

Kies een van tot 20 plekke. Vergelyk die piekstralingskrag, afstand tussen pixels en ontvangsvertraging per oorvlug. ’n Administrateur kan ’n ondersoek volg, die jongste waarneming erken en die wagtyd vir verdere kennisgewings verander. Nul gebruik die plek se wagtyd. ’n Erkenning bevestig slegs dat jy die inligting hersien het. ’n Waarnemingsgaping bewys nooit dat ’n brand geblus is nie.

Merk herhalende hittebronne onder **Aktiwiteit**. Die biblioteek onder **Plekke** gebruik koördinate wat tot twee desimale afgerond is. Meer as een bron kan in dieselfde gebied val. Etikette bly plaaslik bewaar. Hersien die radius en wagtyd voordat jy ’n profiel toepas.

Gee ’n reël ’n naam en kies toestelle en dae. ’n Leë keuse geld elke dag. Maandag 22:00 tot 05:00 sluit Dinsdagoggend in. Toets eers die reël met gestoorde lesings. Die simulasie stuur geen kennisgewings nie. Daar is nou 120 snellers, 20 bykomende opsionele sensors en [12 outomatiseringsjablone](REFERENCE.md#using-v100). Stel afsonderlike stilte-ure vir selfstandige outomatiserings in.

### Rook en luggehalte

Vergelyk windrigtings op verskillende hoogtes. Kies ’n uur om die voorspelde oppervlakwind by die eiendom te sien. Die pyle wys slegs rigting. Dit bevestig geen rookblootstelling, aankomstyd of brandverspreiding nie. Plaaslike metings help om foute in vroeëre voorspellings te vergelyk. ’n Klein steekproef kan misleidend wees.

Vergelyk die buitelug met tot drie vertrekke. ’n Onderbreking van langer as 30 minute verbreek die reeks. Die verskil ná minstens 15 minute se lugsuiwering bewys geen oorsaak nie. Die kalender tel uurlikse lesings teen die huidige perke. Oranje dui op minstens een hoë lesing. Ontbrekende data beteken nie skoon lug nie.

### Terugspeel en kaarte

Kies **Wat was toe bekend?** vir die tyd waarop die stelsel die satellietdata die eerste keer ontvang het. Kies **Waarnemingstyd** vir die satelliet se tyd. Spring na besluite of notas en vergelyk twee datums. Die naamlose uitvoer bevat steeds sensorwaardes. Gaan dit na voordat jy dit deel.

Skakel die straatlaag af. Elke versoek vir historiese beelde stuur die kaartgebied en jou IP-adres na Terrascope. Die jaarbeelde van 2020 en 2021 toon geen huidige brandskade nie. Kies dieselfde uitsig vir albei jare en sleep die verdeler. Munisipale grense is benaderd en seisoentellings dek slegs gelaaide waarnemings.

## Nuut in 0.9.1

Elke ondersoek het ’n eie wagtyd. Nuwe bane bly sigbaar tydens verval. Simulasie behou wagtye en herstel van wind- en deeltjiedata skep nie op sigself ’n nuwe waarskuwing nie. Gelyktydige stygings word uitgesluit. Die laaste voltooide binnetydperk bly beskikbaar. Terugspeel toon besluite vir die gekose ondersoek.

Werk die integrasie deur HACS by, herbegin Home Assistant en herlaai die paneel op elke toestel. Bestaande reëls en geskiedenis bly beskikbaar. Nuwe metings begin ná die opgradering. Die 15 nuwe sensors is aanvanklik gedeaktiveer. Kies die verlangde sensors onder die toestel se entiteite.

### Eiendomsoorsig en ondersoeke

Die kaart verskyn vroeër op die standaardpaneel. Onder **Werkruimtes** kan jy tot agt aansigte per eiendom in hierdie blaaier bewaar. Dit sluit posisie, lae, filters en uitleg in. Dieselfde naam vervang die vorige aansig. **Hoë kontras** verbeter leesbaarheid.

Kies ’n genommerde ondersoek. Die telling rangskik onlangse satellietwaarnemings vir hersiening. Nabyheid lewer een tot drie punte, onlangse hitte een, hoë sekerheid een, verskeie bronne binne twee uur een, windondersteuning twee en gepaardgaande verhoogde buitedeeltjies een. Vyf tot ses punte gee verhoogde aandag en sewe tot nege gee voorrang. Dit is geen amptelike gevaargradering nie. Herhaalde satellietwaarnemings kan dieselfde bron verteenwoordig. Die span meet die diagonaal tussen uiterstes van beeldpuntmiddelpunte. Dit toon geen brandgrens of verspreiding nie.

Vergelyk die beeldpunttelling met die vorige baan van dieselfde instrument. Die tabel toon tot 16 bane. Gereelde tydpatrone dui op moontlike herhaling. ’n Persoonlike klassifikasie bevestig nooit die oorsaak nie.

### Wind en deeltjies

Die rookpaneel toon oorvleuelings vir die volgende 24 uur. Twee opeenvolgende ure moet dieselfde beeldpunt op verskeie windhoogtes ondersteun. Streek-PM2.5 moet albei ure die gekose drempel bereik. Huidige windverskille bly sigbaar. Kies ’n tydperk en skuif die **Windsektor** se uur. Die sektor wys slegs rigting en hoekonsekerheid. Dit voorspel geen aankomstyd, rookafstand of brandverspreiding nie.

Vergelyk die stygings binne en buite. Die buitedrempel moet eerste oorskry word en die binnedrempel binne drie uur daarna. Gapings langer as 30 minute verbreek kontinuïteit. Die verhouding vereis ’n positiewe buitelesing. Die laaste voltooide binnetydperk vereis ’n gemete daling. Ander besoedelingsbronne kan dieselfde patroon veroorsaak.

Die voorspellingstabel vergelyk plaaslike PM2.5 met voorspellings van een, ses en twaalf uur vooruit. Die gemiddelde absolute fout en die verskil tussen lesing en voorspelling word volgens tyd, seisoen en windrigting gegroepeer. Drempels verander nie outomaties nie.

### Terugspeel en streke

Kies waarnemingstyd of ontvangs. Gebruik **Aangetekende wind** vir historiese rigtings. By die wyser verskyn beskikbare weer, deeltjies en die jongste gestoorde besluit. Ouer tydperke kan leemtes bevat. Voeg ’n nota as boekmerk by. **Speel ondersoek terug** beperk die hoofkaart tot die gekose groep. Vergelykings dek steeds die hele eiendom.

Kies twee datums en sleep die verdeler in **Skuifvergelyking**. Die kaarte deel ’n middelpunt en skaal. Die geredigeerde HTML-lêer bevat relatiewe ure, weer, deeltjies en beeldpunttellings sonder name, presiese tye, koördinate of notas. Hersien dit voor jy dit deel. Hou die volledige sessie en verslae privaat.

![Vergelyk twee datums](comparison.png)

Kies die **Munisipale verkenner** onder provinsies. Die 213 vereenvoudigde grense verteenwoordig 2020 en is benaderd. Tellings sluit herhaalde waarnemings en moontlik onvolledige seisoene in. Die bronnepaneel toon ontvangsvertragings en mediane tussenposes. Dit voorspel nie die volgende satellietbaan nie.

### Reëls en kennisgewings

Kies ’n toestel en radius. Voeg ’n tweede groep vir wind en streeksdeeltjies by. Gebruik EN of OF binne en tussen groepe. Afstand en ure bly verpligtend. Dieselfde begin- en einduur geld heeldag. Die einduur word uitgesluit. Simulasie gebruik dieselfde reëllogika as die integrasie op tot 900 gestoorde evaluasies oor hoogstens 48 uur. Geen boodskappe word gestuur nie. Die demonstrasie gebruik ’n eenvoudiger uurlikse voorbeeld.

Kies nuwe bewyse vir ’n ondersoek om opdaterings te ontvang wanneer hitte minstens een kilometer nader waargeneem word, windondersteuning bykom of plaaslike deeltjies die windbewyse aanvul. Groepering gebruik ’n afsonderlike etiket per ondersoek. ’n Aanvaarde diensoproep waarborg nie aflewering op die foon nie. Die 20 nuwe snellers bring die totaal op 95.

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

Daar is 75 visuele snellers en tot elf bykomende sensors. Die herstelsentrum toon reaksietye, publikasie-ouderdom, winddekking, mislukkings en beraamde kapasiteit. Kontroleer eenhede, toestemmings en verbindings voordat jy die indeks herbou. Die ontpersoonlikte aflaai laat koördinate, notas en foonname uit. Sien die [Engelse handleiding](REFERENCE.md#changes-since-v080) vir presiese drempels.

## Nuut in 0.7.1

Die herstelwerk dek oorvleuelende stil ure en sluimering, herinneringstye, oorspronklike waarnemings ná stil ure, hoë binnenshuise vlakke ná ’n onderbreking, bergingsgrense en vervalde vergelykingsdatums.

## Nuut in 0.7.0

Kies **Dag 1** of **Dag 2** en dan ’n uur. Die 48 uur begin by die huidige uur in SAST. Dag twee is baie onseker en slegs vir beplanning. Die gewone rookpassing dek steeds ses uur. Geen aanwyser bevestig blootstelling, brandverspreiding of die einde van ’n brand nie.

**Windkorridor** vergelyk die 10 m-wind by jou eiendom met beskikbare voorspellings by ander gestoorde plekke tussen die eiendom en die hittewaarneming. Die middelste 80% van die lyn tel. Die maksimum sywaartse afstand is 20% van die lengte, hoogstens 2 km. Pyle wys windaf. Modelle kan dieselfde sel gebruik. Geen ekstra navrae word gedoen nie. ’n Leë waarde beteken die meting ontbreek. Menghoogte maal windsnelheid in m/s gee ’n benaderde ventilasie-aanwyser.

**Voorspellingsakkuraatheid** vergelyk ’n raming van vyf tot ses uur tevore met een vars buite-PM2.5- of stasielesing per uur. Die gemiddelde absolute fout dek hoogstens sewe dae. **Kamerneigings** wys tyd bo of onder die binnenshuise grens. ’n Gaping langer as 30 minute begin die telling oor.

**Pas paneel aan** verander die kleurskema, volgorde en grootte van afdelings of versteek dit in dié blaaier. Gebruik die onderste kieslys of vee sywaarts op ’n foon. Vergelyk eiendomme op een skerm. Die volskermkaart het ’n opvoubare paneel. In die geskiedenis kan jy twee datums kies, elke tydwyser afsonderlik skuif, die wysers koppel en ses vergelykings plaaslik stoor. Die rou data moet steeds beskikbaar wees.

**Bewysversamelings** laat administrateurs oorgange verdeel, saamvoeg, klassifiseer en argiveer. Kopieë verander geen outomatiese waarskuwings nie. Vergelyk week- en seisoentellings asook die provinsiale rangorde teenoor die vorige 24 uur. Onvolledige tydperke en herhaalde waarnemings beïnvloed tellings.

**Simuleer reël** toets die afstand, wind en PM2.5 teen uurlikse geskiedenis sonder om boodskappe te stuur. Kies die herinnering waarop die rugsteuntoestel moet reageer, of skakel dit af. Die besluitgeskiedenis wys waarom boodskappe gestuur, uitgestel of teruggehou is. Diensaanvaarding bewys geen ontvangs nie. Gebruik **Stelseltoets** om stoorplek, sensors en instellings na te gaan, die indeks te herbou of plaaslike voorspellingsvergelykings te herstel.

Die tien nuwe snellers dek ’n vlak menglaag, skerp windverandering, hoër ventilasie, windbelyning op dag twee, groot PM2.5- en windrigtingfoute, volgehoue hoë en herstellende binnenshuise vlakke, kamerverskille en hitte op ’n ongewone uur. Dit is plaaslike aanduidings. Raadpleeg die [Engelse tabel](REFERENCE.md#audit-notifications-and-maintain-the-installation) vir presiese drempels.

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
