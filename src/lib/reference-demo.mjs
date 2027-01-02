// B3.1 educational arithmetic only. Not a validated clinical algorithm.
// No clinical reference intervals, analyte-specific targets or diagnostic scores.
export const DEMO_VERSION='1.0.0';
const decimal=/^(?:\d{1,10})(?:\.\d{1,8})?$/;
function parse(value){
  if(typeof value!=='string'||!decimal.test(value))return null;
  const [whole,fraction='']=value.split('.');
  const scaled=BigInt(whole)*100000000n+BigInt(fraction.padEnd(8,'0'));
  // Bounded fictional example domain, not a clinical limit. Exact decimal
  // comparison uses integers; chart coordinates use ordinary numbers.
  return scaled<=100000000000000n?{scaled,n:Number(value)}:null;
}
const invalid=(reason)=>({status:'notComparable',reason});
export function compareReference(example){
  if(!example||!['DU','AU'].includes(example.unit)||!['DU','AU'].includes(example.intervalUnit))return invalid('Missing or unsupported demonstration unit');
  if(example.unit!==example.intervalUnit)return invalid('Result and interval units differ');
  const value=parse(example.value),lower=parse(example.lower),upper=parse(example.upper);
  if(value===null||lower===null||upper===null)return invalid('A complete, exact decimal result and interval are required');
  if(lower.scaled>=upper.scaled)return invalid('Interval must have a lower endpoint smaller than the upper endpoint');
  const status=value.scaled<lower.scaled?'below':value.scaled>upper.scaled?'above':'within';
  return {status,value:value.n,lower:lower.n,upper:upper.n,unit:example.unit};
}
// Chart bounds include all observed values; never clamp a result to the interval.
export function plotReference(result){
  if(!result||result.status==='notComparable')return null;
  const {value,lower,upper}=result;
  if(![value,lower,upper].every(Number.isFinite)||lower>=upper||value<0||lower<0)return null;
  const min=Math.min(value,lower),max=Math.max(value,upper),span=max-min;
  const start=Math.max(0,min-span*.15),end=max+span*.15;
  const position=n=>30+(n-start)/(end-start)*440;
  return {start,end,xValue:position(value),xLower:position(lower),xUpper:position(upper)};
}
export const EXAMPLES=Object.freeze([
  {id:'within',label:'Within interval',value:'45',lower:'20',upper:'60',unit:'DU',intervalUnit:'DU'},
  {id:'below',label:'Below interval',value:'10',lower:'20',upper:'60',unit:'DU',intervalUnit:'DU'},
  {id:'above',label:'Above interval',value:'85',lower:'20',upper:'60',unit:'DU',intervalUnit:'DU'},
  {id:'lower',label:'Lower endpoint',value:'20',lower:'20',upper:'60',unit:'DU',intervalUnit:'DU'},
  {id:'upper',label:'Upper endpoint',value:'60',lower:'20',upper:'60',unit:'DU',intervalUnit:'DU'},
  {id:'mismatch',label:'Different units',value:'45',lower:'20',upper:'60',unit:'AU',intervalUnit:'DU'},
  {id:'missing',label:'Missing endpoint',value:'45',lower:'20',upper:'',unit:'DU',intervalUnit:'DU'},
  {id:'qualified',label:'Qualified result',value:'<5',lower:'20',upper:'60',unit:'DU',intervalUnit:'DU'}
].map(Object.freeze));
