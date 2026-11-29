const {test}=require('node:test');const assert=require('node:assert/strict');const {parse,convert}=require('../scripts/ac3d.cjs'),{types,codes}=require('../scripts/flightgear-map.cjs'),O=require('../src/operations.js');
const fixture=`AC3Db
MATERIAL "white" rgb 1 1 1 amb 0 0 0 emis 0 0 0 spec 0 0 0 shi 0 trans 0
OBJECT world
kids 1
OBJECT group
name "model"
loc 10 2 3
kids 2
OBJECT poly
name "body"
texture "C:/paint/airliner.png"
numvert 6
-20 1 0
20 1 0
0 1 -18
0 1 18
18 11 0
0 0 0
numsurf 3
SURF 0x30
mat 0
refs 3
0 0 0
2 0.1 0.9
1 1 0
SURF 0x30
mat 0
refs 3
0 0 0
1 1 0
3 0.9 1
SURF 0x30
mat 0
refs 3
1 1 0
4 1 1
5 0 0
kids 0
OBJECT poly
name "landing gear"
texture "C:/paint/airliner.png"
numvert 3
0 0 0
0 1 0
1 0 0
numsurf 1
SURF 0x30
mat 0
refs 3
0 0 0
1 0 1
2 1 0
kids 0
`;
test('AC3D importer retains UVs, local transforms, correct nose and separate gear',()=>{const p=parse(fixture),m=convert(p,40,36);assert.equal(p.objects.length,2);assert.equal(m.nose,-1);assert.deepEqual(m.bounds,[40,11,36]);assert.equal(m.triangles,4);assert.equal(m.groups.length,2);assert.ok(m.gear);const body=m.groups.find(g=>!g.gear),d=body.data;assert.equal(d[2],20);assert.equal(d[8],18);assert.equal(d[14],.1);assert.equal(d[15],.9);assert.equal(d[1],1);assert.ok(d.every(Number.isFinite))});
test('every existing aircraft type and scheduled airline has explicit source mapping',()=>{assert.equal(Object.keys(types).length,18);for(const f of O.flights){assert.ok(types[f.type],f.type);assert.ok(codes[f.code],f.code)}assert.equal(types.B777F.file,'77F.ac');assert.equal(types.B767F.file,'76Y.ac');assert.equal(types.B747F.file,'74N.ac');assert.equal(types.A220.file,'223.ac')});
