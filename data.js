const DESTINATIONS=[
{id:'gurez',name:'Gurez Valley',region:'North',desc:'A remote Himalayan valley of river landscapes, mountain villages and quiet scenic roads in Kashmir.',season:'May–Sep',base:24500,climates:['cold','cool'],interests:['nature','adventure','culture'],image:'assets/gurez-valley-reference.jpg'},
{id:'goa',name:'Goa',region:'West',desc:'Beach days, Portuguese quarters, coastal food and easy-going escapes.',season:'Nov–Feb',base:14500,climates:['warm','tropical'],interests:['beach','food','culture','water'],image:'https://images.unsplash.com/photo-1512343879784-a960bf40e7f2?auto=format&fit=crop&w=900&q=80'},
{id:'jaipur',name:'Jaipur',region:'North',desc:'Forts, palaces, craft bazaars and celebrated Rajasthani cuisine.',season:'Oct–Mar',base:12500,climates:['mild','warm'],interests:['heritage','food','culture','shopping'],image:'https://images.unsplash.com/photo-1599661046827-dacff0c0f09a?auto=format&fit=crop&w=900&q=80'},
{id:'kerala',name:'Kerala',region:'South',desc:'Tea gardens, backwaters, greenery and restorative slow travel.',season:'Sep–Mar',base:18500,climates:['tropical','mild'],interests:['nature','wellness','food','water'],image:'https://images.unsplash.com/photo-1602216056096-3b40cc0c9944?auto=format&fit=crop&w=900&q=80'},
{id:'udaipur',name:'Udaipur',region:'West',desc:'Lake views, palace architecture and atmospheric old-city lanes.',season:'Sep–Mar',base:15500,climates:['mild','warm'],interests:['heritage','culture','romance','food'],image:'https://images.unsplash.com/photo-1595658658481-d53d3f999875?auto=format&fit=crop&w=900&q=80'},
{id:'rishikesh',name:'Rishikesh',region:'North',desc:'River-side calm, yoga, Himalayan foothills and outdoor experiences.',season:'Feb–Apr, Sep–Nov',base:11500,climates:['cool','mild'],interests:['nature','spirituality','adventure','wellness'],image:'https://images.unsplash.com/photo-1581793745862-99amme4f2b6b?auto=format&fit=crop&w=900&q=80'},
{id:'varanasi',name:'Varanasi',region:'North',desc:'Ancient ghats, temple lanes, classical music and local food.',season:'Oct–Mar',base:10500,climates:['mild','warm'],interests:['spirituality','heritage','food','culture'],image:'https://images.unsplash.com/photo-1561361513-2d000a50f0dc?auto=format&fit=crop&w=900&q=80'},
{id:'meghalaya',name:'Meghalaya',region:'Northeast',desc:'Waterfalls, living root bridges, green hills and clear rivers.',season:'Oct–Apr',base:19500,climates:['cool','mild'],interests:['nature','adventure','water'],image:'https://images.unsplash.com/photo-1518005020951-eccb494ad742?auto=format&fit=crop&w=900&q=80'},
{id:'agra',name:'Agra',region:'North',desc:'Mughal architecture, gardens and a rich food heritage.',season:'Oct–Mar',base:9500,climates:['mild','warm'],interests:['heritage','culture','food'],image:'https://images.unsplash.com/photo-1564507592333-c60657eea523?auto=format&fit=crop&w=900&q=80'},
{id:'himachal',name:'Himachal',region:'North',desc:'Pine forests, mountain villages and scenic Himalayan drives.',season:'Mar–Jun, Sep–Nov',base:17500,climates:['cool','cold'],interests:['nature','adventure','wellness'],image:'https://images.unsplash.com/photo-1626621341517-bbf3d9990a23?auto=format&fit=crop&w=900&q=80'}
];
const TIERS=[
{id:'gold',name:'Gold',price:0,tag:'Comfort essentials',desc:'A comfortable, uncomplicated getaway.',features:['3-star hotel category','Daily breakfast','Standard local transfers','Flexible add-ons'],factor:1},
{id:'silver',name:'Silver',price:0,tag:'Comfort plus',desc:'Extra comfort and more included experiences.',features:['4-star hotel category','Breakfast and dinner','Local transfers','One guided experience'],factor:1.14},
{id:'diamond',name:'Diamond',price:0,tag:'More to experience',desc:'More included, with room to explore.',features:['Selected stay category','Breakfast, lunch & dinner','Local transfers','Two activity credits (up to ₹1,000 each)','Meal preference selection'],factor:1.16}
];
const STAYS=[
{id:'hotel',name:'Hotel',factor:1,extra:0,desc:'Classic hotel room'},
{id:'resort',name:'Resort',factor:1.12,extra:1800,desc:'Leisure-focused property'},
{id:'villa',name:'Private villa',factor:1.32,extra:3200,desc:'More space and privacy'},
{id:'penthouse',name:'Penthouse',factor:1.55,extra:5200,desc:'Premium private stay'}
];
const STAR_FACTORS={'3':1,'4':1.28,'5':1.68};
const FOOD=[
{id:'vegetarian',name:'Vegetarian',daily:0},{id:'nonveg',name:'Non-vegetarian',daily:250},
{id:'vegan',name:'Vegan',daily:300},{id:'seafood',name:'Seafood',daily:550},
{id:'jain',name:'Jain meals',daily:350},{id:'mixed',name:'No preference',daily:0}
];
const ACTIVITIES=[
{id:'nature',name:'Nature & sightseeing',price:900,tag:'nature'},
{id:'adventure',name:'Adventure experiences',price:1800,tag:'adventure'},
{id:'water',name:'Water activities',price:1600,tag:'water'},
{id:'heritage',name:'Heritage & guided tours',price:1100,tag:'heritage'},
{id:'wellness',name:'Wellness / yoga',price:1200,tag:'wellness'},
{id:'food',name:'Food walk / local tasting',price:950,tag:'food'},
{id:'shopping',name:'Local shopping trail',price:600,tag:'shopping'},
{id:'culture',name:'Cultural evening',price:1300,tag:'culture'}
];
const EXTRAS=[
{id:'airport',name:'Airport / station pickup',price:1800,unit:'per trip'},
{id:'guide',name:'Private local guide',price:2200,unit:'per day'},
{id:'insurance',name:'Basic travel cover estimate',price:350,unit:'per person'}
];
