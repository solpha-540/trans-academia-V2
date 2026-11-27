import { PageHeading } from '../components/PageHeading';
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight,Building2,MapPin,GraduationCap,Layers,Users,Shield,Network,Tags,Coins,Search,Settings2 } from 'lucide-react';
import { resourceList } from '../config/resources';
import { Input } from '../components/ui/input';
import { GeographyDialog } from '../components/GeographyDialog';
const icons=[Building2,MapPin,GraduationCap,Layers,Layers,Layers,Users,Shield,Network,Shield,Tags,Coins];
export function Administration(){
 const [search,setSearch]=useState('');
 const [geographyOpen,setGeographyOpen]=useState(false);
 const [geographyInitialView,setGeographyInitialView]=useState<'provinces'|'establishments'|'faculties'|'departments'|'options'|'users'|'roles'>('provinces');
 const openGeography=(view:'provinces'|'establishments'|'faculties'|'departments'|'options'|'users'|'roles')=>{setGeographyInitialView(view);setGeographyOpen(true);};
 return <>
  <PageHeading title={<>Administration</>} category={<>ORGANISATION</>} description={<>Structurez votre réseau et gérez les accès de vos équipes.</>} actions={<><span className="admin-tag"><Shield size={16}/> Administrateur</span></>}/>
  <div className="admin-banner"><Settings2 size={32}/><div><h2 className="box-title">Votre organisation, bien orchestrée.</h2><p>Des référentiels partagés pour une gestion cohérente de vos trois modules.</p></div></div>
  <div className="section-heading"><h2 className="box-title">Référentiels & configuration</h2><div className="search-box"><Search size={16}/><Input placeholder="Rechercher un paramètre…" value={search} onChange={e=>setSearch(e.target.value)} aria-label="Rechercher un référentiel"/></div></div>
  <div className="admin-grid">{resourceList.filter(r=>r.group==='Administration').map((r,i)=>({r,Icon:icons[i]})).filter(({r})=>!['entities','ip-rules'].includes(r.key)&&r.title.toLowerCase().includes(search.toLowerCase())).map(({r,Icon})=>{
   const initialView=r.key==='provinces'?'provinces':r.key==='establishments'?'establishments':r.key==='faculties'?'faculties':r.key==='departments'?'departments':r.key==='options'?'options':r.key==='users'?'users':r.key==='roles'?'roles':null;
   return <Link to={'/'+r.key} onClick={initialView?event=>{event.preventDefault();openGeography(initialView);}:undefined} key={r.key} className="admin-card"><span className="admin-card-icon"><Icon size={23}/></span><ArrowUpRight size={18}/><h3>{r.title}</h3><p>{r.description}</p><span>{initialView?'Consulter le référentiel':'Gérer le référentiel'} <ArrowUpRight size={13}/></span></Link>;
  })}</div>
  <div className="simulation-note"><Shield size={15}/> Les permissions et restrictions IP sont préparées côté interface. Leur application réelle dépendra de la future API.</div>
  <GeographyDialog open={geographyOpen} onOpenChange={setGeographyOpen} initialView={geographyInitialView}/>
 </>;
}
