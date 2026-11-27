import type { RecordItem } from '../types';
export function buildDashboard(records:Record<string,RecordItem[]>,module:string,period:number){
 const days=[7,30,90].includes(period)?period:30;
 const latest=Math.max(Date.UTC(2026,10,3),...records.transactions.map(row=>Date.parse(row.createdAt)));
 const end=new Date(latest);end.setUTCHours(23,59,59,999);
 const start=end.getTime()-(days*86400000)+1;
 const selected=(key:string)=>records[key].filter(row=>module==='all'||row.module===module);
 const cardsSold=new Set(selected('cards').map(row=>String(row.cardNumber||row.id))).size;
 const subscriptions=selected('subscriptions');
 const subscriptionsCDF=subscriptions.filter(row=>String(row.currency||'CDF')==='CDF').reduce((sum,row)=>sum+Number(row.amount||0),0);
 const subscriptionsUSD=subscriptions.filter(row=>row.currency==='USD').reduce((sum,row)=>sum+Number(row.amount||0),0);
 const prelevements=selected('prelevements');
 const prelevementsCDF=prelevements.filter(row=>String(row.currency||'CDF')==='CDF').reduce((sum,row)=>sum+Number(row.amount||0),0);
 const prelevementsUSD=prelevements.filter(row=>row.currency==='USD').reduce((sum,row)=>sum+Number(row.amount||0),0);
 const transactions=selected('transactions').filter(row=>Date.parse(row.createdAt)>=start&&Date.parse(row.createdAt)<=end.getTime());
 const transactionsCDF=transactions.filter(row=>String(row.currency||'CDF')==='CDF');
 const transactionsUSD=transactions.filter(row=>row.currency==='USD');
 const succeeded=transactions.filter(row=>row.status==='Réussie');
 const bucketCount=days===7?7:days===30?6:12;
 const width=days*86400000/bucketCount;
 const series=Array.from({length:bucketCount},(_,i)=>{const left=start+i*width,right=start+(i+1)*width;const rows=transactions.filter(row=>Date.parse(row.createdAt)>=left&&Date.parse(row.createdAt)<right);return {name:new Intl.DateTimeFormat('fr-FR',{day:'2-digit',month:'short',timeZone:'UTC'}).format(new Date(left)),revenue:rows.filter(row=>row.status==='Réussie'&&String(row.currency||'CDF')==='CDF').reduce((sum,row)=>sum+Number(row.amount),0),transactions:rows.length};});
 const recent=[...transactions].sort((a,b)=>b.createdAt.localeCompare(a.createdAt)).slice(0,5).map(row=>({...row,sex:selected('students').find(student=>student.name===row.name&&student.module===row.module)?.sex}));
 return {students:selected('students').length,cards:selected('cards').filter(row=>row.status==='Active').length,cardsSold,subscriptionsCDF,subscriptionsUSD,prelevementsCDF,prelevementsUSD,revenue:succeeded.filter(row=>String(row.currency||'CDF')==='CDF').reduce((sum,row)=>sum+Number(row.amount),0),transactions:transactions.length,transactionsCDF:transactionsCDF.length,transactionsUSD:transactionsUSD.length,successRate:transactions.length?Math.round(succeeded.length/transactions.length*100):0,series,recent,distribution:['interurbain','kelasi','etudiant'].map((key,i)=>({name:['Inter Urbain','Kelasi','Étudiant'][i],value:transactions.filter(row=>row.module===key).length})),incidents:selected('tickets').filter(row=>row.status!=='Résolu').length,alerts:selected('monitoring').filter(row=>row.status==='Erreur').length};
}
