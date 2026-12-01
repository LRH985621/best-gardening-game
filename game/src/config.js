// Mossbell Valley — config.js
// Every tuning number in the game lives here: crops, seasons, orders,
// upgrades, medals, weather and economy. No logic, only tables.

'use strict';

// ---------------------------------------------------------------- seasons

var SEASONS = [
  { id: 'spring', name: 'Spring', cn: '春', color: '#7ec850', light: '#e8f7d8', days: 10,
    blurb: 'Spring: beans & greens x2' },
  { id: 'summer', name: 'Summer', cn: '夏', color: '#f2a93b', light: '#fdf0d0', days: 10,
    blurb: 'Summer: melons & peppers x2' },
  { id: 'autumn', name: 'Autumn', cn: '秋', color: '#d97b2f', light: '#fbe8d2', days: 10,
    blurb: 'Autumn: mushrooms & pumpkins x2' },
  { id: 'winter', name: 'Winter', cn: '冬', color: '#7fb3d9', light: '#dceefb', days: 10,
    blurb: 'Winter: turnips x2 — most crops stall' },
];
var DAYS_PER_SEASON = 10;
var SEASONS_PER_YEAR = 4;
var YEAR_DAYS = DAYS_PER_SEASON * SEASONS_PER_YEAR; // 40

// ---------------------------------------------------------------- crops
// growDays: watered days to reach ready. yield: units per harvest.
// seedPrice / sellPrice: coins. season: pays DOUBLE when sold in-season.
// noGrow: seasons where the crop refuses to grow at all (shown in bed).
// art: shape key used by crops.js to draw all 4 growth stages.

var CROPS = [
  { id: 'mossbell',  name: 'Mossbell',   cn: '苔铃',   art: 'bell',     growDays: 3, yield: 2, seedPrice: 8,  sellPrice: 14, season: 'spring', noGrow: [],            color: '#4ecdc4', dark: '#1f7a72', desc: 'Valley signature flower. Rings like a tiny bell at dawn.' },
  { id: 'dewlettuce',name: 'Dew Lettuce',cn: '露菜',   art: 'lettuce',  growDays: 2, yield: 2, seedPrice: 5,  sellPrice: 8,  season: 'spring', noGrow: ['winter'],   color: '#8fd14f', dark: '#3f7a1e', desc: 'Fastest crop in the valley. Two days, dinner ready.' },
  { id: 'starcarrot',name: 'Star Carrot',cn: '星萝卜', art: 'carrot',   growDays: 4, yield: 3, seedPrice: 8,  sellPrice: 10, season: 'spring', noGrow: [],            color: '#ff8c42', dark: '#b34d12', desc: 'Sweet roots shaped like little stars.' },
  { id: 'honeybean', name: 'Honey Bean', cn: '蜜豆',   art: 'bean',     growDays: 5, yield: 4, seedPrice: 11, sellPrice: 9,  season: 'spring', noGrow: ['winter'],   color: '#e8c547', dark: '#8a6d1d', desc: 'Climbing vine. Four pods a plant, bees love it.' },
  { id: 'sunpetal',  name: 'Sunpetal',   cn: '阳瓣',   art: 'petal',    growDays: 4, yield: 2, seedPrice: 10, sellPrice: 16, season: 'summer', noGrow: ['winter'],   color: '#ffd93d', dark: '#c98f00', desc: 'Follows the sun all day. Petals press into dye.' },
  { id: 'moonmelon', name: 'Moonmelon',  cn: '月瓜',   art: 'melon',    growDays: 6, yield: 1, seedPrice: 22, sellPrice: 55, season: 'summer', noGrow: ['winter'],   color: '#d9f2e6', dark: '#5da88a', desc: 'Pale, heavy, sweet. One melon feeds a family.' },
  { id: 'emberpepper',name:'Ember Pepper',cn:'焰椒',  art: 'pepper',   growDays: 5, yield: 3, seedPrice: 14, sellPrice: 12, season: 'summer', noGrow: ['winter'],   color: '#e63946', dark: '#8f1420', desc: 'Hot enough to warm a winter stew.' },
  { id: 'thundercorn',name:'Thunder Corn',cn:'雷玉米', art: 'corn',     growDays: 6, yield: 3, seedPrice: 16, sellPrice: 18, season: 'summer', noGrow: ['winter','autumn'], color: '#f4d35e', dark: '#9c7a10', desc: 'Grows tall after every storm. Crackles when ripe.' },
  { id: 'glowcap',   name: 'Glowcap',    cn: '光菇',   art: 'mushroom', growDays: 3, yield: 3, seedPrice: 12, sellPrice: 11, season: 'autumn', noGrow: ['summer'],   color: '#9b5de5', dark: '#5b2d91', desc: 'Glows soft violet in the mist. Lights the night beds.' },
  { id: 'cloudberry',name: 'Cloudberry', cn: '云莓',   art: 'berry',    growDays: 7, yield: 2, seedPrice: 20, sellPrice: 40, season: 'autumn', noGrow: ['winter'],   color: '#f1fa8c', dark: '#8a9a2e', desc: 'White berries that taste like cold cloud.' },
  { id: 'ironpumpkin',name:'Iron Pumpkin',cn:'铁南瓜', art: 'pumpkin',  growDays: 8, yield: 1, seedPrice: 26, sellPrice: 70, season: 'autumn', noGrow: ['winter'],   color: '#f4842c', dark: '#8a3d0a', desc: 'Hard as iron, huge as a barrel. The valley prize crop.' },
  { id: 'frostturnip',name:'Frost Turnip',cn:'霜芜菁', art: 'turnip',   growDays: 4, yield: 2, seedPrice: 9,  sellPrice: 15, season: 'winter', noGrow: ['summer'],   color: '#e8e8f2', dark: '#6a6a8a', desc: 'Sweetens after frost. The only crop that loves winter.' },
];

function cropById(id) {
  for (var i = 0; i < CROPS.length; i++) if (CROPS[i].id === id) return CROPS[i];
  return null;
}
function seasonOf(day) { // day 1..40
  return SEASONS[Math.floor((day - 1) / DAYS_PER_SEASON) % SEASONS_PER_YEAR];
}
function seasonDayOf(day) { return ((day - 1) % DAYS_PER_SEASON) + 1; }
function seasonIndexOf(day) { return Math.floor((day - 1) / DAYS_PER_SEASON) % SEASONS_PER_YEAR; }

// ---------------------------------------------------------------- tools

var TOOLS = [
  { id: 'trowel', name: 'Trowel',  cn: '种', key: '1', hint: 'Click a bed to plant the selected seed' },
  { id: 'can',    name: 'Watering Can', cn: '浇水', key: '2', hint: 'Click a bed to water it (+40 moisture)' },
  { id: 'hoe',    name: 'Hoe',     cn: '锄', key: '3', hint: 'Click a bed to clear weeds & pests' },
  { id: 'basket', name: 'Basket',  cn: '收', key: '4', hint: 'Click a ready crop to harvest it' },
];

// ---------------------------------------------------------------- economy

var ECON = {
  startCoins: 60,
  startSeeds: { mossbell: 3, dewlettuce: 3, starcarrot: 2, honeybean: 2 },
  waterPerCan: 40,          // moisture added per watering
  waterPerCanUpgraded: 65,
  moistureDryPerDay: 25,    // moisture lost overnight
  moistureNeed: 30,         // below this a crop stalls
  overwaterAt: 95,          // above this, rot risk
  rotChance: 0.15,          // per overwatered bed per day
  fertBonus: 0.5,           // extra growth per day while fertilized
  marketDrift: 0.2,         // daily price drift +/-20%
  seasonSellBonus: 2,       // in-season crops sell for double
  bedPrice: 150,            // extra beds upgrade
  extraBeds: 8,             // 16 -> 24 beds
  startingBeds: 16,
};

// ---------------------------------------------------------------- upgrades (tool & bed shop)

var UPGRADES = [
  { id: 'can2',    name: 'Brass Can Mk II',  cn: '铜水壶', price: 90,  desc: 'Watering adds +65 moisture.', max: 1 },
  { id: 'beds',    name: 'Terrace Beds',     cn: '梯田',   price: 150, desc: '+8 beds: the garden grows 16 → 24.', max: 1 },
  { id: 'sprinkler',name:'Mist Sprinkler',   cn: '喷雾器', price: 200, desc: 'All beds +25 moisture each morning.', max: 1 },
  { id: 'compost', name: 'Compost Bin',      cn: '堆肥桶', price: 80,  desc: 'Spoiled crops become fertilizer.', max: 1 },
  { id: 'fertsack',name: 'Fertilizer Sack',  cn: '肥料袋', price: 70,  desc: '3 random beds gain fertilizer daily.', max: 1 },
  { id: 'basket2', name: 'Lucky Basket',     cn: '幸运篮', price: 120, desc: '+1 yield on harvest, 25% chance.', max: 1 },
];

// ---------------------------------------------------------------- orders (12 garden contracts)

var ORDERS = [
  { id: 'o1',  crop: 'dewlettuce',  qty: 6,  season: 'spring', reward: 60,  medal: 1, text: 'Deliver 6 Dew Lettuce before Spring ends' },
  { id: 'o2',  crop: 'mossbell',    qty: 5,  season: 'spring', reward: 90,  medal: 1, text: 'Deliver 5 Mossbell before Spring ends' },
  { id: 'o3',  crop: 'honeybean',   qty: 8,  season: 'spring', reward: 100, medal: 1, text: 'Deliver 8 Honey Bean before Spring ends' },
  { id: 'o4',  crop: 'sunpetal',    qty: 6,  season: 'summer', reward: 110, medal: 1, text: 'Deliver 6 Sunpetal before Summer ends' },
  { id: 'o5',  crop: 'moonmelon',   qty: 3,  season: 'summer', reward: 160, medal: 2, text: 'Deliver 3 Moonmelon before Summer ends' },
  { id: 'o6',  crop: 'emberpepper', qty: 9,  season: 'summer', reward: 120, medal: 1, text: 'Deliver 9 Ember Pepper before Summer ends' },
  { id: 'o7',  crop: 'glowcap',     qty: 9,  season: 'autumn', reward: 110, medal: 1, text: 'Deliver 9 Glowcap before Autumn ends' },
  { id: 'o8',  crop: 'ironpumpkin', qty: 2,  season: 'autumn', reward: 180, medal: 2, text: 'Deliver 2 Iron Pumpkin before Autumn ends' },
  { id: 'o9',  crop: 'cloudberry',  qty: 4,  season: 'autumn', reward: 150, medal: 1, text: 'Deliver 4 Cloudberry before Autumn ends' },
  { id: 'o10', crop: 'frostturnip', qty: 8,  season: 'winter', reward: 130, medal: 1, text: 'Deliver 8 Frost Turnip before Winter ends' },
  { id: 'o11', crop: 'mossbell',    qty: 10, season: 'winter', reward: 200, medal: 2, text: 'Deliver 10 Mossbell before Winter ends' },
  { id: 'o12', crop: 'thundercorn', qty: 6,  season: 'summer', reward: 170, medal: 2, text: 'Deliver 6 Thunder Corn before Summer ends' },
];

// ---------------------------------------------------------------- medals (7)

var MEDALS = [
  { id: 'm_first',   name: 'First Sprout',    cn: '第一芽', desc: 'Harvest your first crop',            test: function (s) { return s.stats.harvested >= 1; } },
  { id: 'm_rich',    name: 'Valley Trader',   cn: '谷集商人', desc: 'Earn 300 coins in total',         test: function (s) { return s.totalEarned >= 300; } },
  { id: 'm_orders',  name: 'Contract Keeper', cn: '契约守护', desc: 'Complete 3 garden contracts',    test: function (s) { return s.stats.ordersDone >= 3; } },
  { id: 'm_season',  name: 'Season Survivor', cn: '四季行者', desc: 'Finish a whole season (10 days)', test: function (s) { return s.day > 10; } },
  { id: 'm_harvest', name: 'Bountiful Hands', cn: '丰收之手', desc: 'Harvest 50 crops in one year',   test: function (s) { return s.stats.harvested >= 50; } },
  { id: 'm_master',  name: 'Master Gardener', cn: '园艺大师', desc: 'Grow all 12 crops at least once', test: function (s) { return s.grownCrops.size >= 12; } },
  { id: 'm_year',    name: 'Year of Mossbell',cn: '苔铃之年', desc: 'Complete the 40-day year',        test: function (s) { return s.day > YEAR_DAYS; } },
];

// ---------------------------------------------------------------- weather

var WEATHER = [
  { id: 'sunny',  name: 'Sunny',  cn: '晴', weight: 5, water: 0,  color: '#f2a93b', desc: 'Bright sun. Beds dry faster.' },
  { id: 'cloudy', name: 'Cloudy', cn: '阴', weight: 3, water: 0,  color: '#8a9aab', desc: 'Soft grey light. Beds dry slowly.' },
  { id: 'rain',   name: 'Rain',   cn: '雨', weight: 2, water: 40, color: '#5b8dd9', desc: 'Rain waters every bed +40 free!' },
];

// ---------------------------------------------------------------- palette

var PAL = {
  sky: '#bfe3d0', skyTop: '#9fd0c0',
  soil: '#8a6a45', soilDark: '#54371f', soilWet: '#3e2812',
  bedEdge: '#8a6a42',
  grass: '#79b657', grassDark: '#5d9a42',
  panel: '#f7f3e6', panelDark: '#efe7cf', ink: '#2e2a20', inkSoft: '#6b6252',
  gold: '#e8a13a', red: '#d64545', green: '#4d9e4d', blue: '#4a7fb5',
  white: '#fffdf5', shadow: 'rgba(40,30,15,0.25)',
};
