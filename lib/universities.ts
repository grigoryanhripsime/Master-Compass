import data from './seed.json';
export const statuses = ['Review','Priority','Keep','Maybe','Applied','Admitted','Removed'] as const;
export type Status = typeof statuses[number];
export const fields = ['Computational science','Bioinformatics','Biomedical informatics','AI & data science','Bioengineering'];
export const fundingOptions = ['Full possible','Research stipend','Partial / variable','Limited','Unknown'];
export type University = {
  id:string; name:string; city:string; country:string; program:string; field:string; rank:string;
  difficulty:number; tuition:string; cost:number; scholarship:string; funding:string; eligibility:string;
  exams:string; details:string; status:Status; url:string; notes:string;
};
export const initial = data as University[];
export const flags:Record<string,string> = { Germany:'🇩🇪', China:'🇨🇳', 'Hong Kong':'🇭🇰', Switzerland:'🇨🇭', Italy:'🇮🇹', Belgium:'🇧🇪', Sweden:'🇸🇪', Finland:'🇫🇮', Netherlands:'🇳🇱', Denmark:'🇩🇰', Austria:'🇦🇹', France:'🇫🇷', Luxembourg:'🇱🇺', 'South Korea':'🇰🇷', Singapore:'🇸🇬', 'Saudi Arabia':'🇸🇦', Canada:'🇨🇦', 'United Kingdom':'🇬🇧' };
export const focus = ['Germany','China','Hong Kong'];
export const rankValue = (rank:string) => Number(rank.match(/\d+/)?.[0] ?? 100000);
export const rankLabel = (u:University) => rankValue(u.rank)===100000?'—':'#'+u.rank;
export const blank = ():University => ({id:crypto.randomUUID(),name:'',city:'',country:'Germany',program:'',field:'Computational science',rank:'',difficulty:7,tuition:'',cost:-1,scholarship:'',funding:'Unknown',eligibility:'',exams:'',details:'',status:'Review',url:'',notes:''});
export function safeUrl(s:string){try{const u=new URL(s);return ['https:','http:'].includes(u.protocol)?u.href:''}catch{return ''}}
