// Relative cost of a budget visit (shared private accommodation, meals,
// local transport). Broad judgement bands, not quotes or cash surcharges.
// City overrides beat country defaults. Cross-check European extremes with
// https://www.postoffice.co.uk/travel-money/guides/city-costs-barometer
const countries = {
 Low: ['Algeria','Poland','Latvia','Lithuania','Bosnia and Herzegovina','Serbia','Albania','North Macedonia','Bulgaria','Romania','Georgia','Armenia','Azerbaijan','Morocco','Tunisia','Egypt','Peru','Colombia','India','Thailand','Vietnam','Sri Lanka','Indonesia','Moldova','Kosovo'],
 Medium: ['Jordan','Cape Verde','Gibraltar','Italy','Montenegro','Greece','Portugal','Spain','France','Belgium','Germany','Austria','Czechia','Hungary','Estonia','Croatia','Slovenia','Türkiye','Cyprus','Malta','Brazil','Argentina','Chile','Mexico','South Africa','Kenya','Senegal','Ghana','Japan','South Korea','Taiwan','Slovakia'],
 High: ['Netherlands','Denmark','Sweden','Norway','Iceland','Finland','Ireland','United Kingdom','Switzerland','Luxembourg','Australia','United States','Canada','New Zealand','Singapore']
};
const countryTier=new Map(Object.entries(countries).flatMap(([k,list])=>list.map(c=>[c,k])));
const cityTier=new Map();
for(const [k,places] of Object.entries({
 Low:'vilnius podgorica riga lille strasbourg izmir skopje kosice salvador medellin oaxaca',
 Medium:'ljubljana naples eindhoven malmo warsaw marrakech antalya istanbul cappadocia sarande',
 High:'copenhagen venice florence rome milan santorini mykonos barcelona madrid ibiza paris nice chamonix biarritz munich salzburg dubrovnik tokyo'
}))for(const id of places.split(' '))cityTier.set(id,k);
const beachPeak=new Set('sardinia split mallorca menorca kotor budva montenegrin-coast naxos kefalonia corfu'.split(' '));
export function costTier(t){
 const id=t.destination_id||t.id;
 if(beachPeak.has(id)&&[7,8].includes(t.month))return 'High';
 return cityTier.get(id)??countryTier.get(t.country)??'Medium';
}
export const knownCostCountry=c=>countryTier.has(c);
