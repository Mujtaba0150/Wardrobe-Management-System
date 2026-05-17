const S = {
  sage50:"#E8F4EE",
  sage200:"#9FD2B9",
  sage600:"#0F6E56",
  sage900:"#042C1B",

  cream50:"#FAF0E8",
  cream200:"#F0D5BB",

  blush50:"#FBEAF0",
  blush200:"#ECC0D2",
  blush600:"#993556",

  grey50:"#F1EFE8",
  grey100:"#D3D1C7",
  grey400:"#888780",
  grey700:"#444441",

  dark:"#2C2C2A",
  white:"#FFFFFF",
  success:"#3B6D11",
  warning:"#854F0B",
  danger:"#A32D2D",

  successBg:"#EAF3DE",
  warningBg:"#FAEEDA",
  dangerBg:"#FCEBEB",
  infoBg:"#E6F1FB"
};

const statusMap = {
  "Clean": [S.successBg, S.success],
  "Dirty": [S.dangerBg, S.danger],
  "Wash": [S.warningBg, S.warning],
  "At cleaner":["#E6F1FB","#185FA5"],
  "Unavailable":["#E6F1FB","#185FA5"],
  "Away":["#E6F1FB","#185FA5"]
};
const WARDROBE = [
  {id:1,name:"Blue Oxford Shirt",tags:["Western","Fitted","Cotton","Blue"],worn:8,price:600,status:"Clean",bg:S.cream50,emoji:"👔"},
  {id:2,name:"Beige Shalwar Kameez",tags:["Eastern","Loose","Cotton","Beige"],worn:3,price:2800,status:"At cleaner",bg:S.blush50,emoji:"👘"},
  {id:3,name:"Black Slim Chinos",tags:["Western","Fitted","Cotton","Black"],worn:15,price:1800,status:"Clean",bg:S.grey50,emoji:"👖"},
  {id:4,name:"Floral Kurta",tags:["Eastern","Relaxed","Cotton","Floral"],worn:1,price:3500,status:"Dirty",bg:S.blush50,emoji:"👗"},
  {id:5,name:"Linen Blazer",tags:["Western","Fitted","Linen","Navy"],worn:4,price:5500,status:"Clean",bg:S.sage50,emoji:"🧥"},
  {id:6,name:"White Dress Shirt",tags:["Western","Fitted","Cotton","White"],worn:6,price:2200,status:"Clean",bg:S.cream50,emoji:"👔"},
];
const THRIFT = [
  {id:1,name:"Linen Blazer (S)",tags:["Western","M"],price:1200,cond:"Good",seller:"@zeynab.w",bg:S.cream50,emoji:"🧥"},
  {id:2,name:"Embroidered Dupatta",tags:["Eastern","One size"],price:450,cond:"Like new",seller:"@sana.style",bg:S.blush50,emoji:"🧣"},
  {id:3,name:"Vintage Denim Jacket",tags:["Western","L"],price:900,cond:"Good",seller:"@retro.pk",bg:S.grey50,emoji:"🧥"},
  {id:4,name:"Silk Shalwar Kameez",tags:["Eastern","M"],price:1800,cond:"Excellent",seller:"@closet.pk",bg:S.sage50,emoji:"👘"},
];
const QUIZ = [
  {q:"What's your\naesthetic vibe?",sub:"Pick up to 2",opts:[{l:"Minimal",s:"Clean & quiet",bg:S.cream50},{l:"Maximalist",s:"Bold & expressive",bg:S.blush50},{l:"Streetwear",s:"Urban & casual",bg:S.grey50},{l:"Ethnic",s:"Traditional roots",bg:S.cream50},{l:"Fusion",s:"East meets West",bg:S.sage50},{l:"Formal",s:"Sharp & polished",bg:S.grey50}]},
  {q:"How do you prefer\nyour fits?",sub:"Pick one",opts:[{l:"Loose",s:"Relaxed & free",bg:S.sage50},{l:"Relaxed",s:"Not too tight",bg:S.cream50},{l:"Fitted",s:"Tailored & sharp",bg:S.blush50}]},
  {q:"Your colour\npersonality?",sub:"Pick up to 2",opts:[{l:"Cool tones",s:"Blues & greens",bg:S.sage50},{l:"Warm tones",s:"Reds & browns",bg:S.cream50},{l:"Neutrals",s:"Black, white, beige",bg:S.grey50},{l:"All of it",s:"More the merrier",bg:S.blush50}]},
  {q:"Wardrobe\nbreakdown?",sub:"Pick one",opts:[{l:"Mostly casual",s:"Everyday comfort",bg:S.cream50},{l:"Mix of both",s:"Adaptable wardrobe",bg:S.sage50},{l:"Mostly formal",s:"Work & events",bg:S.blush50}]},
  {q:"How green\nare you?",sub:"Pick one",opts:[{l:"Very conscious",s:"Sustainability first",bg:S.sage50},{l:"Trying to be",s:"Getting better",bg:S.cream50},{l:"Not yet",s:"Just starting out",bg:S.grey50}]},
];