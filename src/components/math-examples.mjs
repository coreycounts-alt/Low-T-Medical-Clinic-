import {escapeHtml as e} from '../lib/validation.mjs';
import {link} from './navigation.mjs';
import {restingEnergy,dailyEnergy,macroEnergy,activityFactors} from '../lib/education-math.mjs';
const intro=()=>'<p class="tool-notice"><strong>Educational demonstration only.</strong> All examples are fictional, not medical records or personalized recommendations. No personal values can be entered or submitted.</p>';
const back=routes=>'<p class="tool-back">'+link(routes,'/calculators','All educational tools','text-link')+' '+link(routes,'/library','Explore the library','text-link')+'</p>';
const table=(heading,rows)=>'<table class="tool-table"><caption>'+e(heading)+'</caption><tbody>'+rows.map(([a,b])=>'<tr><th scope="row">'+e(a)+'</th><td>'+e(b)+'</td></tr>').join('')+'</tbody></table>';
const disclosure=(id,label,body,open=false)=>'<details class="tool-disclosure" id="'+e(id)+'"'+(open?' open':'')+'><summary>'+e(label)+'</summary><div class="tool-disclosure-body">'+body+'</div></details>';
const reference=(name,locator)=>'<p class="tool-source"><strong>Source for review:</strong> '+e(name)+' · '+e(locator)+'</p>';
const factors=['Sedentary','Lightly active','Moderately active','Very active','Extremely active'];
const round=n=>Math.round(n).toLocaleString('en-US');
const profiles=[{label:'Example A',kg:80,cm:180,years:40,coefficient:5},{label:'Example B',kg:65,cm:165,years:50,coefficient:-161}];
function metabolism(routes){
 const blocks=profiles.map((p,i)=>{
 const ree=restingEnergy(p);return disclosure('energy-'+i,p.label+' · published equation branch '+(p.coefficient===5?'1':'2'),table('Fixed fictional example',[['Weight',p.kg+' kg'],['Height',p.cm+' cm'],['Age',p.years+' years'],['Published coefficient',String(p.coefficient)],['Resting energy estimate',round(ree)+' kcal/day']])+'<p class="math-step">10 × '+p.kg+' + 6.25 × '+p.cm+' − 5 × '+p.years+' '+(p.coefficient===5?'+ 5':'− 161')+' = '+ree+' kcal/day before rounding.</p><table class="tool-table"><caption>Effect of activity assumptions (approximate, kcal/day)</caption><thead><tr><th scope="col">Activity label</th><th scope="col">Factor</th><th scope="col">Estimate</th></tr></thead><tbody>'+activityFactors.map((a,j)=>'<tr><th scope="row">'+factors[j]+'</th><td>'+a+'</td><td>'+round(dailyEnergy(ree,a))+'</td></tr>').join('')+'</tbody></table><p>These are estimates of energy expenditure, not intake goals.</p>',i===0);
 }).join('');
 return intro()+'<div class="tool-split"><div><p class="eyebrow">WORKED EXAMPLES</p><h2>Resting energy and daily activity.</h2>'+blocks+'</div><aside class="tool-aside"><p class="eyebrow">MODEL NOTES</p><h2>Estimate, not prescription</h2><p>The published Mifflin–St Jeor resting-energy equation uses weight in kilograms, height in centimeters, age in years and a sex-specific constant (+5 for the study’s male branch, −161 for the female branch). It was derived in adults aged 19–78.</p><p>The activity factors are historical educational assumptions, not measured energy expenditure. They may be inaccurate for an individual. No calorie deficit, weight-loss projection or meal prescription is generated.</p></aside></div>'+reference('Mifflin et al., American Journal of Clinical Nutrition, 1990; 51:241–247','PMID 2305711; doi:10.1093/ajcn/51.2.241')+back(routes);
}
function nutrition(routes){
 const meals=[{label:'Example label A',protein:20,carbohydrate:30,fat:10},{label:'Example label B',protein:15,carbohydrate:25,fat:8},{label:'Example label C',protein:10,carbohydrate:10,fat:5}];
 return intro()+'<p class="eyebrow">ENERGY ACCOUNTING</p><h2>How label arithmetic works.</h2><div class="tool-card-grid">'+meals.map(m=>{let r=macroEnergy(m);return '<article class="tool-card"><h3>'+e(m.label)+'</h3><p class="tool-total">'+r.total+' <span>kcal (estimated)</span></p>'+table('Fictional food label',[['Protein',m.protein+' g × 4 = '+r.protein+' kcal'],['Carbohydrate',m.carbohydrate+' g × 4 = '+r.carbohydrate+' kcal'],['Fat',m.fat+' g × 9 = '+r.fat+' kcal']])+'</article>'}).join('')+'</div><p class="tool-notice">The standard 4/4/9 factors are a simplified accounting example. Actual labels can differ because of rounding, fiber, sugar alcohols or other calculation rules. These examples do not recommend what to eat, calorie limits, macros, hydration targets or medication-specific diets.</p>'+reference('FDA, Science and Our Food Supply, nutrition education guide','fda.gov/media/109430/download')+back(routes);
}
export function mathExamples(page,routes,{preview}) {
 if(!preview)return '<p class="tool-note">This educational prototype is not enabled for public use.</p>';
 return page.toolId==='energy-examples'?metabolism(routes):nutrition(routes);
}
