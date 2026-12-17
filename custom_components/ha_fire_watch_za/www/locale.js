// Apply translations to text nodes only. Names, numbers and URLs stay intact.
const afLabels={
  "Monitor":"Monitor","Fire danger":"Brandgevaar","Activity":"Aktiwiteit","Smoke":"Rook","History":"Geskiedenis","Places":"Plekke","Provinces":"Provinsies","Weather":"Weer","Alerts":"Waarskuwings","Sources":"Bronne","Help":"Hulp",
  "Nearby heat":"Hitte naby","Nearest":"Naaste","Wind alignment":"Windbelyning","Regional PM2.5":"Streeks-PM2.5","Coverage":"Dekking","Current":"Op datum","Partial":"Onvolledig","Pending":"Hangende","Unavailable":"Onbeskikbaar","Unknown":"Onbekend",
  "Wind & smoke":"Wind en rook","Possible":"Moontlik","No match":"Geen passing","Gusts":"Rukwinde","From":"Vanaf","Temperature":"Temperatuur","Relative humidity":"Relatiewe humiditeit","Rain this hour":"Reën hierdie uur","Local conditions":"Plaaslike toestande",
  "Local":"Plaaslik","Layers":"Lae","Monitoring radius":"Moniteringsradius","Saved locations":"Gestoorde plekke","Wind at location":"Wind by plek","Estimated smoke direction":"Geskatte rookrigting","Map layers":"Kaartlae","Confidence":"Sekerheid","High":"Hoog","Nominal":"Nominaal","Low":"Laag",
  "Property boundary":"Eiendomsgrens","Draw a property":"Teken die eiendom","Draw":"Teken","Import":"Voer in","Export":"Voer uit","Remove":"Verwyder","Saved":"Gestoor","Optional":"Opsioneel","Undo":"Ontdoen","Save":"Stoor","Cancel":"Kanselleer",
  "Nearby observations":"Waarnemings naby","Satellite heat detection":"Hittewaarneming deur satelliet","Satellite close-up":"Satellietaansig","No observations":"Geen waarnemings","Show on map":"Wys op kaart","Observation groups":"Waarnemingsgroepe","Unconfirmed":"Onbevestig","Repeated":"Herhaal","First seen":"Eerste","Latest":"Jongste","Satellite heat":"Satelliethitte","Recent observations · SAST":"Onlangse waarnemings · SAST","Distance & FRP history":"Afstand en FRP-geskiedenis",
  "Detection playback":"Speel waarnemings","Earlier pass":"Vorige baan","Later pass":"Volgende baan","Loop":"Herhaal","Loop on":"Herhaling aan","Go live":"Wys huidige","Live":"Huidig","Saved conditions":"Gestoorde toestande","Compare dates":"Vergelyk datums","Retrieval history":"Datageskiedenis","All monitored places":"Alle gemonitorde plekke","Open map":"Maak kaart oop","Open map →":"Maak kaart oop →","South Africa":"Suid-Afrika","LAST 24 HOURS":"AFGELOPE 24 UUR",
  "Three-day outlook":"Driedaagse vooruitsig","FIRE WEATHER · SAST":"BRANDWEERSTOESTANDE · SAST","Personal watch":"Eie drempels","Today":"Vandag","Tomorrow":"Môre","Day three":"Dag drie","Forecast high":"Hoogste temperatuur","Humidity low":"Laagste humiditeit","Peak gust":"Sterkste rukwind","Forecast rain":"Voorspelde reën","Rain history":"Reëngeskiedenis","Dry days":"Droë dae","Incomplete":"Onvolledig","Thresholds met":"Drempels bereik","Official warnings":"Amptelike waarskuwings","Check SAWS":"Raadpleeg SAWS","SAWS fire danger":"SAWS-brandgevaar",
  "A match needs all three conditions in the same hour. These are personal settings, not an official fire danger rating.":"Al drie drempels moet in dieselfde uur bereik word. Dit is persoonlike instellings en geen amptelike brandgevaarindeks nie.",
  "Automatic official warnings are unavailable. Check SAWS directly. A blank layer or a missing message gives no all-clear.":"Outomatiese amptelike waarskuwings is onbeskikbaar. Raadpleeg SAWS. ’n Leë laag of ontbrekende boodskap beteken nie dit is veilig nie.",
  "GWIS maps show a global index. They do not represent SAWS classifications.":"GWIS-kaarte toon ’n wêreldwye indeks en geen SAWS-klassifikasie nie.",
  "Today starts at the current hour. Missing forecasts cannot rule out dangerous conditions.":"Vandag begin by die huidige uur. Gevaarlike toestande bly moontlik wanneer voorspellings ontbreek.",
  "Wind alignment outlook":"Vooruitsig vir windbelyning","Measured particles":"Gemete deeltjies","Indoor":"Binnenshuis","Outdoor":"Buitenshuis","Outdoor / household":"Buite of huishoudelik","Estimate":"Skatting","Insufficient data":"Onvoldoende data","Matching windows":"Tydperke van belyning","Why this alert?":"Waarom dié waarskuwing?","How it works":"Hoe dit werk","Show heat source":"Wys hittebron","24h forecast":"24 uur vooruit","Next 6h peak":"Piek in volgende 6 uur","Hourly forecast · SAST":"Uurlikse voorspelling · SAST",
  "Phone alerts":"Telefoonwaarskuwings","Briefing & delivery":"Verslag en aflewering","Send test":"Stuur toets","Enabled":"Aan","Off":"Af","Devices":"Toestelle","Radius":"Radius","Cooldown":"Wagtyd","Alert preview":"Voorskou","Recent trigger activity":"Onlangse aktiwiteit","Provider health":"Databronstatus","Check due":"Kontroleer bronne","No recorded triggers":"Geen opgetekende aktiwiteit","Read the evidence":"Beskou die bewyse","Emergency contacts":"Noodkontakte","Disaster centre directory":"Rampbestuursgids",
  "SAWS warning index":"SAWS-waarskuwingsindeks","Check SAWS index":"Kontroleer SAWS-indeks",
  "Index availability cannot establish whether a warning applies here.":"Die indeks kan nie bevestig of ’n waarskuwing hier geld nie.",
  "Metadata only. Index availability cannot establish whether a warning applies here.":"Slegs metadata. Die indeks kan nie bevestig of ’n waarskuwing hier geld nie.",
  "Rolling model estimates from Open-Meteo. Dry days use complete 24-hour periods.":"Lopende modelramings van Open-Meteo. Droë dae gebruik volledige tydperke van 24 uur.",
  "Choose the correct jurisdiction before calling. Published numbers checked 17 December 2026. Local coverage is incomplete.":"Maak seker van die regsgebied voor jy bel. Gepubliseerde nommers is op 17 Desember 2026 nagegaan. Plaaslike dekking is onvolledig.",
  "Satellite heat can come from agriculture, industry or vegetation fires. Cloud and revisit gaps can obscure activity. Confidence refers to the detected pixel. An observation is never an official incident or a perimeter.":"Satelliethitte kan deur landbou, nywerhede of veldbrande veroorsaak word. Wolke en gapings tussen waarnemings kan aktiwiteit verberg. ’n Waarneming bevestig geen voorval of brandgrens nie.",
  "GWIS forecasts fire weather. Wind matching estimates potential smoke transport. Regional PM2.5 has many sources. Follow instructions from authorities. Never infer extinguishment from silence.":"GWIS voorspel weerstoestande vir brande. Windbelyning dui op moontlike rookbeweging. PM2.5 het baie bronne. Volg die owerhede se instruksies. Stilte bevestig nie blussing nie.",
  "No current match for the selected rules. Local smoke remains possible.":"Geen huidige ooreenkoms met die gekose reëls nie. Plaaslike rook bly moontlik.",
  "No match under current rules":"Geen passing volgens huidige reëls","Estimate unavailable":"Skatting nie beskikbaar nie",
  "Amber · estimated direction only":"Oranje · slegs geskatte rigting",
  "Heat detections are unconfirmed. Missing observations never mean a fire is out.":"Hittewaarnemings is onbevestig. Ontbrekende waarnemings beteken nooit dat ’n brand geblus is nie.",
  "Sources of measured particles are unknown. Gaps indicate missing data.":"Die oorsprong van deeltjies is onbekend. Gapings dui op ontbrekende data.",
  "Acceptance by Home Assistant does not guarantee handset delivery.":"Aanvaarding deur Home Assistant waarborg nie aflewering op die foon nie."
};
export function localize(root){
  const walk=document.createTreeWalker(root,NodeFilter.SHOW_TEXT);
  for(let node=walk.nextNode();node;node=walk.nextNode()){
    if(node.parentElement?.closest("style,option,.estate h2,.selected a"))continue;
    const value=node.nodeValue.trim();
    if(Object.hasOwn(afLabels,value)) node.nodeValue=node.nodeValue.replace(value,afLabels[value]);
    else if(value) node.nodeValue=node.nodeValue.replace("Possible smoke · first match","Moontlike rook · eerste passing").replace("Forecast wind could carry smoke towards","Voorspelde wind kan rook dra na").replace("Exposure unverified.","Blootstelling onbevestig.").replace("satellite observations","satellietwaarnemings").replace("min ago","min gelede").replace("Matching hours","Ure met belyning").replace("Fictional sample","Fiktiewe voorbeeld").replace("Unavailable or delayed","Onbeskikbaar of vertraag").replace("coverage incomplete","onvolledige dekking");
  }
  root.querySelectorAll("[aria-label],[title]").forEach(el=>{
    for(const name of ["aria-label","title"]){
      const text=el.getAttribute(name);
      if(Object.hasOwn(afLabels,text))el.setAttribute(name,afLabels[text]);
    }
  });
}
