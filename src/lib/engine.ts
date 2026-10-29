export type Mark = 'correct' | 'present' | 'absent';
export const RULES = {attempts:6,roundSeconds:60,rounds:6,freeMatches:4,turnHours:24} as const;
export function normalize(text:string) { return text.normalize('NFC').replace(/[يى]/g,'ی').replace(/ك/g,'ک').replace(/[أإآ]/g,'ا').replace(/[\u064B-\u065F\u0670\u0640\u200c\u200d\s]/g,''); }
export function evaluate(guess:string,answer:string):Mark[] {
 const g=Array.from(normalize(guess)),a=Array.from(normalize(answer));
 if(g.length!==a.length)throw new Error('Word lengths must match');
 const result:Mark[]=g.map(()=>'absent');const left=new Map<string,number>();
 a.forEach((letter,i)=>{if(g[i]===letter)result[i]='correct';else left.set(letter,(left.get(letter)??0)+1);});
 g.forEach((letter,i)=>{if(result[i]!=='correct'&&(left.get(letter)??0)>0){result[i]='present';left.set(letter,left.get(letter)!-1);}});
 return result;
}