import React, { useMemo, useState } from "react";

export default function App() {
  const [active, setActive] = useState("Inicio");
  const [manualOpen, setManualOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [started, setStarted] = useState(false);
  const [assistantText, setAssistantText] = useState(
    "¡Hola! Bienvenido a SERPAT. Aquí encontrarás todo sobre nuestro Manual de Auditorías y Cuadro de Mando."
  );

  const menu = [
    { name: "Inicio", icon: "⌂" },
    { name: "Conoce el Manual", icon: "▤", expandable: true },
    { name: "Planificación", icon: "▦" },
    { name: "Ejecución", icon: "☑" },
    { name: "Hallazgos", icon: "⌕" },
    { name: "Seguimiento", icon: "↗" },
    { name: "Cuadro de Mando", icon: "▥" },
    { name: "Informes con IA", icon: "✧" },
    { name: "Mis Documentos", icon: "▰" },
    { name: "Configuración", icon: "⚙" },
  ];

  const manualTopics = [
    "Presentación", "Introducción", "Alcance", "Responsables",
    "Normatividad aplicable", "Términos y definiciones", "Flujograma",
    "Matriz detallada", "Principios de auditoría", "Tipos de auditoría",
    "Gestión del programa y ciclo PHVA", "Indicadores de gestión",
    "Hallazgos", "Conclusión"
  ];

  const allItems = [...menu.map(x => x.name), ...manualTopics];
  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return [];
    return allItems.filter(x => x.toLowerCase().includes(q)).slice(0, 8);
  }, [query]);

  function openSection(name) {
    setActive(name);
    setQuery("");
    const greetings = {
      "Inicio": "¡Hola! Bienvenido a SERPAT. Estoy aquí para acompañarte en el recorrido por nuestro Manual de Auditorías y Cuadro de Mando.",
      "Conoce el Manual": "¡Vamos a conocer nuestro manual! Aquí encontrarás su propósito, estructura, responsabilidades y los elementos que orientan las auditorías internas de SERPAT.",
      "Planificación": "En esta sección aprenderás a preparar una auditoría: definir objetivos, alcance, criterios, responsables, fechas y actividades.",
      "Ejecución": "Aquí podrás desarrollar la auditoría, aplicar listas de chequeo, recopilar evidencias y registrar los resultados.",
      "Hallazgos": "En esta sección podrás documentar fortalezas, oportunidades de mejora y hallazgos, sustentándolos con evidencias.",
      "Seguimiento": "Aquí podrás organizar las acciones de mejora, asignar responsables y revisar los avances y cierres.",
      "Cuadro de Mando": "Este espacio reúne los indicadores de gestión para observar el cumplimiento y apoyar la toma de decisiones.",
      "Informes con IA": "Aquí podrás preparar informes a partir de los datos que registres. Revisa siempre la información antes de aprobar o descargar.",
      "Mis Documentos": "Aquí podrás consultar los documentos y registros que guardes en la plataforma."
    };
    setAssistantText(greetings[name] || `¡Vamos a revisar ${name}! Selecciona el contenido que necesitas consultar.`);
    if (manualTopics.includes(name)) setActive(name);
  }

  const isTopic = manualTopics.includes(active);

  return (
    <div className="serpat-app">
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800;900&display=swap');
        *{box-sizing:border-box} body{margin:0;font-family:Inter,Arial,sans-serif;color:#123b68;background:#f7fbff}
        .serpat-app{min-height:100vh;background:linear-gradient(115deg,#fff 0%,#f7fbff 65%,#eaf7ff 100%);display:flex}
        .sidebar{width:275px;min-height:100vh;background:linear-gradient(180deg,#073b70,#082d58 72%,#064875);color:#fff;padding:20px 15px 18px;display:flex;flex-direction:column;box-shadow:8px 0 30px #073b7020;z-index:3}
        .brand{height:92px;background:#fff;border-radius:18px 18px 18px 4px;margin:-20px -15px 22px;padding:17px 20px;display:flex;align-items:center;justify-content:center}
        .brand img{max-width:220px;max-height:65px;object-fit:contain}
        .brand-fallback{display:none;font-weight:900;font-size:36px;letter-spacing:-2px;color:#0b477d}.brand-fallback small{display:block;font-size:9px;letter-spacing:1px;text-align:center;color:#54718e}
        .nav{display:flex;flex-direction:column;gap:9px}
        .nav button,.subnav button{border:1px solid #ffffff12;background:#ffffff0b;color:#fff;border-radius:28px;padding:12px 15px;display:flex;align-items:center;gap:13px;text-align:left;font-size:14px;font-weight:600;cursor:pointer;transition:.2s;width:100%}
        .nav button:hover,.nav button.selected{background:linear-gradient(90deg,#63c9f5,#8bdcff);color:#063b6c;box-shadow:0 5px 18px #49bdf866}
        .nav-icon{width:27px;text-align:center;font-size:22px;line-height:1}
        .chev{margin-left:auto}.subnav{margin:4px 0 4px 17px;padding-left:12px;border-left:2px solid #75d6ff;display:flex;flex-direction:column;gap:5px}
        .subnav button{font-size:12px;padding:8px 12px;background:#ffffff0a;border-radius:14px}
        .subnav button:hover{background:#ffffff24}
        .side-assistant{margin-top:auto;background:#ffffff12;border:1px solid #ffffff24;border-radius:20px;padding:10px;display:flex;align-items:center;gap:10px}
        .mini-avatar{width:54px;height:54px;border-radius:50%;background:#e9f7ff;overflow:hidden;display:grid;place-items:center;color:#0a548c;font-size:28px}
        .mini-avatar img{width:100%;height:100%;object-fit:cover}.online{display:inline-block;width:9px;height:9px;border-radius:50%;background:#52d58b;margin-right:6px}
        .side-assistant strong{font-size:12px}.side-assistant small{display:block;color:#cceaff;margin-top:3px;font-size:10px}
        .main{flex:1;min-width:0;padding:16px 34px 30px;position:relative;overflow:hidden}
        .topbar{height:54px;display:flex;align-items:center;gap:18px;position:relative;z-index:2}
        .search-wrap{height:48px;max-width:960px;flex:1;border:1px solid #c6d8ee;background:#fff;border-radius:30px;display:flex;align-items:center;padding:0 20px;box-shadow:0 3px 12px #1b57830b}
        .search-wrap span{font-size:23px;color:#0b4d86;margin-right:12px}.search-wrap input{border:0;outline:0;flex:1;font:italic 14px Inter;color:#16436c;background:transparent}
        .top-icons{display:flex;gap:18px;color:#124d80;font-size:24px}.search-results{position:absolute;top:54px;left:0;right:70px;background:#fff;border:1px solid #d7e6f5;border-radius:16px;box-shadow:0 12px 35px #0b477d20;padding:8px;z-index:10}
        .search-results button{display:block;width:100%;padding:11px 14px;border:0;background:#fff;text-align:left;color:#16436c;border-radius:10px;cursor:pointer}.search-results button:hover{background:#edf8ff}
        .hero{min-height:calc(100vh - 105px);display:grid;grid-template-columns:minmax(430px,1.1fr) minmax(330px,.9fr);align-items:center;gap:10px;max-width:1450px;margin:0 auto;position:relative}
        .hero-copy{padding:20px 0 55px 5%;position:relative;z-index:1}
        .logo-large{height:120px;display:flex;align-items:center;margin-bottom:14px}
        .logo-large img{max-width:490px;max-height:110px;object-fit:contain;object-position:left center}
        .logo-word{display:none;font-size:clamp(62px,7vw,104px);font-weight:900;letter-spacing:-7px;color:#0a477d;line-height:.95}
        .logo-word small{display:block;font-size:17px;letter-spacing:0;font-weight:600;color:#667f9c;margin:8px 0 0 7px}
        h1{font-size:clamp(42px,5vw,72px);line-height:1.04;letter-spacing:-2.5px;margin:12px 0 0;color:#073b70;font-weight:900}
        .ribbon{display:inline-block;background:linear-gradient(90deg,#54bff1,#0878c8);color:#fff;font-weight:900;font-size:clamp(19px,2.1vw,29px);letter-spacing:1px;border-radius:15px;padding:9px 24px;margin-top:10px;box-shadow:0 7px 18px #128bd533}
        .tagline{font-family:Georgia,serif;font-style:italic;font-size:clamp(19px,2.2vw,29px);color:#0c477b;margin:18px 0 30px}
        .cta{border:0;border-radius:50px;padding:17px 30px 17px 40px;background:linear-gradient(90deg,#0878ce,#00539b);color:#fff;font-weight:800;font-size:21px;box-shadow:0 8px 22px #0878ce55;cursor:pointer;display:inline-flex;align-items:center;gap:25px;transition:.2s}
        .cta:hover{transform:translateY(-3px);box-shadow:0 12px 26px #0878ce66}.cta span{background:#fff;color:#0872bd;border-radius:50%;width:38px;height:38px;display:grid;place-items:center;font-size:25px}
        .hero-art{height:min(690px,78vh);min-height:440px;position:relative;display:flex;align-items:center;justify-content:center}
        .hero-art:before{content:"";position:absolute;width:90%;height:78%;border-radius:50%;background:radial-gradient(ellipse,#dff4ff 0%,#eff9ff 48%,transparent 72%);filter:blur(8px)}
        .assistant-img{position:relative;z-index:1;max-width:100%;max-height:100%;object-fit:contain;filter:drop-shadow(0 18px 22px #174f7622)}
        .assistant-placeholder{position:relative;z-index:1;width:76%;height:85%;border-radius:48% 48% 24% 24%;background:linear-gradient(145deg,#f1faff,#ccecff);display:flex;align-items:center;justify-content:center;color:#0b5189;font-size:150px;border:1px solid #c4e7fb}
        .speech{position:absolute;z-index:2;top:7%;left:-7%;max-width:330px;background:#fff;border:2px solid #b7d7f7;border-radius:35px;padding:22px 25px;color:#123e70;font-size:18px;line-height:1.45;box-shadow:0 8px 22px #174e7a20}
        .speech:after{content:"";position:absolute;right:35px;bottom:-17px;width:28px;height:28px;background:#fff;border-right:2px solid #b7d7f7;border-bottom:2px solid #b7d7f7;transform:rotate(45deg)}
        .decor{position:absolute;right:1%;top:15%;display:flex;flex-direction:column;gap:15px;color:#1398d5;font-size:34px;z-index:1}
        .features{position:absolute;bottom:2%;left:50%;transform:translateX(-50%);display:flex;align-items:center;gap:0;background:#fff;border:1px solid #bdd8f2;border-radius:50px;padding:13px 20px;box-shadow:0 5px 20px #164b7410;white-space:nowrap}
        .feature{padding:0 22px;text-align:center;border-right:1px solid #1c6ca8;color:#0d4e84;font-size:13px;font-weight:700}.feature:last-child{border:0}.feature b{display:block;font-size:23px;margin-bottom:3px}
        .content-panel{max-width:1120px;margin:50px auto;background:#fff;border:1px solid #d8e8f5;border-radius:26px;padding:34px;box-shadow:0 15px 40px #174e7a0d;min-height:420px}
        .content-panel h2{font-size:32px;color:#073b70;margin:0 0 12px}.content-panel p{color:#45627e;line-height:1.7}
        .topic-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(190px,1fr));gap:14px;margin-top:24px}
        .topic-card{border:1px solid #d9eafa;border-radius:18px;background:linear-gradient(145deg,#fff,#f1f9ff);padding:18px;text-align:left;color:#164c7c;font-weight:700;cursor:pointer;min-height:105px;box-shadow:0 4px 14px #164b7408}
        .topic-card:hover{transform:translateY(-3px);border-color:#79c8f1}.topic-card span{display:block;font-size:28px;margin-bottom:12px}
        .back{border:0;background:#eaf6ff;color:#0c5a93;border-radius:20px;padding:10px 16px;font-weight:700;cursor:pointer;margin-bottom:18px}
        @media(max-width:1000px){.sidebar{width:230px}.main{padding:12px 20px}.hero{grid-template-columns:1fr 0.8fr}.hero-copy{padding-left:0}.speech{font-size:14px;max-width:250px}.features{gap:0}.feature{padding:0 12px}}
        @media(max-width:760px){.serpat-app{display:block}.sidebar{width:100%;min-height:auto;padding:12px}.brand{height:65px;margin:-12px -12px 12px;border-radius:0 0 16px 16px}.brand img{max-height:48px}.nav{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:7px}.nav button{font-size:12px;padding:10px}.subnav{grid-column:1/-1}.side-assistant{display:none}.main{padding:10px 15px}.topbar{height:50px}.hero{display:flex;flex-direction:column;min-height:auto;padding:15px 0 90px}.hero-copy{padding:20px 5px 0;width:100%}.logo-large{height:75px}.logo-large img{max-width:100%;max-height:72px}.logo-word{font-size:58px}h1{font-size:42px}.hero-art{height:430px;min-height:350px;width:100%}.assistant-placeholder{font-size:90px}.speech{top:0;left:0;max-width:230px;padding:14px;font-size:13px}.features{bottom:10px;width:100%;justify-content:center;padding:10px 2px}.feature{padding:0 8px;font-size:10px}.feature b{font-size:18px}.content-panel{margin:20px 0;padding:22px}.top-icons{font-size:20px}}
      `}</style>

      <aside className="sidebar">
        <div className="brand">
          <img src="/serpat-logo.png" alt="Logo SERPAT" onError={e => { e.currentTarget.style.display = "none"; }} />
          <div className="brand-fallback">SERPAT<small>SERVICIOS DE PATOLOGÍA</small></div>
        </div>
        <nav className="nav">
          {menu.map(item => (
            <React.Fragment key={item.name}>
              <button className={active === item.name ? "selected" : ""} onClick={() => {
                if (item.expandable) { setManualOpen(!manualOpen); openSection(item.name); }
                else openSection(item.name);
              }}>
                <span className="nav-icon">{item.icon}</span>{item.name}
                {item.expandable && <span className="chev">{manualOpen ? "⌃" : "⌄"}</span>}
              </button>
              {item.expandable && manualOpen && (
                <div className="subnav">
                  {manualTopics.map(topic => <button key={topic} onClick={() => openSection(topic)}>{topic}</button>)}
                </div>
              )}
            </React.Fragment>
          ))}
        </nav>
        <div className="side-assistant">
          <div className="mini-avatar"><img src="/asistente-serpat.png" alt="" onError={e => { e.currentTarget.style.display = "none"; }} />👨🏻‍🔬</div>
          <div><strong>Tu asistente virtual SERPAT</strong><small><i className="online"></i>Disponible para ayudarte</small></div>
        </div>
      </aside>

      <main className="main">
        <header className="topbar">
          <div className="search-wrap">
            <span>⌕</span>
            <input value={query} onChange={e => setQuery(e.target.value)} onKeyDown={e => {
              if (e.key === "Enter" && results[0]) openSection(results[0]);
            }} placeholder="Buscar en el sistema..." />
            {results.length > 0 && <div className="search-results">{results.map(r => <button key={r} onClick={() => openSection(r)}>{r}</button>)}</div>}
          </div>
          <div className="top-icons"><span>♧</span><span>◉</span></div>
        </header>

        {active === "Inicio" ? (
          <section className="hero">
            <div className="hero-copy">
              <div className="logo-large">
                <img src="/serpat-logo.png" alt="SERPAT Servicios de Patología" onError={e => { e.currentTarget.style.display = "none"; }} />
                <div className="logo-word">SERPAT<small>SERVICIOS DE PATOLOGÍA</small></div>
              </div>
              <h1>MANUAL DE<br/>AUDITORÍAS</h1>
              <div className="ribbon">Y CUADRO DE MANDO</div>
              <div className="tagline">Calidad, Control y Mejora Continua</div>
              <button className="cta" onClick={() => { setStarted(true); openSection("Conoce el Manual"); setManualOpen(true); }}>
                Comenzar recorrido <span>➜</span>
              </button>
            </div>
            <div className="hero-art">
              <div className="speech">{assistantText}</div>
              <div className="decor"><span>⬡</span><span>◎</span><span>✓</span></div>
              <img className="assistant-img" src="/asistente-serpat.png" alt="Asistente virtual 3D de SERPAT"
                onError={e => { e.currentTarget.style.display = "none"; }} />
              <div className="assistant-placeholder">👨🏻‍🔬</div>
            </div>
            <div className="features">
              <div className="feature"><b>✦</b>Calidad</div>
              <div className="feature"><b>▥</b>Control</div>
              <div className="feature"><b>⚙</b>Mejora Continua</div>
              <div className="feature"><b>♧</b>Trabajo en Equipo</div>
            </div>
          </section>
        ) : (
          <section className="content-panel">
            <button className="back" onClick={() => openSection("Inicio")}>← Volver al inicio</button>
            <h2>{active}</h2>
            <p>{assistantText}</p>
            {active === "Conoce el Manual" ? (
              <div className="topic-grid">
                {manualTopics.map((topic, i) => <button className="topic-card" key={topic} onClick={() => openSection(topic)}><span>{["📘","💡","🎯","👥","⚖️","📖","🔀","📋","⭐","🧭","🔄","📊","🔎","🏁"][i]}</span>{topic}</button>)}
              </div>
            ) : (
              <div className="topic-grid">
                <button className="topic-card" onClick={() => setAssistantText("Aquí podrás registrar y consultar la información correspondiente a esta etapa de auditoría.")}><span>🗂️</span>Registrar información</button>
                <button className="topic-card" onClick={() => setAssistantText("Esta herramienta estará lista para conectarse con los formatos y datos reales del manual de SERPAT.")}><span>📄</span>Consultar formato</button>
                <button className="topic-card" onClick={() => setAssistantText("Recuerda guardar los datos y verificar la información antes de generar un documento.")}><span>⬇️</span>Preparar descarga</button>
              </div>
            )}
          </section>
        )}
      </main>
    </div>
  );
}
