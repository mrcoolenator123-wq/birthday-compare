// Run: node tests/test.js
const assert=require("assert"),C=require("../js/core.js"),d=require("../data/venues.json");
assert.deepStrictEqual(C.validate(d),[]);
const pk=id=>d.packages.find(p=>p.id===id);
const base={date:"2027-02-06",kids:15,adults:10,add:[],adultFood:false}; // a Saturday
const fake={priceType:"per_child",weekday:100,weekend:120,minChildren:10,birthdayChildFree:true,weekdayDiscount:.1,socksPerChild:10,vat:"add_5",items:{decor:["opt",200,"flat"]},adultFree:null};
assert.strictEqual(C.cost(fake,{...base,kids:8}).total,(1200+80)*1.05,"minimum applies, then socks and VAT");
assert.strictEqual(C.cost(fake,{...base,date:"2027-02-08",kids:11,add:["decor"]}).total,(1000-100+110+200)*1.05);
assert.deepStrictEqual(C.cost(fake,{...base,add:["cake"]}).unknown,["cake"],"unknown items are never assumed free");
assert.strictEqual(C.cost({...fake,weekend:null},base),null,"not offered that day");
for(const p of d.packages)for(const date of ["2027-02-06","2027-02-08"]){const c=C.cost(p,{...base,date,add:Object.keys(C.ITEMS),adultFood:true});if(c)assert(Number.isFinite(c.total)&&c.total>0,p.id)}
assert(C.validate({venues:[],packages:[{...pk(d.packages[0].id),weekday:0}]}).length>0);
assert.deepStrictEqual(C.validate(require("../data/demo.json")),[]);
assert(!d.demo&&!d.packages.some(p=>/demo/i.test(p.name+p.source)),"demo records must stay out of venues.json");
const places=require("../data/places.json");
for(const v of d.venues)assert(v.home||places.cities.find(c=>c.id===v.city)?.areas[v.area],`${v.name}: area "${v.area}" is not in places.json`);
console.log(`OK: ${d.venues.length} venues, ${d.packages.length} packages`);
