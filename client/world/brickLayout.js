// PLATEAU 2025 gives a single outline for the corner pavilion. At street
// level there are two shops separated by a public diagonal underpass.
// Source for orientation: Tokyo Marathon 2023 spectator map, 1F inset D.
export const brickId='bldg_469141f7-21ba-4852-a57c-1efd324de70a';
export const brickWalk=[[-103.5,378.58],[-87.15,362.7],[-75.81,351.24],[-64,346.28],[-36,346.28]];
export function shops(b){
 const a=b.p;
 // Points 6 to 8 form the courtyard end of the upper bridge. Keep all
 // outer edges on the survey and cut only the opening between the shops.
 const flower=[...a.slice(0,7),[-86.38,356.52],[-91.36,361.42],[-94.14,362.93],a[16]];
 const bakery=[a[8],...a.slice(9,13),[-87.18,367.32],[-86.05,365.54]];
 return [flower,bakery]
}
