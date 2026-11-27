import { useEffect,useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { ArrowLeft,ChevronRight,GraduationCap,ShieldCheck,UserRound } from 'lucide-react';
import { services } from '../services';
import type { ListParams,ListResult,Permission,RecordItem,Role } from '../types';
import { number } from '../lib/utils';
import { errorMessage } from '../services/http';
import { permissionsForRole } from '../lib/permissions';
import { Loading,ErrorState,Empty } from './State';
import { Button } from './ui/button';
import { Dialog,DialogContent } from './ui/dialog';
import type { ReactNode } from 'react';

type GeographyView='provinces'|'universities'|'province-universities'|'university-students'|'establishments'|'establishment-faculties'|'faculties'|'faculty-students'|'departments'|'department-options'|'options'|'option-students'|'users'|'user-details'|'roles'|'role-permissions';
type GeographyEntryView='provinces'|'universities'|'establishments'|'faculties'|'departments'|'options'|'users'|'roles';
type GeographyData={provinces:RecordItem[];universities:RecordItem[];faculties:RecordItem[];departments:RecordItem[];options:RecordItem[];students:RecordItem[];users:RecordItem[];roles:RecordItem[]};
const permissionLabels:Record<Permission,string>={read:'Lecture',write:'Écriture',delete:'Suppression',finance:'Finance',admin:'Administration'};
const roleNames:Role[]=['Administrateur','Finance','Opérateur','Support','Observateur'];

async function loadAllRecords(service:{list:(params:ListParams)=>Promise<ListResult>}){
 const records:RecordItem[]=[];let page=1;let total=Infinity;
 while(records.length<total){const result=await service.list({page,pageSize:100,search:'',status:'',module:'all',sort:'name',order:'asc'});records.push(...result.data);total=result.total;if(!result.data.length)break;page++;}
 return records;
}

function normalizedName(value:unknown){return String(value??'').trim().normalize('NFD').replace(/\p{Diacritic}/gu,'').toLocaleLowerCase();}

export function uniqueUniversities(geography?:GeographyData){
 return [...new Map((geography?.universities||[]).map(university=>[normalizedName(university.name),university])).values()];
}

export function uniqueFaculties(geography?:GeographyData){
 return [...new Map((geography?.faculties||[]).map(faculty=>[normalizedName(faculty.name)+'|'+normalizedName(faculty.establishment),faculty])).values()];
}

export function useGeographyData(enabled:boolean){
 return useQuery({queryKey:['dashboard','geography'],queryFn:async()=>{const [provinces,universities,faculties,departments,options,students,users,roles]=await Promise.all([loadAllRecords(services.provinces),loadAllRecords(services.establishments),loadAllRecords(services.faculties),loadAllRecords(services.departments),loadAllRecords(services.options),loadAllRecords(services.students),loadAllRecords(services.users),loadAllRecords(services.roles)]);return {provinces,universities,faculties,departments,options,students,users,roles};},enabled});
}

export function GeographyDialog({open,onOpenChange,initialView='provinces'}:{open:boolean;onOpenChange:(open:boolean)=>void;initialView?:GeographyEntryView}){
 const [view,setView]=useState<GeographyView>(initialView);
 const [selectedProvince,setSelectedProvince]=useState<RecordItem|null>(null);
 const [selectedUniversity,setSelectedUniversity]=useState<RecordItem|null>(null);
 const [selectedFaculty,setSelectedFaculty]=useState<RecordItem|null>(null);
 const [selectedDepartment,setSelectedDepartment]=useState<RecordItem|null>(null);
 const [selectedOption,setSelectedOption]=useState<RecordItem|null>(null);
 const [selectedUser,setSelectedUser]=useState<RecordItem|null>(null);
 const [selectedRoleRecord,setSelectedRoleRecord]=useState<RecordItem|null>(null);
 const query=useGeographyData(open);
 useEffect(()=>{if(open){setView(initialView);setSelectedProvince(null);setSelectedUniversity(null);setSelectedFaculty(null);setSelectedDepartment(null);setSelectedOption(null);setSelectedUser(null);setSelectedRoleRecord(null);}},[open,initialView]);

 const geography=query.data;
 const universities=uniqueUniversities(geography);
 const faculties=uniqueFaculties(geography);
 const provinceUniversities=universities.filter(university=>normalizedName(university.province)===normalizedName(selectedProvince?.name));
 const facultiesForEstablishment=faculties.filter(faculty=>normalizedName(faculty.establishment)===normalizedName(selectedUniversity?.name));
 const optionsForDepartment=(department:RecordItem)=>geography?.options.filter(option=>normalizedName(option.department)===normalizedName(department.name))||[];
 const studentCount=(university:RecordItem)=>geography?.students.filter(student=>normalizedName(student.establishment)===normalizedName(university.name)).length||0;
 const facultyStudentCount=(faculty:RecordItem)=>geography?.students.filter(student=>normalizedName(student.establishment)===normalizedName(faculty.establishment)&&normalizedName(student.faculty)===normalizedName(faculty.name)).length||0;
 const departmentStudentCount=(department:RecordItem)=>geography?.students.filter(student=>normalizedName(student.faculty)===normalizedName(department.faculty)&&normalizedName(student.department)===normalizedName(department.name)).length||0;
 const optionStudentCount=(option:RecordItem)=>geography?.students.filter(student=>normalizedName(student.establishment)===normalizedName(option.establishment)&&normalizedName(student.faculty)===normalizedName(option.faculty)&&normalizedName(student.department)===normalizedName(option.department)&&normalizedName(student.option)===normalizedName(option.name)).length||0;
 const selectedRole=(role:string)=>roleNames.includes(role as Role)?role as Role:null;
 const rolePermissions=(role:string)=>{const validRole=selectedRole(role);return validRole?permissionsForRole(validRole):[];};
 const title=view==='provinces'?'Provinces':view==='universities'?'Universités':view==='establishments'?'Établissements':view==='faculties'?'Facultés':view==='departments'?'Départements':view==='options'?'Options':view==='users'?'Utilisateurs':view==='roles'?'Rôles et permissions':view==='province-universities'?String(selectedProvince?.name||'Universités'):view==='establishment-faculties'?String(selectedUniversity?.name||'Facultés'):view==='department-options'?String(selectedDepartment?.name||'Options'):view==='user-details'?String(selectedUser?.name||'Utilisateur'):view==='role-permissions'?String(selectedRoleRecord?.name||'Permissions'):String(selectedFaculty?.name||selectedUniversity?.name||selectedOption?.name||'Étudiants');
 const userRole=selectedUser?selectedRole(String(selectedUser.role)):null;
 const displayBack=view==='university-students'||view==='faculty-students'||view==='option-students'||view==='department-options'||view==='user-details'||view==='role-permissions';
 const back=()=>{
  if(view==='university-students'){setSelectedUniversity(null);setView(selectedProvince?'province-universities':'universities');}
  else if(view==='faculty-students'){setSelectedFaculty(null);setView(selectedUniversity?'establishment-faculties':'faculties');}
  else if(view==='option-students'){setSelectedOption(null);setView(selectedDepartment?'department-options':'options');}
  else if(view==='department-options'){setSelectedDepartment(null);setView('departments');}
  else if(view==='user-details'){setSelectedUser(null);setView('users');}
  else if(view==='role-permissions'){setSelectedRoleRecord(null);setView('roles');}
 };
 const detail=(icon:ReactNode,label:string,value:ReactNode)=><div className="geo-detail-row">{icon}<span><small>{label}</small><strong>{value}</strong></span></div>;
 const studentTotal=(count:number)=><div className="geo-student-total"><GraduationCap size={30}/><strong>{number(count)}</strong><span>étudiant(s)</span></div>;
 const list=(items:RecordItem[],emptyMessage:string,render:(item:RecordItem)=>{subtitle:string;onClick:()=>void})=>items.length?<div className="geo-list">{items.map(item=>{const entry=render(item);return <button type="button" className="geo-list-item" key={item.id} onClick={entry.onClick}><span><strong>{item.name}</strong><small>{entry.subtitle}</small></span><ChevronRight size={17}/></button>;})}</div>:<Empty message={emptyMessage}/>;
 const permissions=(role:string)=><div className="geo-permissions">{rolePermissions(role).map(permission=><span className="geo-permission" key={permission}><ShieldCheck size={15}/>{permissionLabels[permission]}</span>)}</div>;

 return <Dialog open={open} onOpenChange={onOpenChange}>
  <DialogContent title={title} description={view==='university-students'?'Nombre d’étudiants inscrits dans cette université.':view==='faculty-students'?'Nombre d’étudiants inscrits dans cette faculté.':view==='option-students'?'Nombre d’étudiants inscrits dans cette option.':view==='user-details'?'Compte, rôle et permissions associées.':view==='role-permissions'?'Permissions accordées à ce rôle.':'Cliquez sur un élément pour afficher les détails.'}>
   {displayBack&&<Button variant="ghost" onClick={back}><ArrowLeft size={16}/> Retour à la liste</Button>}
   {query.isPending?<Loading/>:query.isError?<ErrorState message={errorMessage(query.error)} retry={()=>void query.refetch()}/>:
    view==='university-students'?studentTotal(selectedUniversity?studentCount(selectedUniversity):0):
    view==='faculty-students'?studentTotal(selectedFaculty?facultyStudentCount(selectedFaculty):0):
    view==='option-students'?studentTotal(selectedOption?optionStudentCount(selectedOption):0):
    view==='user-details'&&selectedUser?<div className="geo-detail-list">{detail(<UserRound size={17}/>,'Adresse e-mail',selectedUser.email||'—')}{detail(<ShieldCheck size={17}/>,'Rôle',selectedUser.role||'Non défini')}{permissions(String(selectedUser.role||''))}</div>:
    view==='role-permissions'&&selectedRoleRecord?<div className="geo-detail-list">{permissions(String(selectedRoleRecord.name))}</div>:
    view==='provinces'?list(geography!.provinces,'Aucune province enregistrée.',province=>({subtitle:`${universities.filter(university=>normalizedName(university.province)===normalizedName(province.name)).length} université(s)`,onClick:()=>{setSelectedProvince(province);setView('province-universities');}})):
    view==='universities'||view==='province-universities'?list(view==='universities'?universities:provinceUniversities,'Aucune université enregistrée pour cette province.',university=>({subtitle:`${String(university.province||'Province non renseignée')} · ${number(studentCount(university))} étudiant(s)`,onClick:()=>{setSelectedUniversity(university);setView('university-students');}})):
    view==='establishments'?list(universities,'Aucun établissement enregistré.',establishment=>({subtitle:`${faculties.filter(faculty=>normalizedName(faculty.establishment)===normalizedName(establishment.name)).length} faculté(s)`,onClick:()=>{setSelectedUniversity(establishment);setView('establishment-faculties');}})):
    view==='establishment-faculties'?list(facultiesForEstablishment,'Aucune faculté enregistrée pour cet établissement.',faculty=>({subtitle:`${number(facultyStudentCount(faculty))} étudiant(s)`,onClick:()=>{setSelectedFaculty(faculty);setView('faculty-students');}})):
    view==='faculties'?list(faculties,'Aucune faculté enregistrée.',faculty=>({subtitle:`${String(faculty.establishment||'Établissement non renseigné')} · ${number(facultyStudentCount(faculty))} étudiant(s)`,onClick:()=>{setSelectedUniversity(null);setSelectedFaculty(faculty);setView('faculty-students');}})):
    view==='departments'?list(geography!.departments,'Aucun département enregistré.',department=>({subtitle:`${String(department.faculty||'Faculté non renseignée')} · ${number(departmentStudentCount(department))} étudiant(s)`,onClick:()=>{setSelectedDepartment(department);setView('department-options');}})):
    view==='department-options'?list(optionsForDepartment(selectedDepartment!),'Aucune option enregistrée pour ce département.',option=>({subtitle:`${number(optionStudentCount(option))} étudiant(s)`,onClick:()=>{setSelectedOption(option);setView('option-students');}})):
    view==='options'?list(geography!.options,'Aucune option enregistrée.',option=>({subtitle:`${String(option.department||'Département non renseigné')} · ${number(optionStudentCount(option))} étudiant(s)`,onClick:()=>{setSelectedOption(option);setView('option-students');}})):
    view==='users'?list(geography!.users,'Aucun utilisateur enregistré.',user=>({subtitle:`${String(user.email||'E-mail non renseigné')} · ${String(user.role||'Rôle non défini')}`,onClick:()=>{setSelectedUser(user);setView('user-details');}})):
    view==='roles'?list(geography!.roles,'Aucun rôle enregistré.',role=>({subtitle:`${rolePermissions(String(role.name)).length} permission(s)`,onClick:()=>{setSelectedRoleRecord(role);setView('role-permissions');}})):null}
  </DialogContent>
 </Dialog>;
}
