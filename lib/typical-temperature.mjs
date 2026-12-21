// Typical monthly daily highs in °C, January through December.
// Primary reference period 1991–2020. See README for data sources.
const highsByDestination = {
  // Rounded illustrative highs for the expanded route set.
  amman:[13,14,18,24,28,31,33,33,31,27,20,15],
  sal:[25,25,26,26,27,28,29,30,30,29,28,26],
  hurghada:[22,23,26,30,34,36,37,37,35,32,27,23],
  'sharm-el-sheikh':[22,23,26,30,34,37,38,38,35,32,27,23],
  luxor:[23,25,29,35,39,41,41,41,39,35,29,24],
  'ponta-delgada':[17,17,18,19,20,22,25,26,25,22,20,18],
  lanzarote:[21,21,23,24,25,27,29,30,29,27,24,22],
  fuerteventura:[21,21,22,23,24,26,28,28,28,26,24,22],
  'gran-canaria':[21,21,22,23,24,26,27,28,27,26,24,22],
  dalaman:[15,16,18,22,26,31,34,34,31,26,21,17],
  bodrum:[15,16,18,21,26,31,35,35,31,26,21,17],
  casablanca:[17,18,20,21,23,25,27,27,26,24,21,18],
  djerba:[16,18,20,23,26,30,33,34,31,27,22,18],
  algiers:[17,17,19,21,24,28,32,33,30,26,21,18],
  gibraltar:[16,17,18,20,23,26,29,29,27,23,20,17],
  cork:[8,9,10,12,15,17,19,19,17,14,11,9],
  innsbruck:[4,7,12,17,21,24,26,26,21,16,9,4],
  basel:[5,7,12,16,20,24,26,26,21,16,9,5],
  dusseldorf:[6,7,11,16,20,23,25,25,21,16,10,6],
  stuttgart:[5,7,11,16,20,24,26,26,21,15,9,5],
  bremen:[5,6,10,15,19,22,24,24,20,14,9,5],
  kaunas:[-1,0,5,13,19,22,24,23,18,11,5,1],
  brno:[2,4,10,16,21,24,27,26,21,15,8,3],
  iasi:[2,4,10,17,23,27,29,29,23,16,9,3],
  ohrid:[6,8,12,16,21,26,29,29,24,18,12,7],
  rijeka:[10,11,14,18,22,26,29,29,24,19,14,10],
  olbia:[14,14,16,19,23,28,31,31,27,23,18,15],
  brindisi:[13,14,16,19,23,28,30,31,27,22,18,15],
  alghero:[14,15,17,19,23,27,30,30,27,23,18,15],
  girona:[14,15,18,20,24,28,31,31,27,23,17,14],
  santander:[14,14,16,17,19,22,24,25,23,20,16,14],
  'la-rochelle':[10,11,14,16,20,23,25,25,22,18,13,10],
  brest:[10,10,12,14,17,19,21,21,19,16,12,10],
  "aarhus": [4, 4, 7, 11, 16, 19, 21, 20, 17, 13, 8, 6], // Århus · era5_land 2011–2020
  "accra": [33, 33, 33, 33, 32, 30, 29, 28, 30, 31, 32, 32], // Accra / Accra (00065472) · WMO Normals
  "agadir": [21, 22, 23, 23, 24, 26, 27, 27, 26, 26, 24, 22], // Agadir / AGADIRINEZGANNE (00060250) · WMO Normals
  "alicante": [17, 18, 20, 22, 24, 28, 31, 31, 28, 25, 20, 18], // Alicante / ALICANTE (00008359) · WMO Normals
  "all-greek-islands": [13, 13, 15, 17, 20, 24, 26, 26, 24, 21, 18, 15], // Náxos · era5_land · Naxos reference
  "amsterdam": [6, 7, 10, 14, 18, 20, 22, 22, 19, 15, 10, 7], // Amsterdam / AmsterdamSchipholAp (00006240) · WMO Normals
  "antalya": [15, 16, 18, 22, 26, 32, 35, 35, 32, 27, 22, 17], // Antalya / AntalyaHavalimani (00017300) · WMO Normals
  "athens": [12, 13, 16, 20, 25, 31, 33, 33, 28, 23, 18, 13], // Athens · ERA5-Land
  "auckland": [23, 23, 22, 19, 17, 15, 14, 14, 15, 17, 19, 21], // Auckland · era5_land 2011–2020
  "baku": [8, 8, 10, 14, 20, 26, 29, 29, 25, 20, 14, 10], // Baku · era5_land
  "bali": [28, 28, 28, 28, 28, 27, 26, 26, 27, 28, 28, 28], // Denpasar · era5_land 2011–2020
  "bangkok": [33, 34, 35, 36, 35, 34, 34, 33, 33, 33, 33, 32], // Bangkok / BangkokMetropolis (00048455) · WMO Normals
  "barcelona": [14, 15, 17, 19, 22, 26, 29, 30, 27, 23, 18, 15], // Barcelona / BARCELONAAEROPUERTO (00008181) · WMO Normals
  "bari": [13, 13, 16, 19, 24, 28, 31, 31, 26, 22, 18, 14], // Bari / BariPalese (00016270) · WMO Normals
  "batumi": [11, 11, 14, 17, 21, 25, 28, 28, 26, 22, 17, 13], // Batumi / Qobuleti (00037481) · WMO Normals
  "belgrade": [5, 8, 13, 19, 24, 27, 29, 30, 24, 19, 12, 6], // Belgrade / Beograd (00013274) · WMO Normals
  "bergamo": [8, 9, 14, 18, 23, 27, 30, 29, 24, 18, 12, 8], // Bergamo / BergamoOrioAlSerio (00016076) · WMO Normals
  "bergen": [5, 5, 7, 11, 15, 18, 20, 19, 16, 12, 8, 5], // Bergen / BERGEN_FLORIDA (00001317) · WMO Normals
  "berlin": [4, 5, 9, 15, 20, 23, 25, 25, 20, 14, 8, 4], // Berlin / Berlin-Tempelhof (00010384) · WMO Normals
  "biarritz": [12, 13, 15, 17, 20, 22, 24, 25, 23, 20, 15, 13], // Biarritz / BIARRITZ_PAYS_BASQUE (00007602) · WMO Normals
  "bilbao": [14, 14, 17, 18, 21, 24, 26, 26, 25, 22, 16, 14], // Bilbao / BILBAOAEROPUERTO (00008025) · WMO Normals
  "billund": [4, 4, 7, 12, 16, 18, 20, 20, 17, 13, 8, 6], // Billund · era5_land 2011–2020
  "bogota": [20, 20, 20, 20, 19, 19, 19, 19, 19, 19, 19, 20], // Bogotá / El_Dorado_Catam__AUT_ (21205791) · WMO Normals
  "bologna": [8, 10, 15, 18, 23, 28, 31, 31, 25, 19, 13, 9], // Bologna · ERA5-Land
  "bordeaux": [10, 12, 16, 18, 22, 25, 27, 28, 24, 20, 14, 11], // Bordeaux / BORDEAUX_MERIGNAC (00007510) · WMO Normals
  "boston": [3, 4, 8, 14, 19, 24, 28, 27, 23, 17, 11, 6], // Boston / BOSTON_LOGAN_INTL_AP (00072509) · WMO Normals
  "brasov": [1, 3, 7, 13, 18, 21, 23, 23, 19, 13, 8, 2], // Braşov · era5_land
  "bratislava": [2, 6, 11, 17, 21, 25, 27, 27, 21, 15, 8, 3], // Bratislava / BRATISLAVA_KOLIBA (00011813) · WMO Normals
  "bruges": [7, 7, 10, 13, 16, 19, 21, 22, 19, 15, 10, 7], // Brugge / OOSTENDEAIRPORT (00006407) · WMO Normals
  "brussels": [6, 7, 11, 15, 18, 21, 23, 23, 20, 15, 10, 7], // Brussels / UCCLE (00006447) · WMO Normals
  "bucharest": [3, 6, 12, 18, 24, 28, 30, 31, 25, 18, 10, 4], // Bucharest / BucurestiBaneasa (00015420) · WMO Normals
  "budapest": [5, 7, 12, 19, 23, 27, 29, 29, 23, 17, 11, 5], // Budapest / BudapestBelterulet (00012840) · WMO Normals
  "budva": [13, 14, 16, 19, 24, 28, 30, 30, 27, 23, 19, 14], // Budva / Bar (00013461) · WMO Normals
  "buenos-aires": [28, 27, 26, 22, 18, 16, 14, 16, 18, 21, 24, 27], // Buenos Aires / AEROPARQUE_AERO (00087582) · WMO Normals
  "burgas": [7, 9, 12, 16, 22, 26, 29, 29, 25, 19, 14, 8], // Burgas / Burgas (00015655) · WMO Normals
  "cagliari": [15, 15, 18, 20, 24, 29, 32, 32, 28, 24, 19, 16], // Cagliari / CagliariElmas (00016560) · WMO Normals
  "cairo": [19, 21, 24, 28, 32, 35, 35, 35, 33, 30, 25, 21], // Cairo / CairoAP (00062366) · WMO Normals
  "cape-town": [27, 27, 26, 24, 21, 18, 18, 18, 20, 22, 24, 26], // Cape Town / CapeTown (00068816) · WMO Normals
  "cappadocia": [4, 6, 11, 16, 21, 26, 29, 29, 25, 19, 12, 6], // Göreme / Nevsehir (00017193) · WMO Normals
  "carcassonne": [10, 11, 15, 18, 21, 26, 29, 29, 25, 20, 14, 11], // Carcassonne / CARCASSONNE (00007635) · WMO Normals
  "cartagena": [31, 31, 31, 32, 32, 32, 32, 32, 32, 32, 32, 31], // Cartagena / Aeropuerto_Rafael_Nunez (14015080) · WMO Normals
  "catania": [16, 16, 19, 21, 26, 31, 34, 34, 30, 26, 21, 17], // Catania / CataniaSigonella (00016459) · WMO Normals
  "chamonix": [2, 3, 7, 10, 14, 19, 22, 22, 18, 14, 7, 2], // Chamonix-Mont-Blanc · era5_land
  "chania": [13, 14, 15, 18, 22, 25, 28, 28, 26, 22, 18, 15], // Chaniá · era5_land 2011–2020
  "chiang-mai": [30, 33, 35, 37, 35, 33, 32, 32, 32, 32, 31, 29], // Chiang Mai / ChiangMai (00048327) · WMO Normals
  "chicago": [0, 3, 9, 16, 22, 27, 29, 28, 25, 18, 10, 3], // Chicago / CHICAGO_MIDWAY_AP (00072534) · WMO Normals
  "chisinau": [2, 4, 10, 17, 23, 27, 29, 29, 23, 16, 9, 3], // Chisinau / Baltata (00033824) · WMO Normals
  "cluj-napoca": [1, 4, 10, 17, 21, 25, 27, 27, 22, 16, 8, 2], // Cluj-Napoca / ClujNapoca (00015120) · WMO Normals
  "cologne": [6, 7, 11, 16, 20, 23, 25, 24, 20, 15, 10, 6], // Köln / Koeln-Bonn (00010513) · WMO Normals
  "colombo": [31, 32, 32, 32, 32, 31, 30, 30, 30, 30, 31, 31], // Colombo / Colombo (00043466) · WMO Normals
  "copenhagen": [3, 3, 7, 12, 17, 20, 23, 22, 18, 12, 8, 4], // Copenhagen / MALMO A (SWE00137534) · GHCN Daily
  "cordoba": [15, 17, 21, 23, 28, 33, 37, 37, 32, 26, 19, 16], // Córdoba / CORDOBAAEROPUERTO (00008410) · WMO Normals
  "corfu": [12, 12, 14, 16, 20, 24, 27, 27, 24, 21, 17, 13], // Corfu · ERA5-Land
  "crete": [14, 16, 18, 22, 26, 29, 31, 31, 29, 24, 20, 16], // Irákleion · era5_land 2011–2020
  "cusco": [20, 20, 20, 21, 21, 21, 21, 22, 22, 22, 22, 21], // Cusco / GranjaKcayra (00034001) · WMO Normals
  "dakar": [26, 25, 25, 25, 26, 29, 30, 30, 31, 31, 30, 28], // Dakar / Dakar (00061641) · WMO Normals
  "delhi": [20, 24, 30, 36, 40, 39, 36, 34, 34, 33, 28, 23], // New Delhi / NEW_DELHI_SAFDARJUNG (00042182) · WMO Normals
  "dresden": [3, 4, 8, 14, 19, 22, 24, 24, 19, 14, 8, 4], // Dresden / Dresden-Klotzsche (00010488) · WMO Normals
  "dublin": [8, 8, 10, 12, 15, 18, 20, 19, 17, 14, 10, 8], // Dublin / DublinAirport (00003969) · WMO Normals
  "dubrovnik": [13, 13, 15, 18, 23, 27, 30, 30, 26, 22, 18, 14], // Dubrovnik / DUBROVNIK (HRE00155411) · GHCN Daily
  "edinburgh": [6, 6, 8, 10, 13, 16, 18, 17, 15, 12, 8, 6], // Edinburgh · era5_land
  "eindhoven": [6, 7, 11, 16, 19, 22, 24, 24, 20, 15, 10, 7], // Eindhoven / EindhovenAp (00006370) · WMO Normals
  "essaouira": [18, 19, 19, 20, 21, 21, 22, 22, 23, 22, 20, 19], // Essaouira / ESSAOUIRA (00060220) · WMO Normals
  "faro": [16, 17, 19, 21, 24, 27, 29, 29, 26, 23, 20, 17], // Faro Airport · IPMA
  "fes": [16, 17, 20, 22, 26, 31, 35, 35, 30, 26, 20, 17], // Fes / FESSAIS (00060141) · WMO Normals
  "florence": [9, 11, 14, 18, 22, 26, 30, 30, 25, 19, 14, 10], // Florence · ERA5-Land
  "frankfurt": [5, 7, 11, 17, 20, 24, 27, 25, 21, 15, 10, 6], // Frankfurt am Main / Offenbach-Wetterpark (00010641) · WMO Normals
  "galway": [8, 9, 10, 12, 15, 17, 18, 18, 16, 13, 10, 8], // Galway · era5_land
  "gdansk": [2, 3, 6, 11, 16, 20, 22, 22, 18, 12, 7, 4], // Gdańsk / Hel (00012135) · WMO Normals
  "geneva": [5, 7, 12, 16, 20, 24, 27, 26, 21, 16, 9, 6], // Geneva / GeneveCointrin (00006700) · WMO Normals
  "genoa": [10, 11, 14, 18, 21, 25, 28, 28, 24, 20, 14, 11], // Genoa · era5_land 2011–2020
  "ghent": [7, 8, 11, 15, 19, 21, 24, 24, 20, 15, 10, 7], // Gent / SEMMERZAKE (00006428) · WMO Normals
  "goa": [32, 32, 33, 33, 34, 31, 29, 30, 30, 32, 34, 33], // Panjim / PANJIM (00043192) · WMO Normals
  "gothenburg": [3, 3, 6, 12, 17, 20, 22, 22, 18, 12, 7, 4], // Gothenburg / Goteborg_A (00002513) · WMO Normals
  "granada": [13, 15, 18, 20, 25, 31, 35, 35, 29, 24, 17, 14], // Granada / GRANADABASEAEREA (00008420) · WMO Normals
  "hamburg": [4, 5, 9, 14, 18, 21, 23, 23, 19, 14, 8, 5], // Hamburg / Hamburg-Fuhlsbuettel (00010147) · WMO Normals
  "hanoi": [19, 21, 25, 29, 32, 33, 32, 32, 30, 28, 25, 20], // Hanoi · era5_land 2011–2020
  "helsinki": [-1, -1, 2, 8, 15, 19, 22, 20, 15, 9, 4, 1], // Helsinki / HelsinkiKaisaniemi (00002978) · WMO Normals
  "ho-chi-minh-city": [31, 33, 34, 34, 33, 31, 31, 31, 31, 30, 30, 30], // Ho Chi Minh City · era5_land 2011–2020
  "ibiza": [16, 16, 18, 20, 23, 27, 30, 30, 27, 24, 19, 17], // Ibiza / IBIZAESCODOLA (00008373) · WMO Normals
  "istanbul": [9, 10, 12, 17, 22, 27, 30, 30, 26, 21, 16, 11], // Istanbul / Florya (00017636) · WMO Normals
  "izmir": [13, 14, 17, 21, 26, 31, 34, 34, 30, 25, 19, 14], // İzmir / Izmir_Bolge (00017220) · WMO Normals
  "johannesburg": [25, 25, 24, 21, 19, 17, 17, 20, 24, 26, 26, 25], // Johannesburg · era5_land 2011–2020
  "katowice": [2, 4, 8, 15, 20, 23, 25, 25, 19, 14, 8, 3], // Katowice / Katowice (00012560) · WMO Normals
  "kefalonia": [15, 15, 16, 19, 23, 28, 30, 31, 27, 24, 20, 16], // Argostólion / ARGOSTOLI (GRE00105235) · GHCN Daily
  "kos": [16, 16, 18, 22, 27, 32, 35, 35, 31, 26, 21, 17], // Kos / Bodrum (00017290) · WMO Normals
  "kosice": [1, 4, 10, 16, 21, 25, 27, 27, 21, 15, 8, 2], // Košice / KOSICE_AIRPORT (00011968) · WMO Normals
  "kotor": [13, 14, 16, 19, 24, 28, 31, 32, 27, 22, 18, 14], // Kotor / HercegNovi (00013455) · WMO Normals
  "krakow": [2, 4, 8, 15, 20, 23, 25, 25, 19, 14, 8, 3], // Kraków / KrakowBalice (00012566) · WMO Normals
  "kutaisi": [10, 11, 15, 20, 24, 28, 29, 30, 27, 22, 16, 12], // Kutaisi / Qutaisi (00037395) · WMO Normals
  "kyoto": [9, 10, 14, 20, 25, 28, 32, 34, 29, 23, 17, 12], // Kyoto / KYOTO (JA000047759) · GHCN Daily
  "lake-bled": [4, 6, 10, 15, 20, 24, 26, 25, 20, 15, 9, 4], // Bled / LESCE (SIE00114966) · GHCN Daily
  "larnaca": [17, 18, 20, 23, 27, 31, 33, 33, 31, 28, 23, 19], // Larnaca / LarnakaAirport (00017609) · WMO Normals
  "lecce": [13, 14, 16, 20, 25, 30, 33, 33, 28, 23, 18, 14], // Lecce / Lecce (00016332) · WMO Normals
  "leipzig": [4, 5, 10, 15, 20, 23, 25, 25, 20, 14, 8, 5], // Leipzig / Leipzig-Holzhausen (00010471) · WMO Normals
  "lille": [7, 8, 11, 15, 18, 21, 24, 24, 20, 15, 10, 7], // Lille / LILLE_LESQUIN (00007015) · WMO Normals
  "lima": [26, 26, 26, 25, 23, 21, 21, 21, 21, 22, 23, 24], // Lima · era5_land
  "lisbon": [15, 16, 19, 20, 23, 26, 28, 28, 26, 23, 18, 15], // Lisbon / LISBOA GEOFISICA (PO000008535) · GHCN Daily
  "ljubljana": [4, 7, 12, 17, 22, 26, 28, 28, 22, 16, 10, 4], // Ljubljana / LjubljanaBezigrad (00014015) · WMO Normals
  "los-angeles": [19, 19, 19, 20, 21, 22, 24, 25, 25, 24, 22, 19], // Los Angeles / LOS_ANGELES_INTL_AP (00072295) · WMO Normals
  "luxembourg": [4, 6, 10, 15, 19, 22, 24, 24, 19, 14, 8, 5], // Luxembourg / Clemency (99999999) · WMO Normals
  "lyon": [7, 9, 14, 17, 22, 26, 28, 28, 23, 18, 11, 8], // Lyon / LYON_BRON (00007480) · WMO Normals
  "madeira": [20, 20, 21, 21, 22, 24, 25, 27, 27, 25, 23, 21], // Funchal · IPMA
  "madrid": [10, 12, 16, 19, 24, 29, 33, 33, 27, 20, 14, 10], // Madrid / MADRIDRETIRO (00008222) · WMO Normals
  "malaga": [17, 18, 20, 22, 25, 28, 31, 31, 28, 24, 20, 18], // Málaga / MALAGAAEROPUERTO (00008482) · WMO Normals
  "mallorca": [16, 16, 18, 20, 24, 27, 30, 30, 28, 24, 20, 18], // Palma / PALMAPUERTO (00008301) · WMO Normals
  "malmo": [3, 4, 7, 12, 17, 20, 23, 22, 18, 12, 8, 4], // Malmö / Malmo_A (00002635) · WMO Normals
  "marrakech": [19, 21, 24, 26, 29, 34, 38, 37, 32, 28, 23, 20], // Marrakesh / MARRAKECH (00060230) · WMO Normals
  "marseille": [12, 13, 16, 19, 24, 28, 31, 30, 26, 21, 16, 12], // Marseille / MARIGNANE (00007650) · WMO Normals
  "medellin": [28, 28, 28, 28, 28, 28, 29, 29, 28, 27, 27, 27], // Medellín / Olaya_Herrera__AUT_ (27015330) · WMO Normals
  "melbourne": [26, 26, 24, 21, 17, 15, 14, 15, 18, 20, 22, 24], // Melbourne / MelbourneOlympicPark (00095936) · WMO Normals
  "menorca": [15, 15, 17, 19, 22, 26, 29, 29, 26, 23, 18, 16], // Maó / MENORCAAEROPUERTO (00008314) · WMO Normals
  "mexico-city": [21, 23, 25, 27, 26, 25, 24, 24, 23, 22, 22, 21], // Mexico City / Tacubaya (00076680) · WMO Normals
  "miami": [25, 26, 27, 29, 30, 32, 33, 33, 32, 30, 27, 26], // Miami / MIAMI_INTL_AP (00072202) · WMO Normals
  "milan": [7, 10, 15, 19, 24, 28, 31, 30, 26, 19, 12, 7], // Milan / MilanoLinate (00016080) · WMO Normals
  "mombasa": [31, 32, 32, 30, 28, 27, 27, 27, 28, 29, 30, 31], // Mombasa · era5_land 2011–2020
  "montenegrin-coast": [13, 14, 16, 19, 24, 28, 30, 30, 27, 23, 19, 14], // Budva / Bar (00013461) · WMO Normals
  "montpellier": [12, 13, 16, 19, 23, 27, 30, 29, 25, 21, 16, 12], // Montpellier / MONTPELLIER_AEROPORT (00007643) · WMO Normals
  "montreal": [-6, -5, 1, 9, 17, 22, 24, 23, 19, 12, 4, -2], // Montréal · era5_land
  "mostar": [9, 12, 16, 20, 25, 30, 33, 34, 27, 22, 15, 10], // Mostar / MOSTAR (00014648) · WMO Normals
  "mumbai": [31, 32, 33, 33, 34, 32, 30, 30, 31, 34, 34, 33], // Mumbai / MUMBAI_SANTACRUZ (00043003) · WMO Normals
  "munich": [4, 6, 10, 15, 19, 23, 25, 25, 20, 14, 8, 5], // Munich / Muenchen-Stadt (00010865) · WMO Normals
  "mykonos": [13, 14, 15, 17, 21, 24, 26, 26, 25, 21, 18, 15], // Mykonos · era5_land 2011–2020
  "nairobi": [26, 27, 27, 25, 23, 23, 22, 23, 24, 25, 24, 24], // Nairobi · era5_land 2011–2020
  "nantes": [9, 10, 14, 16, 20, 23, 25, 25, 22, 18, 13, 10], // Nantes / NANTES_BOUGUENAIS (00007222) · WMO Normals
  "naples": [13, 14, 16, 19, 24, 28, 31, 31, 28, 23, 18, 14], // Naples / Grazzanise (00016253) · WMO Normals
  "naxos": [13, 14, 15, 17, 20, 24, 26, 26, 25, 21, 18, 15], // Náxos · era5_land 2011–2020
  "new-orleans": [17, 19, 22, 26, 30, 32, 33, 33, 31, 27, 22, 18], // New Orleans / NEW_ORLEANS_INTL_AP (00072231) · WMO Normals
  "new-york": [4, 6, 10, 17, 22, 26, 29, 28, 24, 18, 12, 7], // New York City / NEW_YORK_CNTRL_PK_TWR (00072506) · WMO Normals
  "nice": [13, 14, 15, 17, 21, 25, 28, 28, 25, 21, 17, 14], // Nice / NICE (00007690) · WMO Normals
  "nuremberg": [4, 5, 10, 15, 20, 23, 25, 25, 20, 14, 8, 4], // Nuremberg / Nuernberg (00010763) · WMO Normals
  "oaxaca": [24, 27, 28, 30, 29, 25, 25, 25, 24, 24, 24, 24], // Oaxaca · era5_land 2011–2020
  "odz": [1, 3, 8, 14, 18, 22, 24, 24, 19, 13, 7, 4], // Łódź · era5_land 2011–2020
  "osaka": [10, 10, 14, 20, 25, 28, 32, 34, 30, 24, 18, 12], // Osaka / Osaka (00047772) · WMO Normals
  "oslo": [0, 1, 5, 11, 17, 20, 23, 21, 16, 10, 4, 1], // Oslo / OSLO_BLINDERN (00001492) · WMO Normals
  "palermo": [14, 14, 16, 19, 23, 27, 30, 31, 27, 23, 19, 15], // Palermo · ERA5-Land
  "paphos": [17, 18, 19, 22, 25, 28, 30, 31, 29, 27, 23, 19], // Paphos / PafosAirport (00017600) · WMO Normals
  "paris": [8, 9, 13, 17, 20, 23, 26, 26, 22, 16, 11, 8], // Paris / PARIS_MONTSOURIS (00007156) · WMO Normals
  "parma": [8, 10, 14, 19, 22, 28, 30, 30, 25, 19, 13, 9], // Parma · era5_land 2011–2020
  "pisa": [12, 13, 16, 18, 23, 27, 30, 30, 26, 21, 16, 12], // Pisa / PisaSGiusto (00016158) · WMO Normals
  "plovdiv": [6, 8, 12, 17, 22, 26, 29, 29, 24, 18, 12, 7], // Plovdiv · era5_land
  "podgorica": [11, 13, 16, 21, 26, 31, 34, 34, 28, 23, 16, 12], // Podgorica / Podgorica (00013463) · WMO Normals
  "porto": [14, 15, 17, 18, 20, 23, 24, 25, 23, 20, 17, 14], // Porto / PORTO (PO000008546) · GHCN Daily
  "poznan": [2, 4, 8, 15, 20, 23, 25, 25, 20, 13, 7, 3], // Poznań / Poznan (00012330) · WMO Normals
  "prague": [2, 4, 9, 15, 19, 22, 25, 25, 19, 13, 7, 3], // Prague / PrahaKbely (00011567) · WMO Normals
  "pristina": [4, 7, 11, 17, 20, 25, 28, 29, 24, 18, 11, 6], // Pristina · era5_land 2011–2020
  "pula": [9, 10, 13, 16, 20, 25, 27, 28, 23, 19, 15, 11], // Pula · era5_land 2011–2020
  "rabat": [17, 18, 20, 21, 24, 26, 27, 28, 27, 25, 21, 19], // Rabat / RABATSALE (00060135) · WMO Normals
  "reykjavik": [3, 3, 4, 7, 10, 13, 15, 14, 11, 8, 5, 3], // Reykjavík / Reykjavik (00004030) · WMO Normals
  "rhodes": [15, 15, 17, 20, 24, 28, 30, 30, 28, 25, 20, 17], // Rhodes / RHODOS (GRE00155909) · GHCN Daily
  "riga": [0, 0, 5, 12, 18, 21, 24, 23, 17, 10, 5, 1], // Riga / RigaLu (00026422) · WMO Normals
  "rio-de-janeiro": [31, 31, 30, 28, 26, 25, 25, 26, 27, 28, 28, 30], // Rio de Janeiro · era5_land
  "rome": [12, 13, 16, 19, 23, 28, 31, 32, 27, 22, 17, 13], // Rome / RomaCiampino (00016239) · WMO Normals
  "rotterdam": [6, 7, 10, 14, 18, 21, 23, 23, 19, 15, 10, 7], // Rotterdam / RotterdamTheHagueAp (00006344) · WMO Normals
  "rovaniemi": [-7, -7, -2, 4, 11, 17, 20, 17, 11, 3, -2, -5], // Rovaniemi / RovaniemiLentoasema (00002845) · WMO Normals
  "salvador": [31, 31, 31, 30, 28, 27, 27, 27, 28, 29, 30, 31], // Salvador / SALVADOR_ONDINA (00083229) · WMO Normals
  "salzburg": [3, 6, 10, 16, 19, 23, 24, 24, 20, 14, 8, 4], // Salzburg / Salzburg_Flughafen (00011150) · WMO Normals
  "san-francisco": [14, 16, 17, 19, 20, 22, 23, 23, 24, 22, 18, 14], // San Francisco / SAN_FRANCISCO_INTL_AP (00072494) · WMO Normals
  "san-sebastian": [11, 11, 13, 16, 18, 21, 23, 24, 22, 19, 15, 13], // Donostia / San Sebastián · era5_land 2011–2020
  "santiago": [30, 30, 28, 23, 19, 16, 16, 18, 20, 23, 27, 29], // Santiago / Quintanormalsantiago (00085577) · WMO Normals
  "santiago-de-compostela": [12, 13, 16, 17, 19, 22, 24, 24, 22, 18, 14, 13], // Santiago de Compostela / SANTIAGODECOMPOSTELALABACOLLA (00008042) · WMO Normals
  "santorini": [13, 13, 14, 17, 20, 23, 25, 26, 24, 21, 17, 14], // Firá · era5_land 2011–2020
  "sao-paulo": [27, 27, 26, 25, 22, 22, 22, 23, 24, 25, 25, 26], // São Paulo · era5_land
  "sarajevo": [4, 7, 12, 16, 21, 25, 28, 28, 22, 17, 11, 4], // Sarajevo / SARAJEVO (00014654) · WMO Normals
  "sarande": [12, 13, 16, 19, 23, 27, 31, 32, 27, 22, 18, 13], // Sarandë · era5_land 2011–2020
  "sardinia": [15, 15, 18, 20, 24, 29, 32, 32, 28, 24, 19, 16], // Cagliari / CagliariElmas (00016560) · WMO Normals
  "seoul": [2, 5, 11, 18, 24, 28, 29, 30, 26, 20, 12, 4], // Seoul / Seoul (00047108) · WMO Normals
  "seville": [16, 18, 22, 24, 28, 32, 36, 36, 31, 26, 20, 17], // Sevilla / SEVILLASANPABLO (00008391) · WMO Normals
  "sibiu": [2, 6, 11, 17, 21, 25, 27, 27, 22, 17, 10, 3], // Sibiu / Sibiu (00015260) · WMO Normals
  "singapore": [31, 32, 32, 32, 32, 32, 31, 31, 32, 32, 31, 30], // Singapore / ChangiAirport (00048698) · WMO Normals
  "skopje": [6, 9, 13, 18, 23, 28, 31, 31, 26, 19, 13, 7], // Skopje · era5_land
  "sofia": [4, 6, 11, 17, 21, 25, 28, 28, 23, 18, 11, 5], // Sofia / Sofia (00015614) · WMO Normals
  "split": [11, 12, 15, 18, 23, 28, 31, 31, 25, 20, 16, 12], // Split / SPLIT MARJAN (HRE00105217) · GHCN Daily
  "stavanger": [5, 5, 6, 10, 14, 16, 19, 19, 16, 12, 8, 6], // Stavanger / SOLA (00001415) · WMO Normals
  "stockholm": [1, 1, 5, 11, 16, 21, 24, 22, 17, 10, 5, 2], // Stockholm / Stockholm_Observatoriekullen (00002485) · WMO Normals
  "strasbourg": [5, 7, 12, 17, 21, 24, 26, 26, 22, 16, 9, 6], // Strasbourg / STRASBOURG_ENTZHEIM (00007190) · WMO Normals
  "sydney": [27, 28, 26, 24, 22, 18, 18, 20, 22, 24, 25, 27], // Sydney / SydneyObservatoryHill (00094768) · WMO Normals
  "taipei": [18, 19, 21, 24, 28, 30, 32, 31, 29, 26, 23, 19], // Taipei · era5_land 2011–2020
  "tallinn": [-1, -1, 3, 10, 15, 19, 22, 21, 16, 10, 4, 1], // Tallinn / Tallinn-Harku (00026038) · WMO Normals
  "tangier": [16, 16, 18, 20, 23, 26, 29, 30, 27, 23, 19, 17], // Tangier · era5_land
  "tbilisi": [7, 9, 14, 19, 24, 29, 32, 32, 27, 20, 13, 8], // Tbilisi / Tbilisi (00037445) · WMO Normals
  "tenerife": [22, 22, 22, 23, 25, 27, 29, 30, 29, 27, 24, 23], // Santa Cruz de Tenerife / STACRUZDETENERIFE (00060020) · WMO Normals
  "thessaloniki": [10, 11, 15, 19, 25, 30, 32, 32, 27, 22, 16, 11], // Thessaloníki / THESSALONIKI (GRE00155825) · GHCN Daily
  "timisoara": [4, 7, 13, 19, 24, 27, 30, 30, 24, 18, 12, 5], // Timişoara / Timisoara (00015247) · WMO Normals
  "tirana": [11, 13, 16, 19, 23, 27, 30, 31, 27, 22, 17, 12], // Tirana · era5_land 2011–2020
  "tokyo": [10, 11, 14, 19, 24, 26, 30, 31, 28, 22, 17, 12], // Tokyo / Tokyo (00047662) · WMO Normals
  "toronto": [0, 1, 5, 12, 19, 24, 27, 26, 22, 15, 8, 3], // Toronto / TorontoCity (00071508) · WMO Normals
  "toulouse": [10, 11, 15, 18, 21, 26, 28, 28, 25, 20, 14, 10], // Toulouse / TOULOUSE_BLAGNAC (00007630) · WMO Normals
  "trieste": [9, 10, 13, 18, 22, 27, 29, 29, 24, 19, 14, 10], // Trieste / Trieste (00016110) · WMO Normals
  "troms": [0, -1, 1, 4, 9, 12, 16, 14, 11, 6, 3, 1], // Tromsø / TROMSO_LANGNES (00001025) · WMO Normals
  "tunis": [16, 17, 19, 22, 26, 31, 34, 34, 30, 27, 22, 18], // Tunis / TunisCarthage (00060715) · WMO Normals
  "turin": [7, 8, 13, 17, 20, 25, 27, 27, 23, 17, 11, 7], // Turin · era5_land 2011–2020
  "utrecht": [6, 7, 10, 15, 18, 21, 23, 23, 20, 15, 10, 7], // Utrecht / DeBiltAws (00006260) · WMO Normals
  "valencia": [17, 17, 19, 21, 24, 27, 30, 30, 28, 24, 20, 17], // Valencia / VALENCIA (00008285) · WMO Normals
  "valletta": [15, 14, 15, 17, 20, 24, 27, 28, 26, 23, 20, 16], // Valletta · era5_land
  "vancouver": [5, 7, 9, 12, 16, 18, 22, 22, 19, 13, 8, 5], // Vancouver · era5_land
  "varna": [7, 8, 11, 16, 21, 26, 29, 29, 25, 19, 13, 8], // Varna / Varna (00015552) · WMO Normals
  "venice": [8, 10, 15, 19, 24, 28, 30, 30, 25, 19, 13, 9], // Venice / TrevisoSAngelo (00016099) · WMO Normals
  "verona": [7, 10, 14, 19, 24, 28, 30, 30, 25, 19, 12, 8], // Verona / VeronaVillafranca (00016090) · WMO Normals
  "vienna": [4, 6, 11, 17, 21, 25, 26, 26, 21, 14, 9, 4], // Vienna / Wien_Hohe_Warte (00011035) · WMO Normals
  "vilnius": [-2, 0, 5, 12, 18, 22, 23, 22, 18, 11, 5, 2], // Vilnius · era5_land 2011–2020
  "warsaw": [1, 3, 7, 14, 20, 23, 25, 25, 19, 13, 6, 2], // Warsaw / WarszawaOkecie (00012375) · WMO Normals
  "washington-dc": [7, 9, 14, 20, 25, 30, 32, 31, 27, 21, 14, 9], // Washington / WASHINGTON_REAGAN_AP (00072405) · WMO Normals
  "wroc-aw": [3, 5, 9, 15, 20, 23, 26, 25, 20, 14, 8, 4], // Wrocław / Wroclaw (00012424) · WMO Normals
  "yerevan": [8, 12, 19, 25, 30, 35, 38, 38, 34, 27, 18, 11], // Yerevan / YerevanArabkir (00037789) · WMO Normals
  "zadar": [11, 12, 14, 18, 22, 27, 29, 29, 25, 21, 16, 12], // Zadar / ZADAR (HRE00155185) · GHCN Daily
  "zagreb": [5, 8, 13, 18, 22, 26, 28, 28, 23, 17, 11, 5], // Zagreb / ZagrebMaksimir (00014240) · WMO Normals
  "zakynthos": [14, 14, 15, 18, 21, 25, 27, 28, 26, 22, 19, 15], // Zakynthos · era5_land 2011–2020
  "zaragoza": [11, 14, 18, 20, 25, 30, 33, 32, 27, 22, 15, 11], // Zaragoza / ZARAGOZAAEROPUERTO (00008160) · WMO Normals
  "zurich": [4, 5, 10, 15, 19, 22, 24, 24, 19, 14, 8, 4], // Zürich / ZuerichFluntern (00006660) · WMO Normals
};

export function typicalHighC(destinationId, month) {
  if (!Number.isInteger(month) || month < 1 || month > 12) return null;
  if (!Object.hasOwn(highsByDestination, destinationId)) return null;
  return highsByDestination[destinationId][month - 1];
}
