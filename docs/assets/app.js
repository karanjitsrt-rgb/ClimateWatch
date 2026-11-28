const GEO='https://geocoding-api.open-meteo.com/v1/search',FORE='https://api.open-meteo.com/v1/forecast',ARC='https://archive-api.open-meteo.com/v1/archive';// Automatically populate year dropdowns
const CURRENT_YEAR = new Date().getFullYear();

function setupYearSelectors() {
    const settings = {
        cy: CURRENT_YEAR,
        y1: CURRENT_YEAR - 1,
        y2: CURRENT_YEAR,
        sy: CURRENT_YEAR,
        ty: CURRENT_YEAR
    };

    Object.entries(settings).forEach(([id, selectedYear]) => {
        const dropdown = document.getElementById(id);

        if (!dropdown) return;

        dropdown.innerHTML = '';

        for (let year = CURRENT_YEAR; year >= 2022; year--) {
            const option = document.createElement('option');
            option.value = year;
            option.textContent = year;
            dropdown.appendChild(option);
        }

        dropdown.value = selectedYear;
    });
}const C=[],$=id=>document.getElementById(id);let cc,hc;function msg(s){let t=$('toast');if(!t)return; t.textContent=s;t.classList.add('show');setTimeout(()=>t.classList.remove('show'),2500)}function esc(s){return String(s).replace(/[&<>"']/g,x=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[x]))}async function geo(q){let r=await fetch(GEO+'?name='+encodeURIComponent(q)+'&count=7&language=en&format=json');return (await r.json()).results||[]}function suggest(rs){let box=$('suggest');box.innerHTML='';rs.forEach(p=>{let d=document.createElement('div');d.textContent=[p.name,p.admin1,p.country].filter(Boolean).join(', ');d.onclick=()=>{box.innerHTML='';add(p)};box.append(d)})}async function add(p){if(C.some(c=>c.id===p.id))return msg('City already added');let c={...p};C.push(c);chips();selects();try{let r=await fetch(`${FORE}?latitude=${c.latitude}&longitude=${c.longitude}&current=temperature_2m,relative_humidity_2m,apparent_temperature,weather_code,wind_speed_10m&timezone=auto`);c.now=(await r.json()).current;render()}catch(e){msg('Weather service unavailable')}}function chips(){$('chips').innerHTML=C.map(c=>`<span class="chip">${esc(c.name)} <button data-id="${c.id}">×</button></span>`).join('')||'Search for a city to begin.';$('chips').querySelectorAll('button').forEach(b=>b.onclick=()=>{C.splice(C.findIndex(c=>c.id==b.dataset.id),1);chips();selects();render()})}function render(){$('weather').innerHTML=C.map(c=>`<article class="panel"><div class="wtop">${esc(c.name)}, ${esc(c.country||'')} <span>LIVE</span></div><div class="temp">${c.now?Math.round(c.now.temperature_2m)+'°':'—'}</div><div class="desc">${c.now?desc(c.now.weather_code):'Loading conditions'}</div><div class="meta">Feels ${c.now?Math.round(c.now.apparent_temperature)+'°':'—'}　 Humidity ${c.now?c.now.relative_humidity_2m+'%':'—'}　 Wind ${c.now?Math.round(c.now.wind_speed_10m):'—'} km/h</div></article>`).join('')||'<div class="panel empty">Add a city above to load weather conditions.</div>';$('updated').textContent='Updated '+new Date().toLocaleTimeString()}function desc(n){if(n===0)return'Clear sky';if(n<=3)return'Partly cloudy';if(n<=48)return'Fog';if(n<=67)return'Rain / drizzle';if(n<=77)return'Snow';if(n<=82)return'Rain showers';return'Thunderstorm'}$('find').onclick=async()=>{let q=$('city').value.trim();if(!q)return;try{let r=await geo(q);if(!r.length)msg('No city found');else suggest(r)}catch(e){msg('Search failed')}};$('city').onkeydown=e=>{if(e.key==='Enter')$('find').click()};function selects(){['a','b','hc','sc','tc'].forEach(id=>{let s=$(id),v=s.value;s.innerHTML=C.map((c,i)=>`<option value="${i}">${esc(c.name)}, ${esc(c.country||'')}</option>`).join('');if(v<s.options.length)s.value=v});if(C.length>1)$('b').selectedIndex=1}
async function hist(c, y) {

    const currentYear = new Date().getFullYear();
    const selectedYear = Number(y);

    if (selectedYear > currentYear) {
        throw Error("Future historical data is unavailable.");
    }

    // Archive data can have a 5-7 day delay.
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const safeEnd = new Date(today);
    safeEnd.setDate(safeEnd.getDate() - 7);

    const yearEnd = new Date(selectedYear, 11, 31);

    const endDate = selectedYear === currentYear
        ? (safeEnd < yearEnd ? safeEnd : yearEnd)
        : yearEnd;

    const formatDate = date => {
        const y = date.getFullYear();
        const m = String(date.getMonth() + 1).padStart(2, "0");
        const d = String(date.getDate()).padStart(2, "0");
        return `${y}-${m}-${d}`;
    };

    const startDate = `${selectedYear}-01-01`;

    if (endDate < new Date(selectedYear, 0, 1)) {
        throw Error("Historical data is not available yet for this year.");
    }

    const end = formatDate(endDate);

    const url =
        `${ARC}?latitude=${c.latitude}` +
        `&longitude=${c.longitude}` +
        `&start_date=${startDate}` +
        `&end_date=${end}` +
        `&daily=temperature_2m_mean,precipitation_sum` +
        `&timezone=auto`;

    const response = await fetch(url);

    if (!response.ok) {
        throw Error("Historical weather data unavailable.");
    }

    const result = await response.json();

    if (!result.daily || !result.daily.time.length) {
        throw Error("No historical weather records found.");
    }

    return result.daily;
}
function monthly(d){let a=Array(12).fill(0),n=Array(12).fill(0);d.time.forEach((t,i)=>{let m=+t.slice(5,7)-1,v=d.temperature_2m_mean[i];if(v!=null){a[m]+=v;n[m]++}});return a.map((v,i)=>n[i]?+(v/n[i]).toFixed(1):null)}function mean(a){let v=a.filter(x=>x!=null);return v.length?+(v.reduce((x,y)=>x+y,0)/v.length).toFixed(1):null}function draw(id,old,type,labels,datasets){if(old)old.destroy();return new Chart($(id),{type,data:{labels,datasets},options:{responsive:true,maintainAspectRatio:false,plugins:{legend:{labels:{color:'#9bb5c9',font:{size:10}}}},scales:{x:{ticks:{color:'#8daabd'},grid:{color:'#ffffff0c'}},y:{ticks:{color:'#8daabd'},grid:{color:'#ffffff12'},title:{display:true,text:'Temperature °C',color:'#8daabd'}}}}})}const months=['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];$('compare').onclick=async()=>{let a=C[+$('a').value],b=C[+$('b').value],y=$('cy').value;if(!a||!b)return msg('Add two cities first');if(a.id===b.id)return msg('Select two different cities');try{let [x,z]=await Promise.all([hist(a,y),hist(b,y)]),ma=monthly(x),mb=monthly(z);$('compareInfo').textContent=`${a.name}: ${mean(ma)}°C average · ${b.name}: ${mean(mb)}°C average · Difference ${Math.abs(mean(ma)-mean(mb)).toFixed(1)}°C`;cc=draw('compareChart',cc,'line',months,[{label:a.name,data:ma,borderColor:'#4bd5e6',tension:.3,spanGaps:true},{label:b.name,data:mb,borderColor:'#9c8cff',tension:.3,spanGaps:true}])}catch(e){msg(e.message)}};$('history').onclick=async()=>{let c=C[+$('hc').value],y1=$('y1').value,y2=$('y2').value;if(!c)return msg('Add a city first');if(y1===y2)return msg('Choose different years');try{let [a,b]=await Promise.all([hist(c,y1),hist(c,y2)]),ma=monthly(a),mb=monthly(b);$('historyInfo').textContent=`${c.name}: ${mean(ma)}°C in ${y1} compared with ${mean(mb)}°C in ${y2}.`;hc=draw('historyChart',hc,'bar',months,[{label:y1,data:ma,backgroundColor:'#42cbd5aa'},{label:y2,data:mb,backgroundColor:'#9186eaaa'}])}catch(e){msg(e.message)}};$('season').onclick=async()=>{let c=C[+$('sc').value],y=$('sy').value;if(!c)return msg('Add a city first');try{let d=await hist(c,y),groups=[
    ['SUMMER',[3,4,5]],
    ['MONSOON',[6,7,8,9]],
    ['WINTER',[12,1,2]]
];$('seasons').innerHTML=groups.map(([n,ms])=>{let ix=d.time.map((t,i)=>({m:+t.slice(5,7),v:d.temperature_2m_mean[i],p:d.precipitation_sum[i]})).filter(x=>ms.includes(x.m));return `<div class="season"><small>${n} · ${y}</small><b>${mean(ix.map(x=>x.v))??'—'}°C</b><small>Mean temperature · ${Math.round(ix.reduce((s,x)=>s+(x.p||0),0))} mm precipitation</small></div>`}).join('')}catch(e){msg(e.message)}};$('heat').onclick=async()=>{let c=C[+$('tc').value],y=$('ty').value;if(!c)return msg('Add a city first');try{let d=await hist(c,y),m=monthly(d),base=mean(m),names=months.map(x=>x.toUpperCase());$('heatmap').innerHTML=m.map((v,i)=>{let a=v==null?null:+(v-base).toFixed(1),k=Math.min(1,Math.abs(a||0)/8),bg=a==null?'#173047':a>=0?`rgba(235,105,65,${.2+k*.65})`:`rgba(55,145,230,${.2+k*.65})`;return `<div class="heatcell" style="background:${bg}"><small>${names[i]}</small><b>${a==null?'—':(a>0?'+':'')+a+'°'}</b><span>${v==null?'No data':'Monthly mean '+v+'°C'}</span></div>`}).join('')}catch(e){msg(e.message)}};setupYearSelectors();
selects();
