// Calculation layer. Nutrient amounts are per 100 g of edible food.
(() => {
  const foods = window.FOODS;
  const byId = new Map(foods.map(food => [food.id, food]));
  const meals = ['早餐','午餐','晚餐','加餐'];
  const goals = {cut:'减脂', maintain:'维持', gain:'增肌'};
  const factors = {cut:0.90,maintain:1,gain:1.05};
  const activities = [1.2,1.375,1.55,1.725];
  const demo = {age:23, sex:'female', height:165, weight:60, activity:1.375,
    goal:'maintain', training:false, exclusions:[]};
  const tags = ['乳制品','鸡蛋','大豆','鱼','虾','麸质','肉类','蛋奶素'];
  const meat = [8,12,14];
  const allows = (food,p) => !p || !p.exclusions.some(t =>
    food.allergens.includes(t) || t==='肉类' && meat.includes(food.tile) ||
    t==='蛋奶素' && [...meat,11,13].includes(food.tile));
  function estimate(p) {
    const rest = 10*p.weight + 6.25*p.height - 5*p.age + (p.sex==='male'?5:-161);
    const keep = rest*p.activity;
    const kcal = keep*factors[p.goal];
    // The training toggle changes macro allocation only. Exercise is already in activity.
    const protein = p.weight*(p.training ? (p.goal==='maintain'?1.4:1.6) : 1.0);
    const fat = kcal*0.30/9;
    const carbs = (kcal-protein*4-fat*9)/4;
    return {rest,keep,kcal,protein,carbs,fat,fiber:25,produce:400,
      low:kcal*0.95,high:kcal*1.05};
  }
  function issue(p) {
    if(!p || !Number.isInteger(p.age) || p.age<18 || p.age>65)
      return '数字方案适用于 18 至 65 岁的健康成年人。你可以直接浏览食物对比。';
    if(!Number.isFinite(p.weight)||!Number.isFinite(p.height)||p.weight<35||p.weight>180||
      p.height<130||p.height>220||!['male','female'].includes(p.sex)||
      !activities.includes(p.activity)||!Object.hasOwn(goals,p.goal)||
      typeof p.training!=='boolean'||!Array.isArray(p.exclusions)||p.exclusions.some(x=>!tags.includes(x)))
      return '请核对身高、体重、活动量和目标。';
    const bmi=p.weight/((p.height/100)**2);
    if (bmi<18.5 || bmi>=35 || estimate(p).low<1200)
      return '这组数据超出了通用估算的适用范围，建议向营养专业人员咨询。食物对比仍可使用。';
    return '';
  }
  function total(rows) {
    const t={kcal:0,protein:0,carbs:0,fat:0,fiber:0,produce:0};
    for(const {id,g} of rows) {
      const f=byId.get(id);
      for(const k of ['kcal','protein','carbs','fat','fiber'])
        t[k]=t[k]==null||f[k]==null ? null : t[k]+f[k]*g/100;
      if(['蔬菜','水果'].includes(f.category)) t.produce+=g;
    }
    return t;
  }
  const sample = [
    [[2,230],[23,100],[25,50],[26,200],[6,50]],
    [[0,200],[8,90],[15,100],[17,80],[29,10]],
    [[1,200],[11,100],[16,100],[18,80],[29,10]],
    [[22,150],[27,100],[28,60]]
  ];
  const fallbacks={26:[2],6:[3],8:[10,9,11,13,14,12],11:[10,8,9,13,14,12],27:[23]};
  function template(p) {
    const ratio=Math.max(.74,Math.min(1.6,estimate(p).kcal/1863));
    return sample.map((list,m)=>{
      const combined=new Map();
      for(const [tile,grams] of list){
        const f=[tile,...(fallbacks[tile]||[])].map(i=>foods[i]).find(x=>allows(x,p));
        if (!f) continue;
        const scaled=grams*foods[tile].kcal/f.kcal*ratio;
        const g=Math.max(5,Math.round(scaled/5)*5);
        combined.set(f.id,(combined.get(f.id)||0)+g);
      }
      return [...combined].map(([id,g])=>({id,g,m}));
    }).flat();
  }
  function change(rows,index,id,g) {
    const next=rows.map(x=>({...x}));
    const m=next[index].m;
    const same=next.findIndex((x,i)=>i!==index && x.id===id && x.m===m);
    if(same>=0) {
      next[same].g+=g;
      next.splice(index,1);
    } else next[index]={id,g,m};
    return next.some(x=>x.g>1500 || x.g<1) ? null:next;
  }
  function validRows(rows) {
    return Array.isArray(rows) && rows.length<=120 && rows.every(x=>x && byId.has(x.id) &&
      Number.isInteger(x.g)&&x.g>=1&&x.g<=1500&&Number.isInteger(x.m)&&x.m>=0&&x.m<4);
  }
  window.BB={foods,byId,meals,goals,factors,activities,demo,tags,allows,estimate,issue,total,template,change,validRows};
})();
