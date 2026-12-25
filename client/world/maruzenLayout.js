// https://image.honto.jp/store_floormap/1/72000.jpg
// The printed guide faces the reader at the first floor entrance. The
// longer upper floors extend south towards Tokyo Station. Spans are
// estimated to fit the model, not measured from a construction plan.
const upper=[[10,-49,54,0]];
export const storeBounds={
 1:[[10,-46,52,-17]],2:[[10,-49,54,-15]],3:upper,4:upper
};
export const storeFlights=[
 {n:1,x:24,z:-37,dir:1,axis:'x'},
 {n:2,x:24,z:-41.5,dir:1,axis:'x'},
 {n:3,x:24,z:-37,dir:1,axis:'x'},
 {n:3,x:22,z:-10,dir:1,axis:'x'}
];
