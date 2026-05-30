import React, { useState, useEffect, useCallback } from "react";

/* ─── FONTS & GLOBAL STYLES ─────────────────────────────────────── */
const INJECT_STYLES = `
@import url('https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:opsz,wght@12..96,400;12..96,600;12..96,800&family=Plus+Jakarta+Sans:ital,wght@0,300;0,400;0,500;0,600;1,400&display=swap');
*, *::before, *::after { box-sizing: border-box; }
::-webkit-scrollbar { width: 4px; }
::-webkit-scrollbar-track { background: transparent; }
::-webkit-scrollbar-thumb { background: rgba(255,255,255,0.08); border-radius: 4px; }
@keyframes fadeIn { from { opacity:0; transform:translateY(6px); } to { opacity:1; transform:translateY(0); } }
@keyframes toastIn { from { opacity:0; transform:translateY(16px); } to { opacity:1; transform:translateY(0); } }
@keyframes pulse { 0%,100% { opacity:1; } 50% { opacity:0.4; } }

/* ── layout: DESKTOP default (sidebar left) ── */
.fs-shell    { display: flex; flex-direction: row; }
.fs-sidebar  { display: flex; width: 240px; }
.fs-column   { flex: 1; }
.fs-header   { display: none; }
.fs-nav      { display: none; }
.fs-main     { padding: 32px 36px 40px; }
.fs-navlabel { display: inline; }
.fs-usercerts { display: flex; }
.fs-toast    { bottom: 24px; right: 24px; }

/* ── TABLET & PHONE (sidebar hidden, header + bottom nav shown) ── */
@media (max-width: 980px) {
  .fs-shell   { flex-direction: column; }
  .fs-sidebar { display: none; }
  .fs-header  { display: flex; padding: 14px 22px; }
  .fs-nav     { display: flex; padding: 8px 16px; gap: 6px; }
  .fs-main    { padding: 24px 22px 32px; }
  .fs-navitem { padding: 8px 16px !important; }
  .fs-usercerts { max-width: 180px !important; }
  .fs-toast   { bottom: 90px; right: 24px; }
}

/* ── PHONE ── */
@media (max-width: 620px) {
  .fs-header { flex-direction: column; align-items: flex-start !important; gap: 12px; }
  .fs-usercard { width: 100%; }
  .fs-main   { padding: 20px 16px 28px; }
  .fs-nav    { padding: 8px 8px; gap: 4px; }
  .fs-navitem { flex: 1; padding: 8px 4px !important; }
  .fs-navicon { font-size: 22px !important; }
  .fs-navlabel { font-size: 10px !important; }
  .fs-usercerts { display: none !important; }
}
`;

/* ─── APP CONFIG ─────────────────────────────────────────────────── */
const APPS = {
  learn: { label: "Aprender",   icon: "📚", accent: "#22d3ee", tag: "learn" },
  teach: { label: "Ensinar",    icon: "🎓", accent: "#a78bfa", tag: "teach" },
  hire:  { label: "Contratar",  icon: "💼", accent: "#fb923c", tag: "hire"  },
  work:  { label: "Trabalhar",  icon: "⚡", accent: "#4ade80", tag: "work"  },
};

/* ─── INITIAL DATABASE ──────────────────────────────────────────── */
const INITIAL_DB = () => ({
  user: { name: "Você", initials: "VC", certs: [], enrollments: [], orders: [], offeredServices: [] },
  courses: [
    { id:"webdev",    title:"Desenvolvimento Web Full Stack",  cat:"Tech",      hours:40, modules:12, price:297, rating:4.8, students:1243, cert:"Desenvolvedor Web",       instructor:"Carlos Mendes",  color:"#22d3ee" },
    { id:"design",    title:"UI/UX Design Profissional",       cat:"Design",    hours:30, modules:8,  price:247, rating:4.9, students: 876, cert:"Designer UI/UX",          instructor:"Ana Costa",      color:"#a78bfa" },
    { id:"marketing", title:"Marketing Digital Completo",      cat:"Marketing", hours:25, modules:10, price:197, rating:4.7, students:2103, cert:"Especialista em Marketing",instructor:"João Lima",      color:"#fb923c" },
    { id:"data",      title:"Análise de Dados com Python",     cat:"Tech",      hours:35, modules:15, price:347, rating:4.9, students: 654, cert:"Analista de Dados",       instructor:"Paula Ramos",    color:"#4ade80" },
    { id:"video",     title:"Produção de Vídeo Profissional",  cat:"Criativo",  hours:20, modules:6,  price:197, rating:4.6, students: 432, cert:"Produtor de Vídeo",       instructor:"Lucas Vieira",   color:"#f472b6" },
    { id:"copy",      title:"Copywriting Persuasivo",          cat:"Marketing", hours:15, modules:5,  price:147, rating:4.8, students:1876, cert:"Copywriter Certificado",  instructor:"Mariana Pires",  color:"#fbbf24" },
  ],
  services: [
    { id:"s1", certId:"webdev",    title:"Site Profissional em 7 Dias",       price:1500, rating:4.9, reviews:47, days:7  },
    { id:"s2", certId:"design",    title:"Identidade Visual Completa",         price: 800, rating:5.0, reviews:23, days:5  },
    { id:"s3", certId:"marketing", title:"Gestão de Redes Sociais (30 dias)", price: 900, rating:4.8, reviews:31, days:30 },
    { id:"s4", certId:"data",      title:"Dashboard Analítico Customizado",   price:2500, rating:4.9, reviews:18, days:14 },
    { id:"s5", certId:"video",     title:"Vídeo Institucional 2 minutos",     price:1200, rating:4.7, reviews:12, days:10 },
    { id:"s6", certId:"copy",      title:"Pack Textos de Vendas (5 páginas)", price: 600, rating:4.8, reviews:28, days:3  },
  ],
  teachCourses: [
    { id:"t1", title:"Excel para Negócios",      students:312, revenue:46188, status:"Ativo",    color:"#4ade80" },
    { id:"t2", title:"Edição de Fotos no Canva", students:189, revenue:18711, status:"Rascunho", color:"#a78bfa" },
  ],
});

/* ─── STYLE HELPERS ─────────────────────────────────────────────── */
const C = {
  bg:      "#0a0a18",
  surface: "#10102a",
  card:    "#141430",
  border:  "rgba(255,255,255,0.06)",
  text:    "#e8e8f4",
  muted:   "#6a6a90",
  font:    "'Plus Jakarta Sans', sans-serif",
  head:    "'Bricolage Grotesque', sans-serif",
};

const btn = (color, v = "solid") => ({
  padding:"9px 18px", borderRadius:10, cursor:"pointer",
  fontFamily:C.font, fontWeight:600, fontSize:13, border:"none",
  background: v==="solid" ? color : "transparent",
  color:       v==="solid" ? "#0a0a18" : color,
  border:      v==="outline" ? `1px solid ${color}50` : "none",
  transition:"all 0.15s",
  whiteSpace:"nowrap",
});

const card = (extra={}) => ({
  background:C.card, borderRadius:16,
  border:`1px solid ${C.border}`, padding:22,
  ...extra,
});

const badge = (color) => ({
  display:"inline-block", padding:"3px 10px",
  borderRadius:20, background:`${color}18`,
  color, fontSize:11, fontWeight:600,
});

const h1s = { fontFamily:C.head, fontSize:30, fontWeight:800, color:"#fff", marginBottom:6 };
const h2s = { fontFamily:C.head, fontSize:20, fontWeight:700, color:"#fff", marginBottom:14 };
const h3s = { fontFamily:C.head, fontSize:15, fontWeight:700, color:"#fff", marginBottom:6 };
const muted = { color:C.muted, fontSize:13 };
const input = {
  padding:"9px 14px", borderRadius:10, width:"100%",
  background:"#1a1a38", border:`1px solid ${C.border}`,
  color:C.text, fontFamily:C.font, fontSize:13, outline:"none",
};
const grid2 = { display:"grid", gridTemplateColumns:"repeat(auto-fill,minmax(265px,1fr))", gap:14 };

/* ─── MAIN COMPONENT ────────────────────────────────────────────── */
export default function FourSuite() {
  const [db,    setDB]    = useState(INITIAL_DB);
  const [app,   setApp]   = useState("learn");
  const [toast, setToast] = useState(null);
  const [aiMsg, setAiMsg] = useState("");
  const [aiRes, setAiRes] = useState("");
  const [aiOk,  setAiOk]  = useState(false);
  const [aiBusy,setAiBusy]= useState(false);
  const [newCourse,setNewCourse] = useState({ title:"", cat:"Tecnologia", price:"", hours:"" });

  /* font injection */
  useEffect(()=>{
    if (!document.getElementById("fs-styles")){
      const s=document.createElement("style"); s.id="fs-styles"; s.textContent=INJECT_STYLES;
      document.head.appendChild(s);
    }
  },[]);

  /* ── shared actions ── */
  const pop = useCallback((msg)=>{
    setToast(msg); setTimeout(()=>setToast(null),3200);
  },[]);

  const enroll = (courseId) => {
    if (db.user.enrollments.find(e=>e.id===courseId)) return pop("Você já está matriculado! 📚");
    setDB(d=>({...d, user:{...d.user, enrollments:[...d.user.enrollments,{id:courseId,progress:0}]}}));
    pop("Matrícula realizada com sucesso! 🎉");
  };

  const completeCourse = (courseId) => {
    const course = db.courses.find(c=>c.id===courseId);
    const alreadyCert = db.user.certs.find(c=>c.id===courseId);
    setDB(d=>({...d, user:{...d.user,
      enrollments: d.user.enrollments.map(e=>e.id===courseId?{...e,progress:100,done:true}:e),
      certs: alreadyCert ? d.user.certs : [...d.user.certs, {
        id:courseId, name:course.cert, courseTitle:course.title,
        date:new Date().toLocaleDateString("pt-BR"), color:course.color
      }]
    }}));
    pop(`🏆 Certificado "${course.cert}" conquistado! Agora você pode oferecer serviços.`);
  };

  const hireService = (serviceId) => {
    if (db.user.orders.find(o=>o.serviceId===serviceId)) return pop("Você já contratou este serviço!");
    setDB(d=>({...d, user:{...d.user,
      orders:[...d.user.orders,{serviceId, date:new Date().toLocaleDateString("pt-BR"), status:"Em andamento"}]
    }}));
    pop("Serviço contratado com sucesso! 🚀");
  };

  const offerService = (serviceId) => {
    if (db.user.offeredServices.includes(serviceId)) return pop("Serviço já publicado!");
    setDB(d=>({...d, user:{...d.user, offeredServices:[...d.user.offeredServices,serviceId]}}));
    pop("Serviço publicado no marketplace! 🌟");
  };

  const publishCourse = () => {
    if (!newCourse.title.trim()) return pop("Informe o título do curso!");
    const nc = {
      id:`tc${Date.now()}`, title:newCourse.title, cat:newCourse.cat,
      price:parseInt(newCourse.price)||199, hours:parseInt(newCourse.hours)||20,
      students:0, revenue:0, status:"Ativo", color:"#a78bfa"
    };
    setDB(d=>({...d, teachCourses:[...d.teachCourses,nc]}));
    setNewCourse({title:"",cat:"Tecnologia",price:"",hours:""});
    pop("Curso publicado! Em análise para certificação. 📝");
  };

  /* ── AI assistant ── */
  const askAI = async () => {
    if (!aiMsg.trim() || aiBusy) return;
    setAiBusy(true); setAiOk(false);
    const certs = db.user.certs.map(c=>c.name).join(", ") || "nenhum";
    const enrolled = db.user.enrollments.map(e=>{ const c=db.courses.find(x=>x.id===e.id); return c?.title; }).join(", ") || "nenhum";
    try {
      const res = await fetch("https://api.anthropic.com/v1/messages",{
        method:"POST", headers:{"Content-Type":"application/json"},
        body:JSON.stringify({
          model:"claude-sonnet-4-20250514", max_tokens:600,
          messages:[{role:"user", content:
            `Você é o assistente da Four Suite, plataforma de cursos e serviços freelance certificados.\n`+
            `Perfil do usuário — Certificados: ${certs}. Cursos em andamento: ${enrolled}.\n`+
            `Pergunta: ${aiMsg}\n`+
            `Responda em português, de forma útil, concisa e amigável. Use emojis com moderação.`
          }]
        })
      });
      const data = await res.json();
      setAiRes(data.content?.[0]?.text || "Sem resposta.");
      setAiOk(true);
    } catch {
      setAiRes("Não foi possível conectar ao assistente. Tente novamente.");
      setAiOk(false);
    }
    setAiBusy(false);
  };

  /* ── helpers ── */
  const hasCert    = id => db.user.certs.some(c=>c.id===id);
  const isEnrolled = id => db.user.enrollments.some(e=>e.id===id);
  const getProgress= id => db.user.enrollments.find(e=>e.id===id)?.progress || 0;
  const isDone     = id => db.user.enrollments.find(e=>e.id===id)?.done;
  const ac         = APPS[app].accent;

  /* ══════════════════════════════════════════════════════════════
     APP: APRENDER
  ══════════════════════════════════════════════════════════════ */
  const LearnApp = () => (
    <div style={{animation:"fadeIn 0.3s ease"}}>
      <div style={{marginBottom:28}}>
        <h1 style={h1s}>Aprender</h1>
        <p style={{...muted,fontSize:14}}>Cursos certificados que desbloqueiam oportunidades de trabalho freelance</p>
      </div>

      {/* stat strip */}
      <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(140px,1fr))",gap:10,marginBottom:28}}>
        {[
          {label:"Cursos",        val:db.courses.length,                  icon:"📚"},
          {label:"Matriculados",  val:db.user.enrollments.length,         icon:"✏️"},
          {label:"Certificados",  val:db.user.certs.length,               icon:"🏆"},
          {label:"Serviços livres",val:db.user.certs.length,              icon:"⚡"},
        ].map(s=>(
          <div key={s.label} style={{background:C.surface,borderRadius:12,padding:"14px 16px",border:`1px solid ${C.border}`}}>
            <div style={{fontSize:20,marginBottom:6}}>{s.icon}</div>
            <div style={{fontSize:22,fontWeight:700,color:ac,fontFamily:C.head}}>{s.val}</div>
            <div style={{...muted,fontSize:11,marginTop:2}}>{s.label}</div>
          </div>
        ))}
      </div>

      {/* my certs */}
      {db.user.certs.length>0 && (
        <div style={{...card({marginBottom:28,borderColor:`${ac}30`,background:`linear-gradient(135deg,${C.card},${ac}06)`})}}>
          <h2 style={{...h2s,marginBottom:14}}>Meus Certificados 🏆</h2>
          <div style={{display:"flex",gap:10,flexWrap:"wrap"}}>
            {db.user.certs.map(c=>(
              <div key={c.id} style={{background:`${c.color}12`,border:`1px solid ${c.color}30`,borderRadius:12,padding:"10px 14px",display:"flex",alignItems:"center",gap:10}}>
                <span style={{fontSize:22}}>🏆</span>
                <div>
                  <div style={{fontSize:13,fontWeight:600,color:c.color}}>{c.name}</div>
                  <div style={{...muted,fontSize:11}}>Emitido em {c.date}</div>
                </div>
                <button onClick={()=>{setApp("work");}} style={{...btn(c.color,"outline"),padding:"5px 12px",fontSize:11}}>Usar →</button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* course grid */}
      <h2 style={h2s}>Catálogo de Cursos</h2>
      <div style={grid2}>
        {db.courses.map(c=>{
          const enrolled=isEnrolled(c.id), progress=getProgress(c.id), certified=hasCert(c.id), done=isDone(c.id);
          return (
            <div key={c.id} style={{...card({margin:0,position:"relative",overflow:"hidden"})}}>
              <div style={{position:"absolute",top:0,left:0,right:0,height:3,background:c.color}}/>
              <div style={{paddingTop:8}}>
                <div style={{display:"flex",justifyContent:"space-between",alignItems:"flex-start",marginBottom:10}}>
                  <span style={badge(c.color)}>{c.cat}</span>
                  {certified && <span title="Certificado obtido" style={{fontSize:16}}>🏆</span>}
                </div>
                <h3 style={h3s}>{c.title}</h3>
                <p style={{...muted,fontSize:12,marginBottom:12}}>{c.instructor} · {c.hours}h · {c.modules} módulos</p>

                {enrolled && (
                  <div style={{marginBottom:12}}>
                    <div style={{height:4,background:"#1e1e40",borderRadius:4,overflow:"hidden",marginBottom:4}}>
                      <div style={{height:"100%",width:`${progress}%`,background:c.color,borderRadius:4,transition:"width 0.6s"}}/>
                    </div>
                    <span style={{...muted,fontSize:11}}>{progress}% concluído</span>
                  </div>
                )}

                <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:14}}>
                  <span style={{fontSize:19,fontWeight:700,color:"#fff"}}>R$ {c.price}</span>
                  <span style={{...muted,fontSize:12}}>⭐ {c.rating} · {c.students.toLocaleString()}</span>
                </div>

                <div style={{display:"flex",gap:8}}>
                  {!enrolled && !certified && (
                    <button onClick={()=>enroll(c.id)} style={{...btn(c.color),flex:1}}>Matricular-se</button>
                  )}
                  {enrolled && !done && !certified && (
                    <button onClick={()=>completeCourse(c.id)} style={{...btn(c.color),flex:1}}>Simular Conclusão ▶</button>
                  )}
                  {certified && (
                    <button onClick={()=>setApp("work")} style={{...btn(c.color,"outline"),flex:1}}>Oferecer Serviço →</button>
                  )}
                  {done && !certified && (
                    <span style={{...muted,fontSize:12,padding:"9px 0"}}>Processando certificado...</span>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );

  /* ══════════════════════════════════════════════════════════════
     APP: ENSINAR
  ══════════════════════════════════════════════════════════════ */
  const TeachApp = () => (
    <div style={{animation:"fadeIn 0.3s ease"}}>
      <div style={{marginBottom:28}}>
        <h1 style={h1s}>Ensinar</h1>
        <p style={{...muted,fontSize:14}}>Compartilhe conhecimento, construa audiência e gere renda recorrente</p>
      </div>

      <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(190px,1fr))",gap:12,marginBottom:28}}>
        {[
          {label:"Cursos ativos",   val:db.teachCourses.filter(c=>c.status==="Ativo").length, icon:"📚"},
          {label:"Total de alunos", val:db.teachCourses.reduce((a,c)=>a+c.students,0).toLocaleString(), icon:"👥"},
          {label:"Receita acumulada",val:`R$ ${db.teachCourses.reduce((a,c)=>a+c.revenue,0).toLocaleString()}`, icon:"💰"},
        ].map(s=>(
          <div key={s.label} style={{background:C.surface,borderRadius:14,padding:"18px 20px",border:`1px solid ${C.border}`,display:"flex",gap:14,alignItems:"center"}}>
            <span style={{fontSize:28}}>{s.icon}</span>
            <div>
              <div style={{fontSize:22,fontWeight:700,color:ac,fontFamily:C.head}}>{s.val}</div>
              <div style={{...muted,fontSize:12}}>{s.label}</div>
            </div>
          </div>
        ))}
      </div>

      {/* create course */}
      <div style={{...card({marginBottom:28,borderColor:`${ac}30`,background:`linear-gradient(135deg,${C.card},${ac}06)`})}}>
        <h2 style={h2s}>Criar Novo Curso</h2>
        <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(200px,1fr))",gap:14,marginBottom:14}}>
          <div>
            <label style={{...muted,display:"block",marginBottom:6,fontSize:12}}>Título do Curso *</label>
            <input style={input} placeholder="Ex: Python para Iniciantes"
              value={newCourse.title} onChange={e=>setNewCourse(d=>({...d,title:e.target.value}))}/>
          </div>
          <div>
            <label style={{...muted,display:"block",marginBottom:6,fontSize:12}}>Categoria</label>
            <select style={{...input,cursor:"pointer"}}
              value={newCourse.cat} onChange={e=>setNewCourse(d=>({...d,cat:e.target.value}))}>
              {["Tecnologia","Design","Marketing","Criativo","Negócios","Saúde"].map(o=><option key={o}>{o}</option>)}
            </select>
          </div>
          <div>
            <label style={{...muted,display:"block",marginBottom:6,fontSize:12}}>Preço (R$)</label>
            <input style={input} type="number" placeholder="197"
              value={newCourse.price} onChange={e=>setNewCourse(d=>({...d,price:e.target.value}))}/>
          </div>
          <div>
            <label style={{...muted,display:"block",marginBottom:6,fontSize:12}}>Carga Horária</label>
            <input style={input} type="number" placeholder="20"
              value={newCourse.hours} onChange={e=>setNewCourse(d=>({...d,hours:e.target.value}))}/>
          </div>
        </div>
        <button onClick={publishCourse} style={btn(ac)}>Publicar Curso ↗</button>
      </div>

      {/* my courses */}
      <h2 style={h2s}>Meus Cursos</h2>
      <div style={{display:"flex",flexDirection:"column",gap:12}}>
        {db.teachCourses.map(c=>(
          <div key={c.id} style={{...card({margin:0,display:"flex",alignItems:"center",gap:18})}}>
            <div style={{width:6,height:56,borderRadius:4,background:c.color,flexShrink:0}}/>
            <div style={{flex:1}}>
              <h3 style={{...h3s,marginBottom:4}}>{c.title}</h3>
              <p style={{...muted,fontSize:12}}>{c.students.toLocaleString()} alunos</p>
            </div>
            <div style={{textAlign:"right",marginRight:12}}>
              <div style={{fontSize:17,fontWeight:700,color:ac}}>R$ {c.revenue.toLocaleString()}</div>
              <div style={{...muted,fontSize:11}}>receita total</div>
            </div>
            <span style={badge(c.status==="Ativo"?"#4ade80":"#fbbf24")}>{c.status}</span>
            <button style={btn(c.color,"outline")}>Gerenciar</button>
          </div>
        ))}
      </div>
    </div>
  );

  /* ══════════════════════════════════════════════════════════════
     APP: CONTRATAR
  ══════════════════════════════════════════════════════════════ */
  const HireApp = () => (
    <div style={{animation:"fadeIn 0.3s ease"}}>
      <div style={{marginBottom:28}}>
        <h1 style={h1s}>Contratar</h1>
        <p style={{...muted,fontSize:14}}>Profissionais certificados e verificados prontos para seu projeto</p>
      </div>

      <div style={{display:"flex",gap:10,marginBottom:24}}>
        <input style={{...input,maxWidth:380}} placeholder="Buscar serviços, habilidades..."/>
        <select style={{...input,width:180,cursor:"pointer"}}>
          {["Todos","Tech","Design","Marketing","Criativo"].map(o=><option key={o}>{o}</option>)}
        </select>
      </div>

      {db.user.orders.length>0 && (
        <div style={{...card({marginBottom:28,borderColor:`${ac}30`})}}>
          <h2 style={{...h2s,marginBottom:12}}>Meus Pedidos</h2>
          {db.user.orders.map((o,i)=>{
            const svc=db.services.find(s=>s.id===o.serviceId);
            const course=db.courses.find(c=>c.id===svc?.certId);
            return (
              <div key={i} style={{display:"flex",alignItems:"center",gap:14,padding:"11px 0",borderBottom:i<db.user.orders.length-1?`1px solid ${C.border}`:"none"}}>
                <div style={{width:38,height:38,borderRadius:10,background:`${course?.color||ac}20`,display:"flex",alignItems:"center",justifyContent:"center",fontSize:16}}>🚀</div>
                <div style={{flex:1}}>
                  <div style={{fontWeight:600,fontSize:13}}>{svc?.title}</div>
                  <div style={{...muted,fontSize:11}}>{o.date}</div>
                </div>
                <span style={badge(ac)}>{o.status}</span>
              </div>
            );
          })}
        </div>
      )}

      <h2 style={h2s}>Serviços Disponíveis</h2>
      <div style={grid2}>
        {db.services.map(s=>{
          const course=db.courses.find(c=>c.id===s.certId);
          const hired=db.user.orders.find(o=>o.serviceId===s.id);
          return (
            <div key={s.id} style={{...card({margin:0,position:"relative",overflow:"hidden"})}}>
              <div style={{position:"absolute",top:0,left:0,right:0,height:3,background:course?.color||ac}}/>
              <div style={{paddingTop:8}}>
                <div style={{display:"flex",alignItems:"center",gap:6,marginBottom:10}}>
                  <span style={{fontSize:14}}>🏆</span>
                  <span style={{...muted,fontSize:11}}>Certificado: {course?.cert}</span>
                </div>
                <h3 style={h3s}>{s.title}</h3>
                <p style={{...muted,fontSize:12,marginBottom:12}}>Entrega em {s.days} dias</p>
                <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:14}}>
                  <span style={{fontSize:19,fontWeight:700,color:"#fff"}}>R$ {s.price.toLocaleString()}</span>
                  <span style={{...muted,fontSize:12}}>⭐ {s.rating} ({s.reviews})</span>
                </div>
                {hired
                  ? <div style={{...badge("#4ade80"),display:"block",textAlign:"center",padding:"9px"}}>✓ Contratado</div>
                  : <button onClick={()=>hireService(s.id)} style={{...btn(course?.color||ac),width:"100%"}}>Contratar</button>
                }
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );

  /* ══════════════════════════════════════════════════════════════
     APP: TRABALHAR
  ══════════════════════════════════════════════════════════════ */
  const WorkApp = () => {
    const unlocked = db.services.filter(s=>hasCert(s.certId));
    const locked   = db.services.filter(s=>!hasCert(s.certId));
    return (
      <div style={{animation:"fadeIn 0.3s ease"}}>
        <div style={{marginBottom:28}}>
          <h1 style={h1s}>Trabalhar</h1>
          <p style={{...muted,fontSize:14}}>
            {db.user.certs.length===0
              ? "Obtenha certificados na aba Aprender para desbloquear serviços"
              : `${unlocked.length} serviço${unlocked.length!==1?"s":""} desbloqueado${unlocked.length!==1?"s":""}  —  ${db.user.offeredServices.length} publicado${db.user.offeredServices.length!==1?"s":""}`
            }
          </p>
        </div>

        {db.user.certs.length===0 ? (
          <div style={{...card({textAlign:"center",padding:52,borderColor:`${ac}30`})}}>
            <div style={{fontSize:52,marginBottom:16}}>🔒</div>
            <h2 style={h2s}>Comece Aprendendo</h2>
            <p style={{...muted,fontSize:14,marginBottom:22,maxWidth:360,margin:"0 auto 22px"}}>
              Complete qualquer curso para obter seu certificado e desbloquear a oferta de serviços no marketplace.
            </p>
            <button onClick={()=>setApp("learn")} style={btn(ac)}>Ver Cursos disponíveis →</button>
          </div>
        ) : (
          <>
            {/* earnings strip */}
            <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(180px,1fr))",gap:10,marginBottom:28}}>
              {[
                {label:"Serviços publicados", val:db.user.offeredServices.length, icon:"🚀"},
                {label:"Certificados",        val:db.user.certs.length,          icon:"🏆"},
                {label:"Potencial mensal",    val:`R$ ${(unlocked.reduce((a,s)=>a+s.price,0)/2).toLocaleString()}`, icon:"💰"},
              ].map(s=>(
                <div key={s.label} style={{background:C.surface,borderRadius:14,padding:"16px 18px",border:`1px solid ${C.border}`,display:"flex",gap:12,alignItems:"center"}}>
                  <span style={{fontSize:24}}>{s.icon}</span>
                  <div>
                    <div style={{fontSize:20,fontWeight:700,color:ac,fontFamily:C.head}}>{s.val}</div>
                    <div style={{...muted,fontSize:11}}>{s.label}</div>
                  </div>
                </div>
              ))}
            </div>

            <h2 style={h2s}>Serviços Desbloqueados</h2>
            <div style={{...grid2,marginBottom:28}}>
              {unlocked.map(s=>{
                const course=db.courses.find(c=>c.id===s.certId);
                const cert=db.user.certs.find(c=>c.id===s.certId);
                const published=db.user.offeredServices.includes(s.id);
                return (
                  <div key={s.id} style={{...card({margin:0,borderColor:`${course?.color||ac}30`,background:`linear-gradient(135deg,${C.card},${course?.color||ac}06)`})}}>
                    <div style={{display:"flex",justifyContent:"space-between",marginBottom:10}}>
                      <span style={badge(course?.color||ac)}>✓ Desbloqueado</span>
                      {published && <span style={{fontSize:12,color:"#4ade80"}}>● Publicado</span>}
                    </div>
                    <h3 style={h3s}>{s.title}</h3>
                    <p style={{...muted,fontSize:12,marginBottom:4}}>Certificado: {cert?.name}</p>
                    <p style={{...muted,fontSize:11,marginBottom:12}}>Emitido em {cert?.date}</p>
                    <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:14}}>
                      <span style={{fontWeight:700,color:"#fff",fontSize:18}}>R$ {s.price.toLocaleString()}</span>
                      <span style={{...muted,fontSize:12}}>⭐ {s.rating} típico</span>
                    </div>
                    {published
                      ? <div style={{...badge("#4ade80"),display:"block",textAlign:"center",padding:"9px",borderRadius:10}}>✓ Publicado no marketplace</div>
                      : <button onClick={()=>offerService(s.id)} style={{...btn(course?.color||ac),width:"100%"}}>Publicar Serviço 🚀</button>
                    }
                  </div>
                );
              })}
            </div>
          </>
        )}

        {locked.length>0 && (
          <>
            <h2 style={{...h2s,color:C.muted}}>Mais Serviços para Desbloquear</h2>
            <div style={grid2}>
              {locked.map(s=>{
                const course=db.courses.find(c=>c.id===s.certId);
                return (
                  <div key={s.id} style={{...card({margin:0,opacity:0.45})}}>
                    <span style={{...badge(C.muted),marginBottom:10,display:"block"}}>🔒 Requer: {course?.cert}</span>
                    <h3 style={h3s}>{s.title}</h3>
                    <p style={{...muted,fontSize:12,marginBottom:12}}>Faça: "{course?.title}"</p>
                    <button onClick={()=>setApp("learn")} style={{...btn(course?.color||ac,"outline"),width:"100%",opacity:1}}>
                      Fazer Curso →
                    </button>
                  </div>
                );
              })}
            </div>
          </>
        )}
      </div>
    );
  };

  /* ══════════════════════════════════════════════════════════════
     AI PANEL
  ══════════════════════════════════════════════════════════════ */
  const AIPanel = () => (
    <div style={{...card({marginTop:32,borderColor:"#6366f130",background:`linear-gradient(135deg,${C.card},#6366f108)`})}}>
      <div style={{display:"flex",alignItems:"center",gap:10,marginBottom:14}}>
        <div style={{width:30,height:30,borderRadius:8,background:"#6366f120",display:"flex",alignItems:"center",justifyContent:"center",fontSize:14}}>✦</div>
        <div>
          <h3 style={{...h3s,margin:0}}>Assistente ✦Four</h3>
          <p style={{...muted,fontSize:11,marginTop:1}}>Pergunte sobre cursos, certificados, oportunidades</p>
        </div>
      </div>

      {aiRes && (
        <div style={{background:C.surface,borderRadius:10,padding:14,marginBottom:12,fontSize:13,lineHeight:1.65,color:"#c0c0dc",border:`1px solid ${C.border}`}}>
          {aiRes}
        </div>
      )}

      <div style={{display:"flex",gap:8}}>
        <input style={{...input,flex:1}} placeholder="Ex: Quais cursos devo fazer para trabalhar como dev?" value={aiMsg}
          onChange={e=>setAiMsg(e.target.value)} onKeyDown={e=>e.key==="Enter"&&askAI()}/>
        <button onClick={askAI} disabled={aiBusy} style={{...btn("#6366f1"),opacity:aiBusy?0.6:1,minWidth:80}}>
          {aiBusy ? <span style={{animation:"pulse 1s infinite",display:"inline-block"}}>...</span> : "Enviar ↗"}
        </button>
      </div>

      {!aiOk && !aiBusy && !aiRes && (
        <div style={{display:"flex",gap:8,marginTop:10,flexWrap:"wrap"}}>
          {["Quais cursos para iniciantes?","Como ganhar meu primeiro certificado?","Que serviços posso oferecer?"].map(q=>(
            <button key={q} onClick={()=>{setAiMsg(q);}} style={{...btn("#6366f1","outline"),fontSize:11,padding:"5px 12px"}}>{q}</button>
          ))}
        </div>
      )}
    </div>
  );

  /* ══════════════════════════════════════════════════════════════
     LAYOUT
  ══════════════════════════════════════════════════════════════ */
  const renderApp = { learn:<LearnApp/>, teach:<TeachApp/>, hire:<HireApp/>, work:<WorkApp/> }[app];

  return (
    <div className="fs-shell" style={{height:"100vh",background:C.bg,color:C.text,fontFamily:C.font,overflow:"hidden"}}>

      {/* ───── DESKTOP SIDEBAR (left) ───── */}
      <aside className="fs-sidebar" style={{
        background:C.surface,borderRight:`1px solid ${C.border}`,
        flexShrink:0,flexDirection:"column",padding:"22px 16px",gap:18,overflowY:"auto",
      }}>
        {/* logo */}
        <div style={{padding:"0 6px"}}>
          <div style={{fontFamily:C.head,fontSize:24,fontWeight:800,color:"#fff",letterSpacing:"-0.5px"}}>
            <span style={{color:"#6366f1"}}>✦</span>Four
          </div>
          <div style={{...muted,fontSize:10,marginTop:1,letterSpacing:2,textTransform:"uppercase"}}>Suite Platform</div>
        </div>

        {/* profile card */}
        <div style={{...card({padding:14,background:"#0a0a18"})}}>
          <div style={{display:"flex",alignItems:"center",gap:10,marginBottom:db.user.certs.length>0?10:0}}>
            <div style={{width:36,height:36,borderRadius:10,background:"#6366f120",display:"flex",alignItems:"center",justifyContent:"center",fontSize:12,fontWeight:700,color:"#6366f1"}}>
              {db.user.initials}
            </div>
            <div>
              <div style={{fontSize:13,fontWeight:600,color:"#fff"}}>{db.user.name}</div>
              <div style={{...muted,fontSize:11}}>{db.user.certs.length} certificado{db.user.certs.length!==1?"s":""}</div>
            </div>
          </div>
          {db.user.certs.length>0 && (
            <div style={{display:"flex",gap:5,flexWrap:"wrap"}}>
              {db.user.certs.map(c=>(
                <span key={c.id} style={{...badge(c.color),fontSize:10,padding:"2px 7px"}}>🏆 {c.name.split(" ")[0]}</span>
              ))}
            </div>
          )}
        </div>

        {/* vertical nav */}
        <nav style={{display:"flex",flexDirection:"column",gap:6}}>
          {Object.entries(APPS).map(([key,cfg])=>{
            const active=app===key;
            return (
              <div key={key} onClick={()=>setApp(key)} style={{
                display:"flex",alignItems:"center",gap:12,
                padding:"11px 14px",cursor:"pointer",borderRadius:12,
                background:active?`${cfg.accent}15`:"transparent",
                border:active?`1px solid ${cfg.accent}40`:"1px solid transparent",
                color:active?cfg.accent:C.muted,
                fontSize:14,fontWeight:active?600:400,
                transition:"all 0.15s",
              }}>
                <span style={{fontSize:20}}>{cfg.icon}</span>
                {cfg.label}
              </div>
            );
          })}
        </nav>
      </aside>

      {/* ───── RIGHT COLUMN (content + mobile chrome) ───── */}
      <div className="fs-column" style={{display:"flex",flexDirection:"column",minWidth:0,minHeight:0}}>

        {/* TOP HEADER (tablet/phone only) */}
        <header className="fs-header" style={{
          alignItems:"center",justifyContent:"space-between",
          borderBottom:`1px solid ${C.border}`,
          background:C.surface,flexShrink:0,
        }}>
          {/* logo */}
          <div>
            <div style={{fontFamily:C.head,fontSize:24,fontWeight:800,color:"#fff",letterSpacing:"-0.5px"}}>
              <span style={{color:"#6366f1"}}>✦</span>Four
            </div>
            <div style={{...muted,fontSize:10,marginTop:1,letterSpacing:2,textTransform:"uppercase"}}>Suite Platform</div>
          </div>

          {/* user card — top right */}
          <div className="fs-usercard" style={{...card({padding:"10px 14px",background:"#0a0a18"}),display:"flex",alignItems:"center",gap:14,minWidth:0}}>
            <div style={{display:"flex",alignItems:"center",gap:10,flexShrink:0}}>
              <div style={{width:36,height:36,borderRadius:10,background:"#6366f120",display:"flex",alignItems:"center",justifyContent:"center",fontSize:12,fontWeight:700,color:"#6366f1"}}>
                {db.user.initials}
              </div>
              <div>
                <div style={{fontSize:13,fontWeight:600,color:"#fff"}}>{db.user.name}</div>
                <div style={{...muted,fontSize:11}}>{db.user.certs.length} certificado{db.user.certs.length!==1?"s":""}</div>
              </div>
            </div>
            {db.user.certs.length>0 && (
              <div className="fs-usercerts" style={{gap:5,flexWrap:"wrap",borderLeft:`1px solid ${C.border}`,paddingLeft:14,maxWidth:260}}>
                {db.user.certs.map(c=>(
                  <span key={c.id} style={{...badge(c.color),fontSize:10,padding:"2px 7px"}}>🏆 {c.name.split(" ")[0]}</span>
                ))}
              </div>
            )}
          </div>
        </header>

        {/* MAIN */}
        <main className="fs-main" style={{flex:1,overflowY:"auto",minHeight:0}}>
          {renderApp}
          <AIPanel/>
        </main>

        {/* BOTTOM HORIZONTAL NAV (tablet/phone only) */}
        <nav className="fs-nav" style={{
          alignItems:"stretch",justifyContent:"center",
          borderTop:`1px solid ${C.border}`,
          background:C.surface,flexShrink:0,
        }}>
          {Object.entries(APPS).map(([key,cfg])=>{
            const active=app===key;
            return (
              <div key={key} className="fs-navitem" onClick={()=>setApp(key)} style={{
                display:"flex",flexDirection:"column",alignItems:"center",justifyContent:"center",gap:4,
                padding:"8px 24px",cursor:"pointer",borderRadius:12,
                background:active?`${cfg.accent}15`:"transparent",
                border:active?`1px solid ${cfg.accent}40`:"1px solid transparent",
                color:active?cfg.accent:C.muted,
                fontWeight:active?600:400,
                transition:"all 0.15s",
              }}>
                <span className="fs-navicon" style={{fontSize:20}}>{cfg.icon}</span>
                <span className="fs-navlabel" style={{fontSize:11}}>{cfg.label}</span>
              </div>
            );
          })}
        </nav>
      </div>

      {/* TOAST */}
      {toast && (
        <div className="fs-toast" style={{
          position:"fixed",zIndex:9999,
          background:"#1a1a38",border:`1px solid ${C.border}`,
          borderRadius:12,padding:"12px 20px",
          color:C.text,fontSize:13,fontWeight:500,
          boxShadow:"0 8px 32px rgba(0,0,0,0.5)",
          animation:"toastIn 0.3s ease",
          maxWidth:380,
        }}>
          {toast}
        </div>
      )}
    </div>
  );
}