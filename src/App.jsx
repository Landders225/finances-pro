import { useState, useMemo } from "react";

const CATEGORIES = {
  "Logement": ["Loyer","Électricité","Eau","Internet","Entretien"],
  "Alimentation": ["Courses","Restaurant","Café","Livraison"],
  "Transport": ["Carburant","Transport en commun","Taxi/VTC","Entretien véhicule"],
  "Santé": ["Médicaments","Consultation","Mutuelle","Sport"],
  "Loisirs": ["Sorties","Streaming","Voyage","Hobby"],
  "Éducation": ["Formation","Livres","Abonnements"],
  "Épargne": ["Épargne mensuelle","Investissement","Retraite"],
  "Autres": ["Divers","Imprévus","Cadeaux"]
};

const MODES = ["Espèces","Carte bancaire","Virement","Mobile Money","Chèque"];
const PRIORITES = ["Essentiel","Important","Confort","Superflu"];
const MOIS = ["Jan","Fév","Mar","Avr","Mai","Jun","Jul","Aoû","Sep","Oct","Nov","Déc"];

const DEFAULT_BUDGETS = {
  "Logement":250000,"Alimentation":150000,"Transport":80000,
  "Santé":50000,"Loisirs":60000,"Éducation":40000,"Épargne":100000,"Autres":30000
};

const fmt = n => new Intl.NumberFormat("fr-FR").format(Math.round(n)) + " FCFA";
const pct = (a,b) => b ? Math.round((a/b)*100) : 0;

const PALETTE = {
  success:"#1D9E75", warning:"#BA7517", danger:"#E24B4A",
  info:"#378ADD", purple:"#7F77DD", bg:"var(--color-background-secondary)",
  card:"var(--color-background-primary)", text:"var(--color-text-primary)",
  muted:"var(--color-text-secondary)", border:"var(--color-border-tertiary)"
};

function KPI({label,value,sub,color,icon}){
  return(
    <div style={{background:PALETTE.card,border:`0.5px solid ${PALETTE.border}`,borderRadius:12,padding:"14px 16px",minWidth:0}}>
      <div style={{display:"flex",alignItems:"center",gap:8,marginBottom:6}}>
        <i className={`ti ${icon}`} style={{fontSize:18,color:color||PALETTE.info}} aria-hidden="true"/>
        <span style={{fontSize:12,color:PALETTE.muted}}>{label}</span>
      </div>
      <div style={{fontSize:20,fontWeight:500,color:PALETTE.text}}>{value}</div>
      {sub&&<div style={{fontSize:11,color:PALETTE.muted,marginTop:2}}>{sub}</div>}
    </div>
  );
}

function Progress({val,max,color}){
  const p=Math.min(100,pct(val,max));
  const c=p>90?PALETTE.danger:p>70?PALETTE.warning:PALETTE.success;
  return(
    <div style={{background:PALETTE.bg,borderRadius:99,height:8,overflow:"hidden"}}>
      <div style={{width:`${p}%`,height:"100%",background:color||c,borderRadius:99,transition:"width .4s"}}/>
    </div>
  );
}

const TABS=[
  {id:"dashboard",label:"Tableau de bord",icon:"ti-dashboard"},
  {id:"depenses",label:"Dépenses",icon:"ti-list"},
  {id:"budget",label:"Budget",icon:"ti-target"},
  {id:"epargne",label:"Épargne",icon:"ti-piggy-bank"},
  {id:"analyses",label:"Analyses",icon:"ti-chart-bar"},
];

export default function App(){
  const [tab,setTab]=useState("dashboard");
  const [salaire,setSalaire]=useState(500000);
  const [revenus,setRevenus]=useState(50000);
  const [depenses,setDepenses]=useState([
    {id:1,date:"2025-05-01",heure:"08:30",desc:"Loyer mai",cat:"Logement",scat:"Loyer",montant:200000,type:"Fixe",mode:"Virement",prio:"Essentiel",note:""},
    {id:2,date:"2025-05-02",heure:"12:15",desc:"Courses supermarché",cat:"Alimentation",scat:"Courses",montant:45000,type:"Variable",mode:"Carte bancaire",prio:"Essentiel",note:""},
    {id:3,date:"2025-05-03",heure:"18:00",desc:"Restaurant",cat:"Alimentation",scat:"Restaurant",montant:25000,type:"Variable",mode:"Espèces",prio:"Confort",note:""},
    {id:4,date:"2025-05-04",heure:"07:45",desc:"Transport",cat:"Transport",scat:"Carburant",montant:30000,type:"Variable",mode:"Espèces",prio:"Essentiel",note:""},
    {id:5,date:"2025-05-05",heure:"20:00",desc:"Netflix",cat:"Loisirs",scat:"Streaming",montant:6000,type:"Fixe",mode:"Carte bancaire",prio:"Confort",note:""},
    {id:6,date:"2025-05-06",heure:"09:00",desc:"Épargne mensuelle",cat:"Épargne",scat:"Épargne mensuelle",montant:80000,type:"Fixe",mode:"Virement",prio:"Essentiel",note:""},
  ]);
  const [budgets,setBudgets]=useState({...DEFAULT_BUDGETS});
  const [objectifs,setObjectifs]=useState([
    {id:1,nom:"Fonds d'urgence",cible:1000000,actuel:350000,couleur:PALETTE.info},
    {id:2,nom:"Vacances",cible:500000,actuel:120000,couleur:PALETTE.purple},
    {id:3,nom:"Nouveau téléphone",cible:250000,actuel:250000,couleur:PALETTE.success},
  ]);
  const [newDep,setNewDep]=useState({date:new Date().toISOString().split("T")[0],heure:"12:00",desc:"",cat:"Alimentation",scat:"Courses",montant:"",type:"Variable",mode:"Espèces",prio:"Important",note:""});
  const [newObj,setNewObj]=useState({nom:"",cible:"",actuel:"",couleur:PALETTE.info});
  const [filtCat,setFiltCat]=useState("Toutes");
  const [search,setSearch]=useState("");

  const totalDep=useMemo(()=>depenses.reduce((s,d)=>s+d.montant,0),[depenses]);
  const totalRev=salaire+revenus;
  const restant=totalRev-totalDep;
  const epargneM=depenses.filter(d=>d.cat==="Épargne").reduce((s,d)=>s+d.montant,0);
  const tauxEp=pct(epargneM,totalRev);
  const depParCat=useMemo(()=>{
    const m={};
    depenses.forEach(d=>{if(!m[d.cat])m[d.cat]=0;m[d.cat]+=d.montant;});
    return m;
  },[depenses]);

  const filteredDep=useMemo(()=>depenses.filter(d=>
    (filtCat==="Toutes"||d.cat===filtCat)&&
    (d.desc.toLowerCase().includes(search.toLowerCase())||d.cat.toLowerCase().includes(search.toLowerCase()))
  ),[depenses,filtCat,search]);

  const addDep=()=>{
    if(!newDep.desc||!newDep.montant)return;
    setDepenses(p=>[...p,{...newDep,id:Date.now(),montant:parseFloat(newDep.montant)}]);
    setNewDep(p=>({...p,desc:"",montant:"",note:""}));
  };
  const delDep=id=>setDepenses(p=>p.filter(d=>d.id!==id));

  const addObj=()=>{
    if(!newObj.nom||!newObj.cible)return;
    setObjectifs(p=>[...p,{...newObj,id:Date.now(),cible:parseFloat(newObj.cible),actuel:parseFloat(newObj.actuel)||0}]);
    setNewObj({nom:"",cible:"",actuel:"",couleur:PALETTE.info});
  };

  const healthScore=useMemo(()=>{
    let s=100;
    if(tauxEp<10)s-=20; else if(tauxEp<20)s-=10;
    if(restant<0)s-=30;
    Object.keys(budgets).forEach(c=>{const sp=pct(depParCat[c]||0,budgets[c]);if(sp>100)s-=10;});
    return Math.max(0,s);
  },[tauxEp,restant,budgets,depParCat]);

  const healthColor=healthScore>=70?PALETTE.success:healthScore>=40?PALETTE.warning:PALETTE.danger;
  const healthLabel=healthScore>=70?"Bonne santé financière":healthScore>=40?"À améliorer":"Situation critique";

  return(
    <div style={{fontFamily:"var(--font-sans)",color:PALETTE.text,minHeight:"100vh",background:"var(--color-background-tertiary)",padding:"0 0 2rem"}}>
      <h2 className="sr-only">Gestionnaire de finances personnelles</h2>

      {/* Header */}
      <div style={{background:PALETTE.card,borderBottom:`0.5px solid ${PALETTE.border}`,padding:"12px 20px",display:"flex",alignItems:"center",gap:12,marginBottom:0}}>
        <i className="ti ti-wallet" style={{fontSize:22,color:PALETTE.info}} aria-hidden="true"/>
        <div>
          <div style={{fontWeight:500,fontSize:16}}>FinancesPro</div>
          <div style={{fontSize:11,color:PALETTE.muted}}>Gestion financière personnelle</div>
        </div>
        <div style={{marginLeft:"auto",display:"flex",alignItems:"center",gap:8}}>
          <div style={{fontSize:12,color:PALETTE.muted}}>Score santé :</div>
          <div style={{fontWeight:500,fontSize:14,color:healthColor}}>{healthScore}/100</div>
          <div style={{fontSize:11,color:healthColor}}>— {healthLabel}</div>
        </div>
      </div>

      {/* Tabs */}
      <div style={{background:PALETTE.card,borderBottom:`0.5px solid ${PALETTE.border}`,display:"flex",overflowX:"auto",gap:2,padding:"0 12px"}}>
        {TABS.map(t=>(
          <button key={t.id} onClick={()=>setTab(t.id)}
            style={{border:"none",background:"none",padding:"10px 14px",cursor:"pointer",fontSize:13,fontWeight:tab===t.id?500:400,
              color:tab===t.id?PALETTE.info:PALETTE.muted,borderBottom:tab===t.id?`2px solid ${PALETTE.info}`:"2px solid transparent",
              display:"flex",alignItems:"center",gap:6,whiteSpace:"nowrap"}}>
            <i className={`ti ${t.icon}`} style={{fontSize:15}} aria-hidden="true"/>
            {t.label}
          </button>
        ))}
      </div>

      <div style={{padding:"20px 16px",maxWidth:860,margin:"0 auto"}}>

        {/* ===== DASHBOARD ===== */}
        {tab==="dashboard"&&(
          <div>
            {/* Salaire config */}
            <div style={{background:PALETTE.card,border:`0.5px solid ${PALETTE.border}`,borderRadius:12,padding:"14px 16px",marginBottom:16,display:"flex",gap:16,flexWrap:"wrap"}}>
              <div style={{flex:1,minWidth:160}}>
                <label style={{fontSize:12,color:PALETTE.muted,display:"block",marginBottom:4}}>Salaire mensuel (FCFA)</label>
                <input type="number" value={salaire} onChange={e=>setSalaire(+e.target.value)}
                  style={{width:"100%",padding:"6px 10px",borderRadius:8,border:`0.5px solid ${PALETTE.border}`,fontSize:14,fontWeight:500,background:"var(--color-background-secondary)",color:PALETTE.text}}/>
              </div>
              <div style={{flex:1,minWidth:160}}>
                <label style={{fontSize:12,color:PALETTE.muted,display:"block",marginBottom:4}}>Revenus additionnels (FCFA)</label>
                <input type="number" value={revenus} onChange={e=>setRevenus(+e.target.value)}
                  style={{width:"100%",padding:"6px 10px",borderRadius:8,border:`0.5px solid ${PALETTE.border}`,fontSize:14,background:"var(--color-background-secondary)",color:PALETTE.text}}/>
              </div>
            </div>

            {/* KPIs */}
            <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(160px,1fr))",gap:12,marginBottom:16}}>
              <KPI label="Revenus totaux" value={fmt(totalRev)} icon="ti-trending-up" color={PALETTE.success}/>
              <KPI label="Dépenses totales" value={fmt(totalDep)} icon="ti-trending-down" color={PALETTE.danger}/>
              <KPI label="Argent restant" value={fmt(restant)} icon="ti-cash" color={restant>=0?PALETTE.success:PALETTE.danger}/>
              <KPI label="Épargne du mois" value={fmt(epargneM)} sub={`Taux : ${tauxEp}%`} icon="ti-piggy-bank" color={PALETTE.purple}/>
            </div>

            {/* Budget Progress */}
            <div style={{background:PALETTE.card,border:`0.5px solid ${PALETTE.border}`,borderRadius:12,padding:"16px",marginBottom:16}}>
              <div style={{fontWeight:500,fontSize:14,marginBottom:12,display:"flex",alignItems:"center",gap:8}}>
                <i className="ti ti-chart-bar" style={{fontSize:16,color:PALETTE.info}} aria-hidden="true"/>
                Consommation budgétaire par catégorie
              </div>
              {Object.keys(DEFAULT_BUDGETS).map(cat=>{
                const dep=depParCat[cat]||0;
                const bud=budgets[cat]||1;
                const p=pct(dep,bud);
                const c=p>100?PALETTE.danger:p>80?PALETTE.warning:PALETTE.success;
                return(
                  <div key={cat} style={{marginBottom:10}}>
                    <div style={{display:"flex",justifyContent:"space-between",marginBottom:4,fontSize:13}}>
                      <span>{cat}</span>
                      <span style={{color:c}}>{fmt(dep)} / {fmt(bud)} <span style={{fontSize:11,color:PALETTE.muted}}>({p}%)</span></span>
                    </div>
                    <Progress val={dep} max={bud}/>
                  </div>
                );
              })}
            </div>

            {/* Résumé santé */}
            <div style={{background:PALETTE.card,border:`0.5px solid ${PALETTE.border}`,borderRadius:12,padding:"16px",display:"flex",gap:16,flexWrap:"wrap",alignItems:"center"}}>
              <div style={{flex:1,minWidth:200}}>
                <div style={{fontSize:12,color:PALETTE.muted,marginBottom:4}}>Score de santé financière</div>
                <div style={{fontSize:32,fontWeight:500,color:healthColor}}>{healthScore}<span style={{fontSize:16}}>/100</span></div>
                <div style={{fontSize:12,color:healthColor,marginBottom:8}}>{healthLabel}</div>
                <Progress val={healthScore} max={100} color={healthColor}/>
              </div>
              <div style={{flex:2,minWidth:200}}>
                <div style={{fontSize:12,color:PALETTE.muted,marginBottom:8}}>Résumé du mois</div>
                {[
                  {l:"Budget consommé",v:`${pct(totalDep,totalRev)}%`,c:pct(totalDep,totalRev)>90?PALETTE.danger:PALETTE.text},
                  {l:"Taux d'épargne",v:`${tauxEp}%`,c:tauxEp>=20?PALETTE.success:tauxEp>=10?PALETTE.warning:PALETTE.danger},
                  {l:"Solde actuel",v:fmt(restant),c:restant>=0?PALETTE.success:PALETTE.danger},
                  {l:"Nb de dépenses",v:`${depenses.length} transactions`},
                ].map(r=>(
                  <div key={r.l} style={{display:"flex",justifyContent:"space-between",padding:"4px 0",borderBottom:`0.5px solid ${PALETTE.border}`,fontSize:13}}>
                    <span style={{color:PALETTE.muted}}>{r.l}</span>
                    <span style={{fontWeight:500,color:r.c||PALETTE.text}}>{r.v}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* ===== DÉPENSES ===== */}
        {tab==="depenses"&&(
          <div>
            {/* Formulaire ajout */}
            <div style={{background:PALETTE.card,border:`0.5px solid ${PALETTE.border}`,borderRadius:12,padding:"16px",marginBottom:16}}>
              <div style={{fontWeight:500,fontSize:14,marginBottom:12,display:"flex",alignItems:"center",gap:8}}>
                <i className="ti ti-plus" style={{fontSize:16,color:PALETTE.success}} aria-hidden="true"/>
                Ajouter une dépense
              </div>
              <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(140px,1fr))",gap:10}}>
                <div><label style={{fontSize:11,color:PALETTE.muted}}>Date</label>
                  <input type="date" value={newDep.date} onChange={e=>setNewDep(p=>({...p,date:e.target.value}))} style={{width:"100%"}}/></div>
                <div><label style={{fontSize:11,color:PALETTE.muted}}>Heure</label>
                  <input type="time" value={newDep.heure} onChange={e=>setNewDep(p=>({...p,heure:e.target.value}))} style={{width:"100%"}}/></div>
                <div style={{gridColumn:"span 2"}}><label style={{fontSize:11,color:PALETTE.muted}}>Description *</label>
                  <input placeholder="Description..." value={newDep.desc} onChange={e=>setNewDep(p=>({...p,desc:e.target.value}))} style={{width:"100%"}}/></div>
                <div><label style={{fontSize:11,color:PALETTE.muted}}>Catégorie</label>
                  <select value={newDep.cat} onChange={e=>setNewDep(p=>({...p,cat:e.target.value,scat:CATEGORIES[e.target.value][0]}))} style={{width:"100%"}}>
                    {Object.keys(CATEGORIES).map(c=><option key={c}>{c}</option>)}</select></div>
                <div><label style={{fontSize:11,color:PALETTE.muted}}>Sous-catégorie</label>
                  <select value={newDep.scat} onChange={e=>setNewDep(p=>({...p,scat:e.target.value}))} style={{width:"100%"}}>
                    {(CATEGORIES[newDep.cat]||[]).map(s=><option key={s}>{s}</option>)}</select></div>
                <div><label style={{fontSize:11,color:PALETTE.muted}}>Montant (FCFA) *</label>
                  <input type="number" placeholder="0" value={newDep.montant} onChange={e=>setNewDep(p=>({...p,montant:e.target.value}))} style={{width:"100%"}}/></div>
                <div><label style={{fontSize:11,color:PALETTE.muted}}>Mode de paiement</label>
                  <select value={newDep.mode} onChange={e=>setNewDep(p=>({...p,mode:e.target.value}))} style={{width:"100%"}}>
                    {MODES.map(m=><option key={m}>{m}</option>)}</select></div>
                <div><label style={{fontSize:11,color:PALETTE.muted}}>Priorité</label>
                  <select value={newDep.prio} onChange={e=>setNewDep(p=>({...p,prio:e.target.value}))} style={{width:"100%"}}>
                    {PRIORITES.map(pr=><option key={pr}>{pr}</option>)}</select></div>
                <div><label style={{fontSize:11,color:PALETTE.muted}}>Type</label>
                  <select value={newDep.type} onChange={e=>setNewDep(p=>({...p,type:e.target.value}))} style={{width:"100%"}}>
                    <option>Fixe</option><option>Variable</option><option>Exceptionnelle</option></select></div>
              </div>
              <button onClick={addDep} style={{marginTop:12,padding:"8px 20px",background:PALETTE.success,color:"#fff",border:"none",borderRadius:8,cursor:"pointer",fontSize:13,fontWeight:500}}>
                <i className="ti ti-plus" aria-hidden="true"/> Ajouter
              </button>
            </div>

            {/* Filtres */}
            <div style={{display:"flex",gap:10,marginBottom:12,flexWrap:"wrap"}}>
              <input placeholder="Rechercher..." value={search} onChange={e=>setSearch(e.target.value)}
                style={{flex:1,minWidth:140}}/>
              <select value={filtCat} onChange={e=>setFiltCat(e.target.value)}>
                <option value="Toutes">Toutes catégories</option>
                {Object.keys(CATEGORIES).map(c=><option key={c}>{c}</option>)}
              </select>
            </div>

            {/* Tableau dépenses */}
            <div style={{background:PALETTE.card,border:`0.5px solid ${PALETTE.border}`,borderRadius:12,overflow:"hidden"}}>
              <div style={{overflowX:"auto"}}>
                <table style={{width:"100%",borderCollapse:"collapse",fontSize:13}}>
                  <thead>
                    <tr style={{background:"var(--color-background-secondary)"}}>
                      {["Date","Description","Catégorie","Montant","Priorité","Mode",""].map(h=>(
                        <th key={h} style={{padding:"10px 12px",textAlign:"left",fontWeight:500,fontSize:12,color:PALETTE.muted,borderBottom:`0.5px solid ${PALETTE.border}`,whiteSpace:"nowrap"}}>{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {filteredDep.length===0&&(
                      <tr><td colSpan={7} style={{padding:"20px",textAlign:"center",color:PALETTE.muted}}>Aucune dépense trouvée</td></tr>
                    )}
                    {filteredDep.map((d,i)=>{
                      const prioColor={Essentiel:PALETTE.danger,Important:PALETTE.warning,Confort:PALETTE.info,Superflu:PALETTE.muted}[d.prio]||PALETTE.muted;
                      return(
                        <tr key={d.id} style={{borderBottom:`0.5px solid ${PALETTE.border}`,background:i%2===0?PALETTE.card:"var(--color-background-secondary)"}}>
                          <td style={{padding:"9px 12px",whiteSpace:"nowrap",color:PALETTE.muted}}>{d.date}</td>
                          <td style={{padding:"9px 12px"}}>
                            <div style={{fontWeight:500}}>{d.desc}</div>
                            <div style={{fontSize:11,color:PALETTE.muted}}>{d.scat}</div>
                          </td>
                          <td style={{padding:"9px 12px"}}>
                            <span style={{background:"var(--color-background-info)",color:PALETTE.info,fontSize:11,padding:"2px 8px",borderRadius:99}}>{d.cat}</span>
                          </td>
                          <td style={{padding:"9px 12px",fontWeight:500,whiteSpace:"nowrap"}}>{fmt(d.montant)}</td>
                          <td style={{padding:"9px 12px"}}>
                            <span style={{color:prioColor,fontSize:11,fontWeight:500}}>{d.prio}</span>
                          </td>
                          <td style={{padding:"9px 12px",fontSize:12,color:PALETTE.muted}}>{d.mode}</td>
                          <td style={{padding:"9px 12px"}}>
                            <button onClick={()=>delDep(d.id)} style={{border:"none",background:"none",cursor:"pointer",color:PALETTE.danger,fontSize:16}}>
                              <i className="ti ti-trash" aria-label="Supprimer"/>
                            </button>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                  <tfoot>
                    <tr style={{background:"var(--color-background-secondary)",borderTop:`0.5px solid ${PALETTE.border}`}}>
                      <td colSpan={3} style={{padding:"10px 12px",fontWeight:500,fontSize:13}}>Total ({filteredDep.length} dépenses)</td>
                      <td style={{padding:"10px 12px",fontWeight:500,color:PALETTE.danger}}>{fmt(filteredDep.reduce((s,d)=>s+d.montant,0))}</td>
                      <td colSpan={3}/>
                    </tr>
                  </tfoot>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* ===== BUDGET ===== */}
        {tab==="budget"&&(
          <div>
            <div style={{fontWeight:500,fontSize:14,marginBottom:12,color:PALETTE.muted}}>Définissez vos budgets par catégorie et suivez vos écarts en temps réel.</div>
            <div style={{display:"grid",gap:12}}>
              {Object.keys(DEFAULT_BUDGETS).map(cat=>{
                const dep=depParCat[cat]||0;
                const bud=budgets[cat]||0;
                const ecart=bud-dep;
                const p=pct(dep,bud);
                const c=p>100?PALETTE.danger:p>80?PALETTE.warning:PALETTE.success;
                return(
                  <div key={cat} style={{background:PALETTE.card,border:`0.5px solid ${p>100?PALETTE.danger:PALETTE.border}`,borderRadius:12,padding:"14px 16px"}}>
                    <div style={{display:"flex",alignItems:"center",gap:12,marginBottom:10,flexWrap:"wrap"}}>
                      <div style={{fontWeight:500,fontSize:14,flex:1,minWidth:120}}>{cat}</div>
                      <div style={{display:"flex",alignItems:"center",gap:8}}>
                        <label style={{fontSize:12,color:PALETTE.muted}}>Budget :</label>
                        <input type="number" value={bud}
                          onChange={e=>setBudgets(b=>({...b,[cat]:+e.target.value}))}
                          style={{width:120,padding:"4px 8px",borderRadius:6,border:`0.5px solid ${PALETTE.border}`,fontSize:13,background:"var(--color-background-secondary)",color:PALETTE.text}}/>
                        <span style={{fontSize:11,color:PALETTE.muted}}>FCFA</span>
                      </div>
                    </div>
                    <Progress val={dep} max={bud}/>
                    <div style={{display:"flex",justifyContent:"space-between",marginTop:8,fontSize:12}}>
                      <span style={{color:PALETTE.muted}}>Dépensé : <b style={{color:PALETTE.text}}>{fmt(dep)}</b></span>
                      <span style={{color:c}}>
                        {p>100?<><i className="ti ti-alert-triangle" aria-hidden="true"/> Dépassement de {fmt(Math.abs(ecart))}</> : `Reste : ${fmt(ecart)}`}
                      </span>
                      <span style={{color:c,fontWeight:500}}>{p}%</span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* ===== ÉPARGNE ===== */}
        {tab==="epargne"&&(
          <div>
            <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(160px,1fr))",gap:12,marginBottom:16}}>
              <KPI label="Épargne ce mois" value={fmt(epargneM)} icon="ti-coin" color={PALETTE.success}/>
              <KPI label="Taux d'épargne" value={`${tauxEp}%`} sub={tauxEp>=20?"Excellent !":tauxEp>=10?"Bien":"À améliorer"} icon="ti-percentage" color={tauxEp>=20?PALETTE.success:tauxEp>=10?PALETTE.warning:PALETTE.danger}/>
              <KPI label="Objectifs actifs" value={`${objectifs.length}`} icon="ti-target" color={PALETTE.purple}/>
              <KPI label="Atteints" value={`${objectifs.filter(o=>o.actuel>=o.cible).length}`} icon="ti-check" color={PALETTE.success}/>
            </div>

            {/* Objectifs */}
            <div style={{marginBottom:16}}>
              <div style={{fontWeight:500,fontSize:14,marginBottom:10}}>Mes objectifs financiers</div>
              <div style={{display:"grid",gap:10}}>
                {objectifs.map(obj=>{
                  const p=pct(obj.actuel,obj.cible);
                  const mois_rest=obj.actuel<obj.cible&&epargneM>0?Math.ceil((obj.cible-obj.actuel)/epargneM):null;
                  const atteint=obj.actuel>=obj.cible;
                  return(
                    <div key={obj.id} style={{background:PALETTE.card,border:`0.5px solid ${atteint?PALETTE.success:PALETTE.border}`,borderRadius:12,padding:"14px 16px"}}>
                      <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:8}}>
                        <div style={{fontWeight:500,display:"flex",alignItems:"center",gap:8}}>
                          {atteint&&<i className="ti ti-circle-check" style={{color:PALETTE.success,fontSize:16}} aria-hidden="true"/>}
                          {obj.nom}
                        </div>
                        <div style={{fontSize:12,color:atteint?PALETTE.success:PALETTE.muted}}>
                          {fmt(obj.actuel)} / {fmt(obj.cible)}
                        </div>
                      </div>
                      <Progress val={obj.actuel} max={obj.cible} color={obj.couleur}/>
                      <div style={{display:"flex",justifyContent:"space-between",marginTop:6,fontSize:12}}>
                        <span style={{color:obj.couleur,fontWeight:500}}>{p}% atteint</span>
                        {atteint?<span style={{color:PALETTE.success}}>✓ Objectif atteint !</span>:
                          mois_rest?<span style={{color:PALETTE.muted}}>~{mois_rest} mois restants</span>:
                          <span style={{color:PALETTE.muted}}>{fmt(obj.cible-obj.actuel)} restants</span>}
                      </div>
                      <input type="range" min={0} max={obj.cible} step={1000} value={obj.actuel}
                        onChange={e=>setObjectifs(p=>p.map(o=>o.id===obj.id?{...o,actuel:+e.target.value}:o))}
                        style={{width:"100%",marginTop:8}}/>
                      <div style={{fontSize:11,color:PALETTE.muted,textAlign:"center"}}>Glissez pour mettre à jour l'épargne</div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Ajout objectif */}
            <div style={{background:PALETTE.card,border:`0.5px solid ${PALETTE.border}`,borderRadius:12,padding:"14px 16px"}}>
              <div style={{fontWeight:500,fontSize:14,marginBottom:10,display:"flex",alignItems:"center",gap:8}}>
                <i className="ti ti-plus" style={{color:PALETTE.success,fontSize:16}} aria-hidden="true"/>
                Nouvel objectif
              </div>
              <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(140px,1fr))",gap:10}}>
                <div><label style={{fontSize:11,color:PALETTE.muted}}>Nom de l'objectif</label>
                  <input placeholder="Ex: Voiture" value={newObj.nom} onChange={e=>setNewObj(p=>({...p,nom:e.target.value}))} style={{width:"100%"}}/></div>
                <div><label style={{fontSize:11,color:PALETTE.muted}}>Montant cible (FCFA)</label>
                  <input type="number" placeholder="500000" value={newObj.cible} onChange={e=>setNewObj(p=>({...p,cible:e.target.value}))} style={{width:"100%"}}/></div>
                <div><label style={{fontSize:11,color:PALETTE.muted}}>Épargne actuelle (FCFA)</label>
                  <input type="number" placeholder="0" value={newObj.actuel} onChange={e=>setNewObj(p=>({...p,actuel:e.target.value}))} style={{width:"100%"}}/></div>
              </div>
              <button onClick={addObj} style={{marginTop:10,padding:"8px 20px",background:PALETTE.success,color:"#fff",border:"none",borderRadius:8,cursor:"pointer",fontSize:13,fontWeight:500}}>
                Ajouter l'objectif
              </button>
            </div>
          </div>
        )}

        {/* ===== ANALYSES ===== */}
        {tab==="analyses"&&(
          <div>
            {/* Top catégories */}
            <div style={{background:PALETTE.card,border:`0.5px solid ${PALETTE.border}`,borderRadius:12,padding:"16px",marginBottom:16}}>
              <div style={{fontWeight:500,fontSize:14,marginBottom:12}}>Top dépenses par catégorie</div>
              {Object.entries(depParCat).sort((a,b)=>b[1]-a[1]).map(([cat,dep],i)=>{
                const maxDep=Math.max(...Object.values(depParCat));
                const colors=[PALETTE.danger,PALETTE.warning,PALETTE.info,PALETTE.success,PALETTE.purple,"#1D9E75","#BA7517","#E24B4A"];
                return(
                  <div key={cat} style={{marginBottom:10}}>
                    <div style={{display:"flex",justifyContent:"space-between",marginBottom:4,fontSize:13}}>
                      <span style={{display:"flex",alignItems:"center",gap:6}}>
                        <span style={{width:8,height:8,borderRadius:"50%",background:colors[i%colors.length],display:"inline-block"}}/>
                        {cat}
                      </span>
                      <span style={{fontWeight:500}}>{fmt(dep)} <span style={{fontSize:11,color:PALETTE.muted}}>({pct(dep,totalDep)}%)</span></span>
                    </div>
                    <Progress val={dep} max={maxDep} color={colors[i%colors.length]}/>
                  </div>
                );
              })}
            </div>

            {/* Statistiques */}
            <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(160px,1fr))",gap:12,marginBottom:16}}>
              <KPI label="Dép. moyenne/jour" value={fmt(totalDep/30)} icon="ti-calendar" color={PALETTE.info}/>
              <KPI label="+ grande dépense" value={fmt(Math.max(...depenses.map(d=>d.montant)))} icon="ti-arrow-up" color={PALETTE.danger}/>
              <KPI label="Dép. essentielles" value={fmt(depenses.filter(d=>d.prio==="Essentiel").reduce((s,d)=>s+d.montant,0))} icon="ti-lock" color={PALETTE.warning}/>
              <KPI label="Dép. superflues" value={fmt(depenses.filter(d=>d.prio==="Superflu").reduce((s,d)=>s+d.montant,0))} icon="ti-sparkles" color={PALETTE.muted}/>
            </div>

            {/* Répartition mode paiement */}
            <div style={{background:PALETTE.card,border:`0.5px solid ${PALETTE.border}`,borderRadius:12,padding:"16px",marginBottom:16}}>
              <div style={{fontWeight:500,fontSize:14,marginBottom:12}}>Modes de paiement utilisés</div>
              {MODES.map(m=>{
                const total=depenses.filter(d=>d.mode===m).reduce((s,d)=>s+d.montant,0);
                if(!total)return null;
                return(
                  <div key={m} style={{display:"flex",justifyContent:"space-between",alignItems:"center",padding:"6px 0",borderBottom:`0.5px solid ${PALETTE.border}`,fontSize:13}}>
                    <span style={{color:PALETTE.muted}}>{m}</span>
                    <span style={{fontWeight:500}}>{fmt(total)} <span style={{color:PALETTE.muted,fontSize:11}}>({pct(total,totalDep)}%)</span></span>
                  </div>
                );
              })}
            </div>

            {/* Prévisions */}
            <div style={{background:PALETTE.card,border:`0.5px solid ${PALETTE.border}`,borderRadius:12,padding:"16px"}}>
              <div style={{fontWeight:500,fontSize:14,marginBottom:12,display:"flex",alignItems:"center",gap:8}}>
                <i className="ti ti-crystal-ball" style={{fontSize:16,color:PALETTE.purple}} aria-hidden="true"/>
                Prévisions & recommandations
              </div>
              {[
                {label:"Projection fin de mois",val:fmt(restant),color:restant>=0?PALETTE.success:PALETTE.danger,icon:"ti-trending-up"},
                {label:"Capacité d'épargne théorique",val:`${Math.max(0,pct(restant,totalRev))}% soit ${fmt(Math.max(0,restant))}`,color:PALETTE.info,icon:"ti-piggy-bank"},
                {label:"Recommandation épargne (20% règle)",val:fmt(totalRev*0.2),color:PALETTE.purple,icon:"ti-target"},
                {label:"Dépenses non essentielles",val:fmt(depenses.filter(d=>["Confort","Superflu"].includes(d.prio)).reduce((s,d)=>s+d.montant,0)),color:PALETTE.warning,icon:"ti-scissors"},
              ].map(r=>(
                <div key={r.label} style={{display:"flex",alignItems:"center",gap:12,padding:"8px 0",borderBottom:`0.5px solid ${PALETTE.border}`}}>
                  <i className={`ti ${r.icon}`} style={{fontSize:16,color:r.color}} aria-hidden="true"/>
                  <div style={{flex:1}}>
                    <div style={{fontSize:12,color:PALETTE.muted}}>{r.label}</div>
                    <div style={{fontWeight:500,fontSize:13,color:r.color}}>{r.val}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}