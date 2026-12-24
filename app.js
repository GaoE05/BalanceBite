(() => {
'use strict';
const {foods,byId,meals,goals,factors,activities,demo,tags,allows,estimate,issue,total,template,change,validRows}=window.BB;
const $=s=>document.querySelector(s);
const view=$('#view'), modal=$('#modal'), notice=$('#notice');
const key='balancebite-personal-v2';
const legacy='balancebite-demo-v1';
const icons={
 plate:'<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/>',
 chart:'<path d="M4 20V10m8 10V4m8 16v-7"/>',
 compare:'<path d="M4 6h16m-5-4 5 4-5 4M20 18H4l5-4m-5 4 5 4"/>',
 help:'<circle cx="12" cy="12" r="9"/><path d="M9 9a3 3 0 1 1 4.5 2.6c-1.2.7-1.5 1.1-1.5 2.4m0 3h.01"/>',
 user:'<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>',
 plus:'<path d="M5 12h14M12 5v14"/>',minus:'<path d="M5 12h14"/>',
 close:'<path d="m6 6 12 12M18 6 6 18"/>',
 edit:'<path d="M4 16 16 4l4 4L8 20l-5 1zM13 7l4 4"/>',
 trash:'<path d="M3 6h18M9 6V3h6v3M5 6l1 15h12l1-15M10 10v7m4-7v7"/>',
 undo:'<path d="M3 10h11a6 6 0 0 1 0 12h-3M8 5l-5 5 5 5"/>',
 reset:'<path d="M4 4v6h6M4 10a8.5 8.5 0 1 1 .4 5"/>',
 print:'<path d="M6 8V3h12v5M6 18H3V8h18v10h-3M6 14h12v7H6zM17 11h1"/>',
 leaf:'<path d="M20 3C18 6 6 2 4 12a7 7 0 0 0 9 8c7-2 8-11 7-17ZM3 21l12-11"/>',
 flame:'<path d="M12 2c3 7-4 7-2 12 2-3 5-3 6-7 7 8 2 15-4 15C4 22 1 13 7 7c0 3 1 3 1 3 0-4 4-6 4-8Z"/>',
 more:'<circle cx="5" cy="12" r="1"/><circle cx="12" cy="12" r="1"/><circle cx="19" cy="12" r="1"/>',
 sun:'<circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1 1m12 12 1 1M5 19l1-1M18 6l1-1"/>',
 check:'<path d="m4 12 5 5L20 6"/>',
 book:'<path d="M4 4h6l2 2 2-2h6v16h-6l-2 1-2-1H4zM12 6v15"/>'
};
const icon=n=>'<svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+icons[n]+'</svg>';
document.querySelectorAll('[data-icon]').forEach(x=>x.outerHTML=icon(x.dataset.icon));
const fmt=n=>n==null?'未知':Math.round(n).toLocaleString('zh-CN');
const dec=n=>n==null?'未知':(Math.round(n*10)/10).toFixed(1);
const diff=n=>(n>0.049?'+':'')+dec(n);
const pic=f=>`<span aria-hidden="true" class="pic" style="background-position:${f.tile%5*25}% ${Math.floor(f.tile/5)*20}%"></span>`;
const img=m=>`<div class="photo photo-${m}" aria-hidden="true"></div>`;
const button=(act,label,cls='',extra='')=>`<button data-act="${act}" class="${cls}" ${extra}>${label}</button>`;
const iconBtn=(a,i,s,extra='')=>button(a,icon(i),'icon',`aria-label="${s}" title="${s}" ${extra}`);
const names={kcal:'能量',protein:'蛋白质',carbs:'碳水化合物',fat:'脂肪',fiber:'膳食纤维',produce:'蔬菜与水果'};
const colors={protein:'#217a65',carbs:'#dc943f',fat:'#8470c3',fiber:'#65994b',produce:'#8d9d37'};
const breakfast=['蓝莓香蕉燕麦粥','烤鸡胸时蔬饭','三文鱼糙米饭','苹果酸奶加餐'];
const acts=['以坐为主','轻度活动','中度活动','高度活动'];
const draftSample=()=>({profile:{...demo},rows:template(demo)});
let example=draftSample(), personal=null, isDemo=true, m=1, historyEntry=null, currentPage='', timer;
let storeOK=true;
try {
  const old=JSON.parse(localStorage.getItem(key)||'null');
  if(old && !issue(old.profile) && validRows(old.rows)) {personal=old;isDemo=false}
} catch {storeOK=false}
let active=()=>isDemo?example:personal;
function save(){
  if(isDemo)return;
  try{localStorage.setItem(key,JSON.stringify(personal));storeOK=true}
  catch{storeOK=false}
}
function say(msg){
  clearTimeout(timer);
  notice.textContent=(!storeOK&&!isDemo)?'无法在此浏览器保存，本次修改仅在当前页面有效。':msg;
  notice.classList.add('show');timer=setTimeout(()=>notice.classList.remove('show'),2800);
}
function dialog(title,content,wide=false) {
  modal.className=wide?'wide':'';
  modal.innerHTML=`<div class="dialog-top"><h2 id="dialog-title">${title}</h2>${iconBtn('close','close','关闭')}</div><div class="dialog-body">${content}</div>`;
  if(!modal.open) modal.showModal();
  modal.scrollTop=0;
}
function confirmAction(title,description,yes,fn) {
  dialog(title,`<p>${description}</p><div class="actions">${button('close','取消','soft')}<button class="primary" id="confirm">${yes}</button></div>`);
  $('#confirm').onclick=()=>{modal.close();fn()};
}
function go(page){
  if(modal.open)modal.close();
  if(location.hash!=='#'+page)location.hash=page;
  else render();
}
function render(){
  const next=['plan','compare','plate'].includes(location.hash.slice(1))?location.hash.slice(1):'plate';
  if(next!==currentPage)window.scrollTo(0,0);
  currentPage=next;
  if(modal.open)modal.close();
  document.querySelectorAll('nav a').forEach(a=>a.hash==='#'+next?a.setAttribute('aria-current','page'):a.removeAttribute('aria-current'));
  $('#account').innerHTML=icon('user')+(isDemo?(personal?'返回我的餐盘':'创建我的方案'):'我的档案');
  document.title=({plate:'一日餐盘',plan:'营养方案',compare:'食物对比'}[next])+' · 衡食 BalanceBite';
  if(next==='plate')plate(); else if(next==='plan')plan(); else compare();
}
window.addEventListener('hashchange',render);
const rolePill=()=>isDemo?'<span class="pill">示例模式</span>':'<span class="pill personal">个人模式</span>';
function heading(title,sub,buttons=''){
  return `<div class="heading"><div><div class="title"><h1>${title}</h1>${rolePill()}</div><p>${sub}</p></div><div class="actions">${buttons}</div></div>`;
}
function updateRows(rows,msg,redraw=true){
  if(!rows){say('同一餐每样食物最多 1,500 g，请调整份量。');return}
  historyEntry={rows:active().rows,m};
  active().rows=rows;save();
  if(modal.open)modal.close();
  if(redraw)render();
  if(msg || !storeOK)say(msg);
}
function titleFor(meal,rows){
  if(!rows.length)return '还没搭配'+meals[meal];
  const ids=rows.map(x=>x.id).sort().join(',');
  const ref=exampleIDs[meal];
  if(ids===ref)return breakfast[meal];
  const core=rows.filter(x=>byId.get(x.id).category!=='其他').slice(0,2);
  return (core.length?core:rows.slice(0,1)).map(x=>byId.get(x.id).name).join('配');
}
const exampleIDs=template(demo).reduce((a,x)=>{a[x.m].push(x.id);return a},[[],[],[],[]]).map(x=>x.sort().join(','));
function cover(meal,rows) {
  if(rows.map(x=>x.id).sort().join(',')===exampleIDs[meal])return img(meal);
  return `<div class="mix"><div class="mix-in">${rows.length?rows.slice(0,4).map(x=>pic(byId.get(x.id))).join(''):icon('plate')}</div></div>`;
}
const subTotals=rows=>total(rows.filter(x=>x.m===m));
function plate(){
  const {rows,profile}=active();
  const items=rows.filter(x=>x.m===m);
  const t=total(items);
  const tools=button('undo',icon('undo')+'撤销','plain',historyEntry?'':'disabled')+
    button('manage',icon('more')+'餐盘管理','soft')+button('list',icon('book')+'全天清单','outline');
  view.innerHTML=heading('今天吃什么？',isDemo?'从这份示例餐单开始，换一道食物，看看全天营养怎么变。':'按实际份量搭配三餐，随时查看全天营养和目标的差距。',tools)+
  `<div class="layout"><section class="card editor">
    <button class="quick" data-act="showSummary"><span id="quick-total"></span><b>查看营养 ↓</b></button>
    <div class="tabs">${meals.map((name,i)=>button('meal',`<b>${name}</b><small id="tk${i}">${fmt(total(rows.filter(x=>x.m===i)).kcal)} kcal</small>`,'',`data-m="${i}" aria-pressed="${i===m}"`)).join('')}</div>
    <div class="meal-cover">${cover(m,items)}
      <div class="cover-copy"><div class="mini">${icon('sun')} ${meals[m]}搭配</div>
      <h2>${titleFor(m,items)}</h2>
      <div class="meal-kcal"><b id="meal-kcal">${fmt(t.kcal)}</b> kcal <span id="meal-weight">/ ${fmt(items.reduce((a,x)=>a+x.g,0))} g</span></div>
      <div id="meal-data">${mealData(t)}</div></div></div>
    <div class="items"><div class="card-head"><h2>餐盘食材 <small>${items.length} 种</small></h2>${button('add',icon('plus')+'添加食物','primary')}</div>
    ${items.length?items.map(x=>row(x,rows.indexOf(x))).join(''):'<div class="empty">点「添加食物」，从主食或自己喜欢的菜开始。</div>'}
    </div></section><aside id="summary" class="card"></aside></div>`;
  summary();
}
function mealData(t) {
  return ['protein','carbs','fat'].map(k=>`<div><span>${k==='carbs'?'碳水':names[k]}</span><b>${dec(t[k])} <small>g</small></b></div>`).join('');
}
const alternatives=(food,p)=>foods.filter(f=>food.category!=='其他' &&
  f.category===food.category && f.id!==food.id && allows(f,p));
function row(x,i){
  const f=byId.get(x.id),attr='data-i="'+i+'"';
  return `<div class="row" ${attr}>
  <button class="food-name" data-act="detail" data-id="${f.id}">${pic(f)}<span>${f.name}</span></button>
  <div class="qty">${iconBtn('minus','minus','减少'+f.name,attr)}
  <input type="number" min="1" max="1500" step="1" data-qty="${i}" value="${x.g}" aria-label="${f.name}的克数"><span>g</span>
  ${iconBtn('plus','plus','增加'+f.name,attr)}</div>
  <span class="row-kcal"><b>${fmt(x.g*f.kcal/100)}</b> kcal</span>
  ${alternatives(f,active().profile).length?
    button('swap',icon('compare')+'替换','swap',attr+' aria-label="替换'+f.name+'"'):
    button('detail','详情','swap','data-id="'+f.id+'" aria-label="查看'+f.name+'详情"')}
  ${iconBtn('remove','trash','移除'+f.name,attr)}</div>`;
}
function advice(rows,p,t,n){
  const bad=rows.find(x=>!allows(byId.get(x.id),p));
  if(bad)return [byId.get(bad.id).name+'与忌口冲突','这项食物仍在原餐单中，替换或移除后再查看营养搭配。',bad,'处理冲突'];
  if(!rows.length)return ['从一餐开始','先记录食物和大致份量，全天汇总会随之更新。'];
  if(t.produce<400)return ['这份餐单还可以补些蔬果',`已选 ${fmt(t.produce)} g 蔬果。可以从食物库选一份番茄或水果，看看变化。`,null,'挑选蔬果','蔬菜'];
  if(t.protein<n.protein*.9)return ['看看蛋白质来源','已选蛋白质低于当前参考量，可以对比豆腐、鸡蛋和肉类的份量。',null,'查看蛋白质','蛋白质'];
  const rice=rows.find(x=>x.id===168935&&x.m===m)||rows.find(x=>x.id===168935);
  if(rice)return ['试试把白米饭换成糙米饭',`同样 ${rice.g} g，膳食纤维约增加 ${dec(rice.g*(byId.get(169704).fiber-byId.get(rice.id).fiber)/100)} g。先看两种份量的差别，再决定换不换。`,rice,'预览替换'];
  if(t.fiber!=null&&t.fiber<25)return ['留意膳食纤维','主食中可以试着加入燕麦或全谷物，观察膳食纤维变化。',null,'查看主食','主食'];
  return ['再看一眼食物种类',`这份餐单含 ${new Set(rows.map(x=>x.id)).size} 种食物。记得把烹调用油也记录进去，合计会更接近实际。详见全天清单。`];
}
function summary(rows=active().rows){
  const p=active().profile,n=estimate(p),t=total(rows),pct=Math.round(t.kcal/n.kcal*100);
  const delta=n.kcal-t.kcal;
  const [title,body,x,action,cat]=advice(rows,p,t,n);
  $('#quick-total').textContent='全天 '+fmt(t.kcal)+' / '+fmt(n.kcal)+' kcal';
  $('#summary').innerHTML=`<div class="card-head"><h2>全天营养</h2>${button('plan',goals[p.goal]+'目标 '+icon('edit'),'edit-link')}</div>
  <div class="energy"><div class="ring" style="--angle:${Math.min(360,pct*3.6)}deg;--ring:${pct>105?'#bf792e':'#257c57'}"><div>${icon('flame')}<b>${pct}%</b></div></div>
  <div><span class="sub">已搭配能量</span><div class="big">${fmt(t.kcal)} <small>kcal</small></div><span class="sub">参考 ${fmt(n.kcal)} kcal</span></div></div>
  <p class="delta">${Math.abs(delta)<.5?'与参考值相近':(delta>0?'距参考值还差 ':'高于参考值 ')+fmt(Math.abs(delta))+' kcal'}　·　${t.kcal<n.low?'低于参考区间':t.kcal>n.high?'高于参考区间':'在参考区间内'}</p>
  <div class="bars">${['protein','carbs','fat','fiber','produce'].map(k=>`<div class="metric"><div><span>${names[k]}</span><span><b>${t[k]==null?'未知':k==='produce'?fmt(t[k]):dec(t[k])}</b> / ${['fiber','produce'].includes(k)?'≥ ':''}${fmt(n[k])} g</span></div><div class="track"><i style="width:${Math.min(100,t[k]/n[k]*100)}%;background:${colors[k]}"></i></div></div>`).join('')}</div>
  <div class="tip"><h3>${icon('leaf')}${title}</h3><p>${body}</p>${action?button(x?'swap':'suggest',action,'link',x?'data-i="'+rows.indexOf(x)+'"':'data-cat="'+cat+'"'):''}</div>
  <p class="footnote">按所选食物估算，不能据此判断全部营养是否充足。</p><button class="back link" data-act="showEditor">返回餐盘 ↑</button>`;
}

function foodLink(f){
  return `<a class="link" href="https://fdc.nal.usda.gov/food-details/${f.id}/nutrients" target="_blank" rel="noopener noreferrer">USDA · FDC ${f.id}</a>`;
}
function nutrients(f,g) {
  const t=total([{id:f.id,g}]);
  return `<div class="facts">${Object.keys(names).slice(0,5).map(k=>`<div><span>${names[k]}</span><b>${dec(t[k])} ${k==='kcal'?'kcal':'g'}</b></div>`).join('')}</div>`;
}
function detail(id) {
  const f=byId.get(id);
  dialog(f.name,`<div class="food-head">${pic(f)}<div>每 100 g 可食部<p>${f.description}</p></div></div>
  ${nutrients(f,100)}<p>${f.allergens.length?'已标注成分有'+f.allergens.join('、')+'。':''}具体品种、配方和烹调方式会影响数值及过敏原。</p>${foodLink(f)}`);
}
let category='全部';
function library(cat='全部'){
  category=cat;
  dialog('添加到'+meals[m],`<input id="search" type="search" aria-label="搜索食物" placeholder="搜索食物，例如米饭、鸡蛋" maxlength="50">
    <div class="filters">${['全部',...new Set(foods.map(f=>f.category))].map(c=>button('filter',c,'',`data-cat="${c}"`)).join('')}</div>
    <p class="small">点选即按卡片上的份量添加。已按档案筛选，实际食材请另核对过敏原。</p>
    <div id="library"></div>`,true);
  $('#search').oninput=foodList;foodList();$('#search').focus();
}
function foodList(){
  const term=$('#search').value.trim().toLowerCase();
  modal.querySelectorAll('.filters button').forEach(x=>x.setAttribute('aria-pressed',x.dataset.cat===category));
  const result=foods.filter(f=>allows(f,active().profile)&&(category==='全部'||category===f.category)&&
    (f.name+f.category+f.description).toLowerCase().includes(term));
  $('#library').innerHTML=result.length?result.map(f=>button('pick',`${pic(f)}<span><b>${f.name}</b><small>${f.portion} g · ${fmt(f.kcal*f.portion/100)} kcal</small></span>${icon('plus')}`,'pick',`data-id="${f.id}"`)).join(''):'<p class="empty">没有匹配的食物，试试其他分类或搜索词。</p>';
}
function pick(id) {
  const f=byId.get(id), {rows,profile}=active();
  if(!allows(f,profile))return;
  const i=rows.findIndex(x=>x.id===id&&x.m===m);
  const next=i<0?[...rows,{id,m,g:f.portion}]:change(rows,i,id,rows[i].g+f.portion);
  if(!next){dialog('超过可记录份量','<p>这项食物在本餐合计超过 1,500 g，请直接编辑原份量。</p>');return}
  updateRows(next,`已添加 ${f.name} ${f.portion} g`);
}
function matched(a,b,g,equal){
  return equal?Math.max(1,Math.round(g*a.kcal/b.kcal)):g;
}
function compareTable(a,b,showDiff=true){
  return `<div class="comparison">${Object.keys(names).slice(0,5).map(k=>{
    const v=a[k],w=b[k],unit=k==='kcal'?'kcal':'g';
    const delta=v==null||w==null?'未知':diff(w-v);
    return `<div class="stat"><span>${names[k]} <small>${unit}</small></span><strong>${dec(v)}</strong><strong>${dec(w)}</strong>${showDiff?`<b>${delta}</b>`:''}</div>`;
  }).join('')}</div>`;
}
function modeBtns(type,equal) {
  return `<div class="seg">${['同重量','同热量'].map((x,i)=>button(type,x,'',`data-e="${i}" aria-pressed="${!!i===equal}"`)).join('')}</div>`;
}
let swapState;
function swap(i){
  const {rows,profile}=active(),old=byId.get(rows[i].id);
  const list=alternatives(old,profile);
  if(!list.length){dialog('暂无同类替换','<p>当前食物库里没有用途相近且符合偏好的食物。可移除此项，再从食物库添加。</p>');return}
  swapState={i,list,id:list[0].id,equal:false};
  dialog('替换'+meals[rows[i].m]+'食材','<div id="swaps"></div>',true);
  swapPreview();
}
function swapPreview(){
  const {rows}=active(),{i,list,id,equal}=swapState;
  const old=rows[i],a=byId.get(old.id),b=byId.get(id);
  const g=matched(a,b,old.g,equal),next=change(rows,i,id,g),v=total(rows),w=next?total(next):null;
  $('#swaps').innerHTML=`<div class="card-head"><span class="sub">选择比较方式</span>${modeBtns('swapMode',equal)}</div>
    <div class="pair"><div>${pic(a)}<div>${a.name}<small>${old.g} g · ${dec(a.kcal*old.g/100)} kcal</small></div></div>
    ${icon('compare')}<div>${pic(b)}<div>${b.name}<small>${g} g · ${dec(b.kcal*g/100)} kcal</small></div></div></div>
    <div class="filters">${list.map(f=>button('candidate',f.name,'',`data-id="${f.id}" aria-pressed="${f.id===id}"`)).join('')}</div>
    ${next?`<div class="stat labels"><span>全天合计</span><span>替换前</span><span>替换后</span><span>变化</span></div>
    ${compareTable(v,w)}`:'<p>换算后超过单项 1,500 g，请改用同重量或选择其他食物。</p>'}
    <p class="small">${equal?'按原食物的热量反推克数，四舍五入到整克，因此能量可能略有差异。':'保留原有克数，热量和营养按新食物重新计算。'} 同餐相同食物会合并。</p>
    <div class="actions">${button('close','取消','soft')}${button('apply','确认替换','primary',next?'':'disabled')}</div>`;
  $('#swaps [data-act="apply"]').onclick=()=>{m=old.m;updateRows(next,'已换成'+b.name+'，可以撤销')};
}
const selectors=(list,value,labels)=>list.map((x,i)=>`<option value="${x}" ${x==value?'selected':''}>${labels[i]}</option>`).join('');
const cmp={a:168935,b:169704,g:200,equal:false};
function compare(){
  const options=v=>selectors(foods.map(f=>f.id),v,foods.map(f=>f.name));
  view.innerHTML=heading('食物对比','选两种食物，分别看份量、能量和营养差异。',modeBtns('compareMode',cmp.equal))+
    `<section class="card compare-card"><div class="compare-tools">
    <label>食物 A<select id="a">${options(cmp.a)}</select></label>
    ${iconBtn('reverse','compare','调换两种食物')}
    <label>食物 B<select id="b">${options(cmp.b)}</select></label>
    <label>食物 A 的份量<select id="grams">${selectors([50,100,150,200,250],cmp.g,[50,100,150,200,250].map(x=>x+' g'))}</select></label>
    </div><div id="pair-data"></div></section>`;
  ['a','b','grams'].forEach(id=>$('#'+id).onchange=e=>{cmp[id==='grams'?'g':id]=Number(e.target.value);compareData()});
  compareData();
}
function compareData(){
  const a=byId.get(cmp.a),b=byId.get(cmp.b),g=matched(a,b,cmp.g,cmp.equal);
  const card=(f,w)=>`<div>${pic(f)}<div><h2>${f.name} · ${w} g</h2><p>${f.description}</p>${foodLink(f)}${!allows(f,active().profile)?'<p class="error">与当前忌口冲突</p>':''}</div></div>`;
  $('#pair-data').innerHTML=`<div class="samples">${card(a,cmp.g)}${card(b,g)}</div>
  <div class="stat labels"><span>营养项目</span><span>食物 A</span><span>食物 B</span><span>B − A</span></div>
  ${compareTable(total([{id:a.id,g:cmp.g}]),total([{id:b.id,g}]))}
  <p class="sub">${cmp.equal?'B 按 A 的能量换算到整克，结果可能略有偏差。':'A 和 B 均按相同可食部重量计算。'}${a.id===b.id?' 选中了同一种食物，可更换其中一项。':''} 对比份量只用于计算。</p>`;
}
function plan(){
  const {profile:p,rows}=active(),n=estimate(p),t=total(rows);
  const delta=n.kcal-n.keep;
  view.innerHTML=heading('我的营养方案',`${p.age} 岁 · ${p.sex==='female'?'女性':'男性'}参数 · ${p.height} cm · ${p.weight} kg · ${acts[activities.indexOf(p.activity)]} · ${p.training?'规律力量训练':'无规律力量训练'}`,
    button('profile',icon('edit')+(isDemo?'创建个人方案':'编辑档案'),'outline')+button('plate','查看餐盘','primary'))+
    `<div class="plan-grid"><section class="card goal"><div class="card-head"><h2>每日能量参考</h2><div class="seg">${Object.keys(goals).map(k=>button('goal',goals[k],'',`data-goal="${k}" aria-pressed="${p.goal===k}"`)).join('')}</div></div>
    <div class="big">${fmt(n.kcal)} <small>kcal / 天</small></div>
    <p>参考区间 ${fmt(n.low)} – ${fmt(n.high)} kcal</p>
    <div class="formula"><div>静息消耗<strong>${fmt(n.rest)} kcal</strong></div><div>活动系数<strong>× ${p.activity}</strong></div><div>维持消耗<strong>${fmt(n.keep)} kcal</strong></div></div>
    <p>按维持消耗的 ${Math.round(factors[p.goal]*100)}% 试算，${delta===0?'维持当前估算水平':(delta<0?'减少约 ':'增加约 ')+fmt(Math.abs(delta))+' kcal'}。上下 5% 是便于规划的显示区间。</p>
    ${button('help','查看计算依据','link')}</section>
    <section class="card targets"><h2>每日营养分配</h2><p class="sub">当前餐盘用量与参考值</p>
    ${['protein','carbs','fat','fiber','produce'].map(k=>`<div class="target"><i style="background:${colors[k]}"></i>${names[k]}<strong>${dec(t[k])} / ${k==='fiber'||k==='produce'?'≥ ':''}${fmt(n[k])} g</strong></div>`).join('')}</section>
    <section class="card explain"><h2>如何用这份方案</h2>
    <p>${p.training?'已按规律力量训练调整蛋白质参考量，训练消耗已包含在活动量中。':'当前以日常活动为主，蛋白质按每公斤体重 1 克试算。'}${p.goal==='gain'?'增肌也需要规律的力量训练和恢复。':p.goal==='cut'?'减脂期间也要留意主食、蛋白质和蔬果的搭配。':'可以先试着保持餐食多样，再结合实际生活调整。'}</p>
    <p>切换目标会保留已选食物。想重新搭配时，可在餐盘管理中选择「按目标重配」。${p.exclusions.length?'已筛除 '+p.exclusions.join('、')+' 相关选项，原餐盘中有冲突的食物会提示处理。':''}</p></section></div>`;
}

function profile(){
  const p=personal?.profile||active().profile;
  dialog(personal?'编辑个人档案':'创建我的方案',`<form id="profile">
  <p class="sub">${personal?'修改后保留已有餐盘。':'已预填示例，请改成你的资料。首次保存会生成可编辑的四餐草案。'}资料仅保存在当前浏览器。</p>
  <div class="fields">
    <label>年龄（岁）<input name="age" type="number" min="18" max="65" required value="${p.age}"></label>
    <label>公式参数<select name="sex">${selectors(['female','male'],p.sex,['女性','男性'])}</select></label>
    <label>身高（cm）<input name="height" type="number" min="130" max="220" step=".1" required value="${p.height}"></label>
    <label>体重（kg）<input name="weight" type="number" min="35" max="180" step=".1" required value="${p.weight}"></label>
    <label>活动量（含运动）<select name="activity">${selectors(activities,p.activity,['久坐，很少走动','轻度，日常步行或偶尔运动','中度，规律运动或经常走动','高度，较多体力劳动或训练'])}</select></label>
    <label>饮食目标<select name="goal">${selectors(Object.keys(goals),p.goal,Object.values(goals))}</select></label>
  </div>
  <label class="check"><input name="training" type="checkbox" ${p.training?'checked':''}>有规律力量训练（仅调整营养分配）</label>
  <h3>饮食偏好与回避食材</h3>
  <div class="checks">${tags.map(t=>`<label><input type="checkbox" name="exclude" value="${t}" ${p.exclusions.includes(t)?'checked':''}>${t==='蛋奶素'?t:'不吃'+t}</label>`).join('')}</div>
  <p class="small">按食物库标签筛选，无法识别全部配料和交叉接触。对食物过敏时请核对实物。</p>
  <label class="check"><input type="checkbox" name="special">我处于孕期或哺乳期，或有肾病、饮食障碍等需要特殊饮食指导的情况</label>
  <p role="alert" class="error" id="error"></p><div class="actions"><button type="button" data-act="close" class="soft">取消</button><button class="primary" type="submit">保存并查看方案</button></div>
  </form>`,true);
  $('#profile').onsubmit=e=>{
    e.preventDefault();
    const data=new FormData(e.target),value=k=>data.get(k);
    const next={age:+value('age'),sex:value('sex'),height:+value('height'),weight:+value('weight'),goal:value('goal'),
      activity:+value('activity'),training:data.has('training'),exclusions:data.getAll('exclude')};
    const err=data.has('special')?'这种情况需要个体评估，请向专业人员咨询。可关闭此窗口浏览食物对比。':issue(next);
    if(err){$('#error').textContent=err;return}
    personal={profile:next,rows:personal?.rows??template(next)};
    isDemo=false;historyEntry=null;save();go('plan');say('已保存个人方案');
  };
}
function manage(){
  const choices=[
    ['regen','按目标重配','用四餐模板重新估算份量，替换当前餐盘'],
    ['blank','清空当前餐盘','从空白餐盘开始，支持撤销'],
    ...(isDemo?[['restart','还原初始示例','恢复虚拟档案和四餐，保留个人数据']]:[['example','试用示例','独立体验示例，随时返回个人餐盘']]),
    ['profile',personal?'编辑个人档案':'创建个人方案','调整目标、活动量和饮食偏好'],
    ['help','使用帮助与数据来源','了解计算方法、导入旧版或清除个人数据']
  ];
  dialog('餐盘管理',choices.map(([action,a,b])=>button(action,`<b>${a}</b><small>${b}</small>`,'manage')).join(''));
}
function list(){
  const {rows,profile:p}=active(),t=total(rows);
  dialog('全天清单',`<p>${isDemo?'示例餐盘':'个人餐盘'} · ${goals[p.goal]} · 合计约 ${fmt(t.kcal)} kcal</p><div class="list-grid">${meals.map((name,i)=>{
    const r=rows.filter(x=>x.m===i);
    return `<section><h3>${name} <small>${fmt(total(r).kcal)} kcal</small></h3>${r.length?r.map(x=>`<div><span>${byId.get(x.id).name}${allows(byId.get(x.id),p)?'':'（与忌口冲突）'}</span><b>${x.g} g</b></div>`).join(''):'未添加'}</section>`;
  }).join('')}</div><p class="small">蛋白质 ${dec(t.protein)} g　碳水 ${dec(t.carbs)} g　脂肪 ${dec(t.fat)} g　膳食纤维 ${dec(t.fiber)} g</p>
  <div class="actions">${button('close','关闭','soft')}${button('print',icon('print')+'打印清单','primary')}</div>`,true);
  modal.classList.add('printable');
}
function oldData(){
  try{return JSON.parse(localStorage.getItem(legacy)||'null')}catch{return null}
}
function migrate(){
  const old=oldData();
  const tags=Array.isArray(old?.profile?.exclusions)?old.profile.exclusions:[];
  const p={...old?.profile,training:false,exclusions:tags.map(t=>t==='贝壳类'?'虾':t)};
  const rows=Array.isArray(old?.meals)?old.meals.map(x=>x&&({id:x.foodId,m:['breakfast','lunch','dinner','snack'].indexOf(x.meal),g:x.grams})):null;
  if(issue(p)||!validRows(rows)){dialog('请重新建立档案','<p>旧版记录未通过新版范围检查，原记录已保留。</p>');return}
  personal={profile:p,rows};historyEntry=null;isDemo=false;save();go('plate');say('旧版记录已导入，请核对训练和忌口偏好');
}
function help(){
  dialog('使用帮助与数据来源',`<article class="help">
    <h3>第一次使用</h3><p>切换餐次，点食材名称查看来源。可以输入克数，或点加减按钮微调。选择「替换」可先比较全天变化，再确认。餐盘管理可重配或清空，全天清单支持打印。</p>
    <h3>示例与个人模式</h3><p>示例用虚拟资料，刷新后重置。保存个人方案后，资料和餐盘只保留在当前浏览器，重新打开会回到个人模式。这是一份可重复编辑的计划，不会根据日期自动清空。示意图片不参与计算。</p>
    <h3>如何估算目标</h3><p>适用于 18 至 65 岁一般健康成人的教育演示。<a href="https://pubmed.ncbi.nlm.nih.gov/2305711/" target="_blank" rel="noopener">Mifflin–St Jeor 公式</a>按 10 × 体重（kg）+ 6.25 × 身高（cm）− 5 × 年龄，再加男性参数 5 或女性参数 −161，估算静息能量。</p>
    <p>活动系数依次为 1.2、1.375、1.55、1.725。静息能量乘活动系数得到维持估计。减脂、维持、增肌采用其 90%、100%、105%，显示区间为目标上下 5%。这些系数和范围均为本项目的演示假设。</p>
    <p>蛋白质按体重每公斤 1 g 试算。有规律力量训练时，维持取 1.4 g，其他目标取 1.6 g，参考<a href="https://pmc.ncbi.nlm.nih.gov/articles/PMC5477153/" target="_blank" rel="noopener">运动蛋白质立场声明</a>。脂肪分配 30% 能量，余量留给碳水。蛋白质、碳水、脂肪按每克 4、4、9 kcal 换算。</p>
    <p>蔬果 400 g 和膳食纤维 25 g 参考 <a href="https://www.who.int/news-room/fact-sheets/detail/healthy-diet" target="_blank" rel="noopener">WHO 健康饮食建议</a>。蔬果按库内蔬菜与水果两类统计，薯类归主食，牛油果归其他。进度条封顶 100%，数字显示实际合计。</p>
    <h3>食物和份量</h3><p>30 种食物来自 <a href="https://fdc.nal.usda.gov/download-datasets/" target="_blank" rel="noopener">USDA FoodData Central · SR Legacy</a>。每项按对应生熟状态的可食部重量计算，合计后再取整。重配按目标相对示例的比例缩放，限制在 0.74 至 1.6 倍，按偏好替换或省略食材，结果可能偏离目标。不能据此判断所有营养素是否充足。</p>
    <p>特殊饮食需求请咨询专业人员。为限制演示范围，BMI 低于 18.5 或达到 35、参考区间下限低于 1,200 kcal 时，不生成新数字方案。这些边界仅用于限制试算。</p>
    <div class="actions">${!personal&&oldData()?button('migrate','导入旧版档案','outline'):''}${personal||oldData()?button('erase','清除个人数据','danger'):''}${button('close','知道了','primary')}</div></article>`,true);
}
function adjust(i,g,previewed=false){
  const {rows}=active(),x=rows[i];
  if(!Number.isInteger(g)||g<1||g>1500){say('请输入 1 至 1,500 之间的整数克数');return}
  if(g===x.g)return;
  const next=rows.map((v,j)=>j===i?{...v,g}:v);
  updateRows(next,'',false);
  const input=$('[data-qty="'+i+'"]');
  input.value=g;
  if(previewed)$('[data-act="undo"]').disabled=false;
  else repaint(next,i);
}
function repaint(rows,i) {
  const x=rows[i],t=subTotals(rows);
  $('#meal-kcal').textContent=fmt(t.kcal);
  $('#meal-weight').textContent='/ '+fmt(rows.reduce((a,b)=>a+(b.m===m?b.g:0),0))+' g';
  $('#meal-data').innerHTML=mealData(t);
  $('#tk'+m).textContent=fmt(t.kcal)+' kcal';
  $('.row[data-i="'+i+'"] .row-kcal b').textContent=fmt(x.g*byId.get(x.id).kcal/100);
  $('[data-act="undo"]').disabled=!historyEntry;
  summary(rows);
}
view.oninput=e=>{
  if(!e.target.matches('[data-qty]'))return;
  const i=+e.target.dataset.qty,g=Number(e.target.value);
  if(!e.target.validity.valid||!g)return;
  repaint(active().rows.map((v,j)=>j===i?{...v,g}:v),i);
};
view.onchange=e=>{
  const input=e.target;
  if(!input.matches('[data-qty]'))return;
  const i=+input.dataset.qty;
  const valid=input.validity.valid && !!input.value;
  adjust(i,+input.value,valid);
  input.value=active().rows[i].g;
  if(!valid)repaint(active().rows,i);
};
view.onkeydown=e=>{if(e.key==='Enter'&&e.target.matches('[data-qty]'))e.target.blur()};
document.addEventListener('click',event=>{
  const el=event.target.closest('button[data-act]');
  if(!el||el.disabled)return;
  const d=el.dataset,i=+d.i,id=+d.id;
  const state=active(),{profile:p,rows}=state,x=rows[i];
  switch(d.act){
    case 'showSummary':$('#summary').scrollIntoView({block:'start'});$('#summary .edit-link').focus({preventScroll:true});break;
    case 'showEditor':$('.editor').scrollIntoView({block:'start'});$('.tabs [aria-pressed=true]').focus({preventScroll:true});break;
    case 'meal':m=+d.m;plate();$('.tabs [aria-pressed=true]').focus({preventScroll:true});break;
    case 'plate':case 'plan':go(d.act);break;
    case 'account':
      if(isDemo&&personal){isDemo=false;historyEntry=null;go('plate');say('已返回个人餐盘')}
      else profile();
      break;
    case 'profile':profile();break;
    case 'help':help();break;
    case 'close':modal.close();break;
    case 'goal':{
      const next={...p,goal:d.goal};
      if(issue(next)){say(issue(next));break}
      state.profile=next;save();plan();say('目标已更新，保留原有餐盘');break;
    }
    case 'manage':manage();break;
    case 'list':list();break;
    case 'print':window.print();break;
    case 'detail':detail(id);break;
    case 'add':library();break;
    case 'suggest':library(d.cat);break;
    case 'filter':category=d.cat;foodList();break;
    case 'pick':pick(id);break;
    case 'plus':case 'minus':{
      const step=x.id===171413?1:10;
      adjust(i,Math.min(1500,Math.max(1,x.g+(d.act==='plus'?step:-step))));break;
    }
    case 'remove':updateRows(rows.filter((_,j)=>j!==i),'已移除，可以撤销');break;
    case 'swap':swap(i);break;
    case 'swapMode':swapState.equal=!!+d.e;swapPreview();break;
    case 'candidate':swapState.id=id;swapPreview();break;
    case 'compareMode':cmp.equal=!!+d.e;compare();break;
    case 'reverse':[cmp.a,cmp.b]=[cmp.b,cmp.a];compare();break;
    case 'undo':if(historyEntry){m=historyEntry.m;state.rows=historyEntry.rows;historyEntry=null;save();render();say('已撤销上一次餐盘修改')}break;
    case 'blank':confirmAction('清空四餐？','可在下一次餐盘操作之前撤销。','清空',()=>updateRows([],'已清空，可以撤销'));break;
    case 'regen':{
      const next=template(p);
      confirmAction('按当前目标重配？',`按模板生成约 ${fmt(total(next).kcal)} kcal 的四餐草案，会替换已选食物。请根据实际需求调整。`,'使用草案',()=>updateRows(next,'已重配，可以撤销'));break;
    }
    case 'restart':confirmAction('恢复初始示例？','本次示例修改会重置，个人资料和餐盘保留。','还原',()=>{example=draftSample();m=1;historyEntry=null;go('plate')});break;
    case 'example':isDemo=true;historyEntry=null;m=1;go('plate');break;
    case 'migrate':migrate();break;
    case 'erase':confirmAction('清除个人档案和餐盘？','将删除本浏览器中的新旧版衡食记录，无法撤销。','确认清除',()=>{
      try{localStorage.removeItem(key);localStorage.removeItem(legacy)}catch{say('浏览器未允许清除本地数据');return}
      personal=null;historyEntry=null;isDemo=true;example=draftSample();m=1;go('plate');say('已清除个人记录');
    });break;
  }
});
modal.onclick=e=>{if(e.target===modal){const r=modal.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)modal.close()}};
render();
})();
