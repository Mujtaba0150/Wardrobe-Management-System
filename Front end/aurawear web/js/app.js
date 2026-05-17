let state = {
  screen:"splash",
  detailItem:WARDROBE[0],
  thriftItem:THRIFT[0],
  quizStep:0,
  quizSel:[],
  wardFilter:"All",
  swipeIdx:0,
  todayOutfit:[],
  savedOutfits:[
    {
      name:"Office Monday",
      items:[1,6],
      date:"24 Apr"
    },
    {
      name:"Casual Friday",
      items:[3,5],
       date:"19 Apr"
    }
  ],
  outfitView:"picker",
  thriftTab:"browse",
  searchQ:"",
  activeTags:[],
  toggles:{
    contrast:false,
    largeText:true,
    screenReader:false,
    reduceMotion:false
  },
  itemStatus:{},
  favs:[],
  price:"",
  cond:"Good",
  listTarget:null,
  autoTags:[],
  uploadDone:false,
  quizNote:"",
  listingItem:null
};

function go(s) {
  state.screen = s;
  render();
}

const screens = {
  splash: renderSplash,
  quiz: renderQuiz,
  home: renderHome,
  wardrobe: renderWardrobe,
  detail: renderDetail,
  additem: renderAddItem,
  outfit: renderOutfit,
  thrift: renderThrift,
  thriftdetail: renderThriftDetail,
  listitem: renderListItem,
  search: renderSearch,
  profile: renderProfile
};

const screenLabels = [
  ["splash","Splash"],
  ["quiz","Quiz"],
  ["home","Home"],
  ["wardrobe","Wardrobe"],
  ["detail","Item Detail"],
  ["additem","Add Item"],
  ["outfit","Outfit"],
  ["thrift","Thrift"],
  ["thriftdetail","Listing"],
  ["listitem","List Item"],
  ["search","Search"],
  ["profile","Profile"]
];

function render() {

  const fn = screens[state.screen] || renderHome;

  document.getElementById("root").innerHTML = `
    <div class="slide" style="display:flex;flex-direction:column;height:100%;overflow:hidden">
      ${fn()}
    </div>
  `;

  const strip = document.getElementById("navstrip");
 strip.innerHTML = screenLabels.map(([k,l])=>`
    <button class="${state.screen===k?'cur':''}" onclick="go('${k}')">
      ${l}
    </button>
  `).join("");
}

window.go = go;

render();