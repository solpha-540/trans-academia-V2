import { useMemo,useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Search,Eye,Wallet,CalendarDays,BusFront } from 'lucide-react';
import Spktables from '../../@spk/tables/spk-tables';
import { PageHeading } from '../components/PageHeading';
import { services } from '../services';
import { useUI } from '../stores/ui';
import type { ListParams,RecordItem } from '../types';
import { money } from '../lib/utils';
import { Badge } from '../components/ui/badge';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { SheetContent } from '../components/ui/sheet';
import { Dialog } from '../components/ui/dialog';
import { Empty,ErrorState,Loading } from '../components/State';
import { errorMessage } from '../services/http';

function studentPhoto(id:string,sex:string){const number=Number(id.match(/\d+$/)?.[0]||0);const photo=number%99||1;return `https://randomuser.me/api/portraits/${sex==='Féminin'?'women':'men'}/${photo}.jpg`;}
const params=(module:ListParams['module']):ListParams=>({page:1,pageSize:100,search:'',status:'',module,sort:'createdAt',order:'desc'});
const date=(value:unknown)=>value?new Date(String(value)+'T00:00:00').toLocaleDateString('fr-FR'):'—';

export function SubscribersPage(){
 const module=useUI(s=>s.module);const [search,setSearch]=useState('');const [selected,setSelected]=useState<RecordItem|null>(null);
 const subscriptions=useQuery({queryKey:['records','subscriptions','subscribers',module],queryFn:()=>services.subscriptions.list(params(module))});
 const students=useQuery({queryKey:['records','students','subscriber-photos',module],queryFn:()=>services.students.list(params(module))});
 const rows=useMemo(()=>{const terms=search.trim().toLocaleLowerCase('fr');return (subscriptions.data?.data||[]).filter(row=>!terms||[row.name,row.cardNumber,row.plan,row.status].some(value=>String(value||'').toLocaleLowerCase('fr').includes(terms)));},[subscriptions.data,search]);
 const person=(row:RecordItem)=>students.data?.data.find(student=>student.name===row.name&&student.module===row.module)||students.data?.data.find(student=>student.name===row.name);
 if(subscriptions.isPending)return <Loading/>;
 if(subscriptions.isError)return <ErrorState message={errorMessage(subscriptions.error)} retry={()=>void subscriptions.refetch()}/>;
 return <><PageHeading title="Abonnés" category="SCOLARITÉ · ABONNEMENTS"/>
  <section className="box panel table-panel subscribers-panel"><div className="box-header panel-title subscribers-header"><div className="subscribers-heading"><h2 className="box-title">Liste des abonnés</h2><span className="count-pill">{rows.length}</span></div></div>
   <div className="table-toolbar"><div className="search-box"><Search size={17}/><Input value={search} onChange={event=>setSearch(event.target.value)} placeholder="Rechercher un abonné, une carte…" aria-label="Rechercher un abonné"/></div></div>
   {rows.length?<div className="table-scroll"><Spktables tableClass="table table-hover template-data-table" header={[{title:'Abonné'},{title:'Formule'},{title:'Carte'},{title:'Montant'},{title:'Échéance'},{title:'Statut'},{title:'Détail'}]}>{rows.map(row=>{const student=person(row);return <tr key={row.id} className="subscriber-row" onClick={()=>setSelected(row)}><td><div className="table-person"><span className="avatar avatar-small subscriber-avatar"><img src={studentPhoto(student?.id||row.id,String(student?.sex||''))} alt="" onError={event=>{event.currentTarget.style.display='none';}}/></span><span><strong>{row.name}</strong><small>{student?.registration||row.id}</small></span></div></td><td>{row.plan||'—'}</td><td><span className="reference">{row.cardNumber||'—'}</span></td><td className="amount">{money(Number(row.amount)||0,String(row.currency||'CDF'))}</td><td>{date(row.expires)}</td><td><Badge>{row.status}</Badge></td><td><Button variant="ghost" size="icon" aria-label={'Détails de l’abonnement de '+row.name} onClick={event=>{event.stopPropagation();setSelected(row);}}><Eye size={17}/></Button></td></tr>;})}</Spktables></div>:<Empty message={search?'Aucun abonné ne correspond à cette recherche.':'Aucun abonnement enregistré.'}/>}
  </section>
  <Dialog open={!!selected} onOpenChange={open=>{if(!open)setSelected(null);}}><SheetContent title={selected?.name||'Détail de l’abonné'} description="Détails de l’abonnement et du bénéficiaire.">{selected&&<><div className="subscriber-detail-profile"><span className="avatar avatar-large"><img src={studentPhoto(person(selected)?.id||selected.id,String(person(selected)?.sex||''))} alt="" onError={event=>{event.currentTarget.style.display='none';}}/></span><div><strong>{selected.name}</strong><small>{person(selected)?.registration||selected.id}</small></div><Badge>{selected.status}</Badge></div><div className="subscriber-detail-plan"><span><Wallet size={17}/> Formule</span><strong>{selected.plan||'—'}</strong></div><dl className="details-grid"><div><dt>Montant</dt><dd>{money(Number(selected.amount)||0,String(selected.currency||'CDF'))}</dd></div><div><dt>Devise</dt><dd>{selected.currency||'CDF'}</dd></div><div><dt>Numéro de carte</dt><dd>{selected.cardNumber||'—'}</dd></div><div><dt>Entité</dt><dd>{selected.entity||'—'}</dd></div><div><dt>Date d’échéance</dt><dd><CalendarDays size={14}/> {date(selected.expires)}</dd></div><div><dt>Module</dt><dd><BusFront size={14}/> {selected.module}</dd></div><div><dt>Référence abonnement</dt><dd>{selected.id}</dd></div><div><dt>Créé le</dt><dd>{new Date(selected.createdAt).toLocaleDateString('fr-FR')}</dd></div></dl></>}</SheetContent></Dialog>
 </>;
}
