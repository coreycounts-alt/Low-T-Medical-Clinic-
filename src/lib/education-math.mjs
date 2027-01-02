// B3.1 fixed fictional-example energy arithmetic; not recovered clinical code.
export const ENERGY_MATH_VERSION='1.0.0';
const number=v=>typeof v==='number'&&Number.isFinite(v)&&v>=0&&v<=1e9;
export const activityFactors=Object.freeze([1.2,1.375,1.55,1.725,1.9]);
// Mifflin et al., 1990, PMID 2305711; published simplified REE equation.
// Coefficients are newly transcribed from publication, not recovered Low T code.
export function restingEnergy({kg,cm,years,coefficient}={}) {
  if(![kg,cm,years].every(number)||kg<=0||cm<=0||years<19||years>78||![5,-161].includes(coefficient)) throw new RangeError('Example is outside this arithmetic demonstration domain');
  const ree=10*kg+6.25*cm-5*years+coefficient;
  if(!number(ree)||ree<=0)throw new RangeError('Nonpositive energy estimate');
  return ree;
}
export function dailyEnergy(ree,factor){
  if(!number(ree)||ree<=0||!activityFactors.includes(factor))throw new RangeError('Invalid example factor or resting energy');
  return ree*factor;
}
// General energy accounting, not a nutritional prescription; does not handle label exceptions.
export function macroEnergy({protein,carbohydrate,fat}={}){
  if(![protein,carbohydrate,fat].every(number))throw new RangeError('Invalid example grams');
  const p=4*protein,c=4*carbohydrate,f=9*fat;
  return {protein:p,carbohydrate:c,fat:f,total:p+c+f};
}
