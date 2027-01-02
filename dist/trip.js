const $=s=>document.querySelector(s),colors=["#163954", "#1b65c4", "#087662", "#793faf", "#be3e39", "#af5708", "#007894", "#a52d6b", "#5843a0", "#436325"],short=days.map(d=>d.short),week=["Thứ Năm", "Thứ Sáu", "Thứ Bảy", "Chủ Nhật", "Thứ Hai", "Thứ Ba", "Thứ Tư", "Thứ Năm", "Thứ Sáu"];
const map=L.map('map',{zoomControl:false,zoomSnap:.1,maxZoom:19,minZoom:9,center:[1.3,103.84],zoom:11,attributionControl:false});L.control.zoom({position:'topright',zoomInTitle:'Phóng to',zoomOutTitle:'Thu nhỏ'}).addTo(map);L.control.attribution({prefix:false}).addTo(map);
L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png',{maxZoom:19,attribution:'© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'}).on('tileerror',()=>$('#err').hidden=false).on('tileload',()=>$('#err').hidden=true).addTo(map);
let layer=L.layerGroup().addTo(map),lines=L.layerGroup().addTo(map),day=0,bounds,markers=[];
const date=i=>week[i]+' · '+String(i+8).padStart(2,'0')+'/07',xy=p=>[p.y,p.x];
$('nav').innerHTML=colors.map((c,n)=>'<button style="--c:'+c+'">'+(n?'<i></i>Ngày '+n:'Tất cả')+'</button>').join('');
const buttons=[...$('nav').children];buttons.forEach((b,i)=>b.onclick=()=>show(i));
function fit(){map.closePopup();map.invalidateSize({pan:false});map.fitBounds(bounds,{paddingTopLeft:[31,59],paddingBottomRight:[47,36],animate:false,maxZoom:16});spread()}
$('#fit').onclick=fit;
$('#line').onclick=()=>{if(map.hasLayer(lines)){map.removeLayer(lines);$('#line').textContent='Hiện đường nối'}else{lines.addTo(map);$('#line').textContent='Ẩn đường nối'}};
function pin(p,n,c,action,title){
 const icon=L.divIcon({className:'pin',html:'<div class="bubble" style="--c:'+c+'">'+n+'</div>',iconSize:[31,31]});
 const m=L.marker(xy(p),{icon,title,riseOnHover:true}).addTo(layer).on('click',action);m.getElement().setAttribute('aria-label',title);return m
}
function highlight(j){
 const p=days[day-1].points[j],prev=days[day-1].points[j-1],m=markers[j];
 document.querySelectorAll('.stop').forEach((e,k)=>e.classList.toggle('selected',k===j));
 const link='https://www.google.com/maps/dir/?api=1&destination='+p.y+','+p.x+(prev?'&origin='+prev.y+','+prev.x:'');
 map.setView(xy(p),Math.max(map.getZoom(),16),{animate:false});
 m.bindPopup('<b>'+p.name+'</b><br>'+p.time+(p.note?'<br>'+p.note:'')+'<a target="_blank" rel="noopener" href="'+link+'">Chỉ đường trên Google Maps</a>',{maxWidth:240,maxHeight:Math.max(85,map.getSize().y-120),autoPanPaddingTopLeft:[12,50],autoPanPaddingBottomRight:[12,22]}).openPopup();
}
function show(n){
 day=n;map.closePopup();layer.clearLayers();lines.clearLayers();markers=[];bounds=L.latLngBounds([]);const i=n-1,d=days[i],list=$('#items');
 buttons.forEach((b,k)=>b.setAttribute('aria-pressed',k===n));buttons[n].scrollIntoView({block:'nearest',inline:'nearest'});
 document.body.style.setProperty('--c',colors[n]);list.replaceChildren();
 $('.intro').innerHTML=n?'<div class="meta">'+date(i)+' · '+d.points.length+' điểm dừng</div><h2>'+d.title+'</h2><p class="caption">Chọn điểm để xem chỉ đường. Giờ Singapore. Di chuyển ước tính. Lịch trường, khách mời và vé chờ xác nhận.</p>':'<div class="meta">9 NGÀY &nbsp; / &nbsp; 7 TRƯỜNG &nbsp; / &nbsp; 34 ĐIỂM DỪNG</div><h2>Lịch trình dự kiến</h2><p class="caption">Chọn ngày để xem lịch. Các chuyến thăm trường, giao lưu và suất diễn chờ xác nhận. Đường nét đứt minh họa thứ tự tham quan.</p>';
 days.forEach((item,k)=>{
 if(n&&k!==i)return;
 const c=colors[k+1],arr=item.points.map(xy);arr.forEach(pt=>bounds.extend(pt));
 L.polyline(arr,{color:c,dashArray:'6 7',opacity:n?.9:.6,weight:n?4:3,interactive:false}).addTo(lines);
 if(!n){
 let b=document.createElement('button');b.className='day';b.style.setProperty('--c',c);b.innerHTML='<div class="row"><span class="badge">'+(k+1)+'</span><div><div class="meta">'+date(k)+'</div><strong>'+item.title+'</strong><span class="route">'+short[k]+'</span></div></div>';b.onclick=()=>show(k+1);list.append(b);
 pin(item.points[item.anchor],k+1,c,b.onclick,short[k]);return
 }
 item.points.forEach((p,j)=>{
 let b=document.createElement('button');b.className='stop';b.innerHTML='<div class="row"><span class="badge">'+(j+1)+'</span><div><div class="meta">'+p.time+(p.gp?'<span class="tag">Global Perspective</span>':'')+'</div><strong>'+p.name+'</strong><span class="body">'+p.body+'</span>'+(p.note?'<span class="note">'+p.note+'</span>':'')+'</div></div>'+(p.move?'<span class="move">⋮ &nbsp; '+p.move+' phút</span>':'');
 b.onclick=()=>highlight(j);list.append(b);
 markers.push(pin(p,j+1,c,()=>{highlight(j);list.scrollTop+=b.getBoundingClientRect().top-list.getBoundingClientRect().top},p.name))
 })
 });
 list.scrollTop=0;fit()
}
function spread(){
 const used=[];
 layer.eachLayer(m=>{
 let el=m.getElement(),p=map.latLngToContainerPoint(m.getLatLng()),w=map.getSize();
 let x=0,y=0;
 search:for(let r=0;r<=95;r+=5)for(let a=0;a<16;a++){
 let u=Math.round(r*Math.cos(a*Math.PI/8)),v=Math.round(r*Math.sin(a*Math.PI/8));
 if(p.x+u<16||p.x+u>w.x-16||p.y+v<18||p.y+v>w.y-28)continue;
 if(used.every(q=>Math.hypot(p.x+u-q.x,p.y+v-q.y)>=37)){x=u;y=v;break search}
 }
 used.push({x:p.x+x,y:p.y+y});
 el.style.marginLeft=(x-15.5)+'px';el.style.marginTop=(y-15.5)+'px';
 el.querySelector('svg')?.remove();
 if(x||y)el.insertAdjacentHTML('afterbegin','<svg style="position:absolute;overflow:visible;pointer-events:none;z-index:-1" width="31" height="31"><line stroke="#253d53" stroke-width="1.5" x1="15" y1="15" x2="'+(15-x)+'" y2="'+(15-y)+'"/><circle cx="'+(15-x)+'" cy="'+(15-y)+'" r="3" fill="#253d53"/></svg>')
 })
}
map.on('moveend zoomend',spread);
const fromHash=()=>{const n=Number(location.hash.slice(1));show(Number.isInteger(n)&&n>=0&&n<=days.length?n:0)};
window.addEventListener('hashchange',fromHash);fromHash();window.addEventListener('resize',fit);
