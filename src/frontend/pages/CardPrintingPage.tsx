import { useEffect,useMemo,useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { ChevronLeft,ChevronRight,Search } from 'lucide-react';
import Spktables from '../../@spk/tables/spk-tables';
import { PageHeading } from '../components/PageHeading';
import { Empty,ErrorState,Loading } from '../components/State';
import { Badge } from '../components/ui/badge';
import { Input } from '../components/ui/input';
import { Button } from '../components/ui/button';
import { services } from '../services';
import { errorMessage } from '../services/http';
import { useUI } from '../stores/ui';
import type { ListParams,RecordItem } from '../types';

const makeParams=(module:ListParams['module']):ListParams=>({page:1,pageSize:100,search:'',status:'',module,sort:'createdAt',order:'desc'});
function studentPhoto(id:string,sex:string){const number=Number(id.match(/\d+$/)?.[0]||0);const photo=number%99||1;return `https://randomuser.me/api/portraits/${sex==='Féminin'?'women':'men'}/${photo}.jpg`;}
export function CardPrintingPage(){
 const module=useUI(s=>s.module);const [search,setSearch]=useState('');const [printStatus,setPrintStatus]=useState('');const [page,setPage]=useState(1);const [pageSize,setPageSize]=useState(10);
 const cards=useQuery({queryKey:['records','cards','printing',module],queryFn:()=>services.cards.list(makeParams(module))});
 const students=useQuery({queryKey:['records','students','card-printing-photos',module],queryFn:()=>services.students.list(makeParams(module))});
 const rows=useMemo(()=>{const term=search.trim().toLocaleLowerCase('fr');return (cards.data?.data||[]).filter(row=>(!printStatus||String(row.printStatus||'À imprimer')===printStatus)&&(!term||[row.name,row.cardNumber,row.entity,row.printStatus].some(value=>String(value||'').toLocaleLowerCase('fr').includes(term))));},[cards.data,search,printStatus]);
 useEffect(()=>{setPage(1);},[module,search,printStatus,pageSize]);
 const pages=Math.max(1,Math.ceil(rows.length/pageSize));const pageRows=rows.slice((page-1)*pageSize,page*pageSize);
 const person=(card:RecordItem)=>students.data?.data.find(student=>student.name===card.name&&student.module===card.module)||students.data?.data.find(student=>student.name===card.name);
 if(cards.isPending)return <Loading/>;
 if(cards.isError)return <ErrorState message={errorMessage(cards.error)} retry={()=>void cards.refetch()}/>;
 return <><PageHeading title="Impression carte" category="SCOLARITÉ · CARTES DE TRANSPORT"/>
  <section className="box panel table-panel card-printing-panel"><div className="table-toolbar"><div className="search-box"><Search size={17}/><Input value={search} onChange={event=>setSearch(event.target.value)} placeholder="Rechercher un titulaire ou une carte…" aria-label="Rechercher une carte"/></div><select className="input status-filter" aria-label="Filtrer par état d’impression" value={printStatus} onChange={event=>setPrintStatus(event.target.value)}><option value="">Toutes les cartes</option><option value="À imprimer">À imprimer</option><option value="Imprimée">Imprimées</option></select></div>
   {rows.length?<div className="table-scroll"><Spktables tableClass="table table-hover template-data-table" header={[{title:'Titulaire'},{title:'Numéro de carte'},{title:'Date d’expiration'},{title:'Impression'}]}>{pageRows.map(card=>{const student=person(card);return <tr key={card.id}><td><div className="table-person"><span className="avatar avatar-small subscriber-avatar"><img src={studentPhoto(student?.id||card.id,String(student?.sex||''))} alt="" onError={event=>{event.currentTarget.style.display='none';}}/></span><span><strong>{card.name}</strong><small>{student?.registration||card.id}</small></span></div></td><td><span className="reference">{card.cardNumber||'—'}</span></td><td>{card.expires?new Date(String(card.expires)+'T00:00:00').toLocaleDateString('fr-FR'):'—'}</td><td><Badge>{card.printStatus||'À imprimer'}</Badge></td></tr>;})}</Spktables></div>:<Empty message="Aucune carte ne correspond à ces filtres."/>}
   <div className="box-footer table-footer"><span>{rows.length?`${(page-1)*pageSize+1}–${Math.min(page*pageSize,rows.length)}`:'0'} sur {rows.length} résultats</span><div><label className="page-size">Lignes <select aria-label="Nombre de lignes par page" value={pageSize} onChange={event=>setPageSize(Number(event.target.value))}>{[5,10,20,50].map(size=><option key={size} value={size}>{size}</option>)}</select></label><Button size="icon" variant="outline" disabled={page===1} onClick={()=>setPage(current=>current-1)} aria-label="Page précédente"><ChevronLeft size={16}/></Button><span className="page-indicator">{page} / {pages}</span><Button size="icon" variant="outline" disabled={page>=pages} onClick={()=>setPage(current=>current+1)} aria-label="Page suivante"><ChevronRight size={16}/></Button></div></div>
  </section>
 </>;
}
