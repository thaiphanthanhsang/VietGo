// Trang bản đồ MapLibre GL (mã nguồn mở) với nền OpenFreeMap (dữ liệu © OpenStreetMap contributors), không cần API key.
// Chạy trong WebView của app (Android/iOS). Giao thức nhắn tin xem map/mapTypes.ts.
const MAPLIBRE = 'https://unpkg.com/maplibre-gl@4.7.1/dist';
const STYLE = 'https://tiles.openfreemap.org/styles/liberty';
/** Màu nền chung cho mọi thứ ngoài lãnh thổ Việt Nam (biển + nước khác), để Việt Nam nổi trên nền trơn. */
export const MAP_BG = '#D3E6F7';

const script = String.raw`(function(){
var isNative=!!window.ReactNativeWebView;
function send(m){var s=JSON.stringify(m);if(isNative)window.ReactNativeWebView.postMessage(s);else if(window.parent)window.parent.postMessage(s,'*');}
window.onerror=function(msg){send({type:'error',message:String(msg)});};
if(!window.maplibregl){send({type:'error',message:'Không tải được MapLibre'});return;}
var BOLD=['Noto Sans Bold'],ITALIC=['Noto Sans Italic'];
var ready=false,queue=[];
// Vùng biển chứa quần đảo Hoàng Sa và Trường Sa: ẩn mọi nhãn của bản đồ nền ở đây (dữ liệu nền có thể ghi tên do nước khác đặt),
// chỉ hiển thị nhãn của app. Hình dạng đảo vẫn giữ nguyên.
var SEA={type:'Polygon',coordinates:[[[110.6,6],[118.5,6],[118.5,18.6],[110.6,18.6],[110.6,6]]]};
var VN_BOUNDS=[[102.1,8.2],[109.9,23.4]];
// Bảng màu VietGo cho bản đồ nền (teal + kem + coral). Sửa ở đây để đổi màu toàn bản đồ.
var THEME={land:'#FFFCF7',bg:'__BG__',neighbor:'__BG__',water:'__BG__',waterway:'#9DD8DF',green:'#F1F7EF',wetland:'#D7EFEF',sand:'#F6ECD6',residential:'#F7F2E9',building:'#EEE7DB'};
function paint(id,prop,val){if(map.getLayer(id)){try{map.setPaintProperty(id,prop,val);}catch(e){}}}
function theme(){
  paint('background','background-color',THEME.land);
  if(map.getLayer('natural_earth'))map.setLayoutProperty('natural_earth','visibility','none');
  paint('water','fill-color',THEME.water);
  ['waterway_river','waterway_other','waterway_tunnel'].forEach(function(id){paint(id,'line-color',THEME.waterway);});
  ['park','landcover_wood','landcover_grass'].forEach(function(id){paint(id,'fill-color',THEME.green);paint(id,'fill-outline-color',THEME.green);paint(id,'fill-opacity',1);});
  paint('landcover_wetland','fill-color',THEME.wetland);paint('landcover_sand','fill-color',THEME.sand);
  paint('landuse_residential','fill-color',THEME.residential);paint('building','fill-color',THEME.building);
  // Ẩn ranh giới cấp tỉnh/huyện của nền (có thể là ranh giới cũ, không khớp 34 tỉnh của app), viền công viên và đường tranh chấp.
  ['boundary_3','boundary_disputed','park_outline'].forEach(function(id){if(map.getLayer(id))map.setLayoutProperty(id,'visibility','none');});
  paint('boundary_2','line-color','#B7C8D8');
  // Nền trơn: ẩn tên biển và tên quốc gia của bản đồ nền; app tự đặt nhãn biển/đảo của mình.
  ['water_name_point_label','water_name_line_label','label_country_1','label_country_2','label_country_3'].forEach(function(id){if(map.getLayer(id))map.setLayoutProperty(id,'visibility','none');});
}
var placeMarkers=[],meMarker=null;
function setMe(m){
  if(!meMarker){var el=document.createElement('div');
    el.innerHTML='<div style="position:absolute;left:-22px;top:-22px;width:44px;height:44px;border-radius:50%;background:rgba(0,141,155,.18)"></div><div class="dot" style="position:absolute;left:-9px;top:-9px;width:18px;height:18px;border-radius:50%;border:3px solid #fff;box-shadow:0 1px 4px rgba(0,0,0,.3)"></div>';
    meMarker=new maplibregl.Marker({element:el,anchor:'center'}).setLngLat([m.lng,m.lat]).addTo(map);}
  meMarker.setLngLat([m.lng,m.lat]);meMarker.getElement().querySelector('.dot').style.background=m.sample?'#8498A0':'#008D9B';
}
function clearPlaceMarkers(){placeMarkers.forEach(function(m){m.remove();});placeMarkers=[];}
function placeMarker(p,selected){
  var size=selected?60:44,el=document.createElement('div');
  el.style.cssText='width:'+size+'px;height:'+size+'px;border-radius:50%;border:3px solid '+(selected?'#FF7164':'#008D9B')+';background:#E3F6F5 center/cover no-repeat;box-shadow:0 4px 10px rgba(23,62,71,.25);cursor:pointer;transition:width .2s,height .2s';
  if(p.image)el.style.backgroundImage='url("'+p.image+'")';
  else if(p.emoji){var e=selected?46:34;el.style.width=el.style.height=e+'px';el.style.background=p.color||'#FF7164';el.style.borderColor=selected?'#162E3A':'#FFFFFF';
    el.style.display='flex';el.style.alignItems='center';el.style.justifyContent='center';el.style.fontSize=(selected?24:17)+'px';el.textContent=p.emoji;}
  else{el.style.background=p.color||'#FF7164';el.style.width=el.style.height=(selected?32:24)+'px';el.style.borderColor=selected?'#162E3A':'#FFFFFF';}
  el.addEventListener('click',function(ev){ev.stopPropagation();send({type:'place',id:p.id});});
  return new maplibregl.Marker({element:el,anchor:'center'}).setLngLat([p.lng,p.lat]).addTo(map);
}
var map=new maplibregl.Map({container:'map',style:'__STYLE__',center:[106.3,16.2],zoom:4.4,minZoom:4,maxZoom:17,
  maxBounds:[[96,3],[121,26]],attributionControl:{compact:true},dragRotate:false,pitchWithRotate:false});
map.touchZoomRotate.disableRotation();
map.on('error',function(e){var m=e&&e.error&&e.error.message;if(m&&!ready)send({type:'error',message:m});});
function fc(items){return{type:'FeatureCollection',features:items.map(function(p){return{type:'Feature',properties:p,geometry:{type:'Point',coordinates:[p.lng,p.lat]}};})};}
function localize(){map.getStyle().layers.forEach(function(l){
  if(l.type!=='symbol')return;
  if(l.layout&&l.layout['text-field']){try{map.setLayoutProperty(l.id,'text-field',['coalesce',['get','name:vi'],['get','name']]);}catch(e){}}
  var f=map.getFilter(l.id);var hide=['!',['within',SEA]];
  try{map.setFilter(l.id,f?['all',f,hide]:hide);}catch(e){try{map.setLayoutProperty(l.id,'visibility','none');}catch(e2){}}
  // Tên thành phố/thị xã của nền chỉ hiện khi phóng to, tránh trùng với nhãn tỉnh của app.
  if(/city|town|village|state|province/i.test(l.id)){try{map.setLayerZoomRange(l.id,Math.max(l.minzoom||0,8.5),l.maxzoom||24);}catch(e){}}
});}
function hideDisputed(){map.getStyle().layers.forEach(function(l){if(l['source-layer']!=='boundary')return;var f=map.getFilter(l.id);
  try{map.setFilter(l.id,f?['all',f,['!=',['get','disputed'],1]]:['!=',['get','disputed'],1]);}catch(e){try{map.setFilter(l.id,f?['all',f,['!=','disputed',1]]:['!=','disputed',1]);}catch(e2){}}});}
function init(m){
  map.addSource('mask',{type:'geojson',data:{type:'FeatureCollection',features:m.mask.map(function(r){return{type:'Feature',properties:{},geometry:{type:'Polygon',coordinates:[r.map(function(p){return[p[1],p[0]];})]}};})}});
  map.addLayer({id:'mask',type:'fill',source:'mask',paint:{'fill-color':THEME.neighbor,'fill-opacity':1,'fill-antialias':true}});
  map.addSource('vnlabels',{type:'geojson',data:fc(m.labels)});
  map.addLayer({id:'sea-labels',type:'symbol',source:'vnlabels',filter:['==',['get','kind'],'sea'],layout:{'text-field':['get','name'],'text-font':ITALIC,'text-size':13,'text-transform':'uppercase','text-letter-spacing':0.4,'text-max-width':20,'text-allow-overlap':true,'text-ignore-placement':true},paint:{'text-color':'#7C93AB'}});
  map.addLayer({id:'island-labels',type:'symbol',source:'vnlabels',filter:['!=',['get','kind'],'sea'],layout:{'text-field':['get','name'],'text-font':ITALIC,'text-size':11,'text-max-width':9},paint:{'text-color':'#5E7E95','text-halo-color':'__BG__','text-halo-width':1}});
  map.addSource('prov',{type:'geojson',data:fc(m.provinces)});
  map.addLayer({id:'prov-dot',type:'circle',source:'prov',paint:{'circle-radius':['case',['get','major'],7,5],'circle-color':['case',['get','major'],'#FF7164','#008D9B'],'circle-stroke-color':'#FFFFFF','circle-stroke-width':2}});
  map.addLayer({id:'prov-label-major',type:'symbol',source:'prov',filter:['get','major'],layout:{'text-field':['get','name'],'text-font':BOLD,'text-size':12,'text-offset':[0,1.1],'text-anchor':'top'},paint:{'text-color':'#162E3A','text-halo-color':'#FFFFFF','text-halo-width':1.6}});
  map.addLayer({id:'prov-label',type:'symbol',source:'prov',minzoom:6,filter:['!',['get','major']],layout:{'text-field':['get','name'],'text-font':BOLD,'text-size':11,'text-offset':[0,1],'text-anchor':'top'},paint:{'text-color':'#1F3440','text-halo-color':'#FFFFFF','text-halo-width':1.4}});
  map.addLayer({id:'prov-hit',type:'circle',source:'prov',paint:{'circle-radius':18,'circle-opacity':0}});
  map.addSource('places',{type:'geojson',data:fc([])});
  map.addLayer({id:'place-label',type:'symbol',source:'places',minzoom:11,layout:{'text-field':['get','name'],'text-font':BOLD,'text-size':11,'text-offset':[0,2.4],'text-anchor':'top','text-max-width':9},paint:{'text-color':'#162E3A','text-halo-color':'#FFFFFF','text-halo-width':1.4}});
  map.on('click','prov-hit',function(e){var f=e.features&&e.features[0];if(f)send({type:'province',id:f.properties.id});});
}
function pad(b){return{top:60,bottom:(b||0)+24,left:24,right:24};}
function handle(m){
  if(m.type==='init')init(m);
  else if(m.type==='fly')map.flyTo({center:[m.lng,m.lat],zoom:m.zoom,speed:1.1,curve:1.42,essential:true,padding:pad(m.bottom)});
  // flyTo giữ lại padding (chừa chỗ cho bottom sheet); phải đặt lại trước khi canh khung, nếu không bản đồ không về đúng vị trí ban đầu.
  else if(m.type==='fit'){map.stop();map.setPadding({top:0,bottom:0,left:0,right:0});map.fitBounds([[m.bounds[0],m.bounds[1]],[m.bounds[2],m.bounds[3]]],{padding:pad(m.bottom),duration:1100});}
  else if(m.type==='me')setMe(m);
  else if(m.type==='places'){var sel=m.selected||'';map.getSource('places').setData(fc(m.items));clearPlaceMarkers();
    m.items.forEach(function(p){if(p.id!==sel)placeMarkers.push(placeMarker(p,false));});
    m.items.forEach(function(p){if(p.id===sel)placeMarkers.push(placeMarker(p,true));});}
}
window.__onMsg=function(m){if(!ready){queue.push(m);return;}try{handle(m);}catch(e){send({type:'error',message:String(e&&e.message||e)});}};
map.on('load',function(){theme();localize();hideDisputed();map.fitBounds(VN_BOUNDS,{padding:{top:70,bottom:30,left:20,right:20},duration:0});ready=true;send({type:'ready'});queue.splice(0).forEach(window.__onMsg);});
})();`
  .replace('__STYLE__', STYLE)
  .split('__BG__')
  .join(MAP_BG);

export const MAP_HTML =
  '<!doctype html><html><head><meta charset="utf-8">' +
  '<meta name="viewport" content="width=device-width,initial-scale=1,maximum-scale=1,user-scalable=no">' +
  '<link rel="stylesheet" href="' +
  MAPLIBRE +
  '/maplibre-gl.css">' +
  '<style>html,body,#map{margin:0;padding:0;height:100%;width:100%;background:' +
  MAP_BG +
  ';overflow:hidden}.maplibregl-ctrl-attrib{font-size:10px}</style>' +
  '</head><body><div id="map"></div>' +
  '<script src="' +
  MAPLIBRE +
  '/maplibre-gl.js"></script>' +
  '<script>' +
  script +
  '</script></body></html>';
