import { useState, useEffect } from "react";
import { signInWithGoogle, logout } from "./Auth";
import { auth } from "./firebase";
import { onAuthStateChanged } from "firebase/auth";
import { db } from "./firebase";
import { collection, addDoc, getDocs, query, where } from "firebase/firestore";

// ============ DATA ============
const TECH_EVENTS = [
  { id: 1, title: "HackFest 2025", college: "JNTU Hyderabad", date: "Mar 15", prize: "₹50,000", type: "Hackathon", tag: "🔥 Hot", color: "#00f5a0", registered: false },
  { id: 2, title: "Code Warriors", college: "CBIT Hyderabad", date: "Mar 22", prize: "₹30,000", type: "Coding", tag: "⚡ New", color: "#00d9f5", registered: false },
  { id: 3, title: "AI Summit", college: "MREC Hyderabad", date: "Apr 1", prize: "₹1,00,000", type: "Hackathon", tag: "🏆 Big", color: "#a78bfa", registered: false },
  { id: 4, title: "Web Dev Challenge", college: "Osmania University", date: "Apr 5", prize: "₹20,000", type: "Coding", tag: "💻 Tech", color: "#f472b6", registered: false },
  { id: 5, title: "DataThon", college: "IIIT Hyderabad", date: "Apr 12", prize: "₹75,000", type: "Hackathon", tag: "📊 Data", color: "#fb923c", registered: false },
  { id: 6, title: "Cloud Hackathon", college: "VNR VJIET", date: "Apr 20", prize: "₹40,000", type: "Hackathon", tag: "☁️ Cloud", color: "#facc15", registered: false },
];

const NONTEC_EVENTS = [
  { id: 1, title: "Natya Utsav", college: "JNTU Hyderabad", date: "Mar 18", type: "Dance", tag: "💃 Dance", color: "#f9a8d4", registered: false },
  { id: 2, title: "Sur Sangam", college: "Osmania University", date: "Mar 25", type: "Singing", tag: "🎤 Singing", color: "#c4b5fd", registered: false },
  { id: 3, title: "Lens & Life", college: "MREC Hyderabad", date: "Apr 3", type: "Photography", tag: "📷 Photo", color: "#6ee7b7", registered: false },
  { id: 4, title: "Rang De", college: "CBIT Hyderabad", date: "Apr 8", type: "Art", tag: "🎨 Art", color: "#fde68a", registered: false },
  { id: 5, title: "Vaad Vivaad", college: "IIIT Hyderabad", date: "Apr 15", type: "Debate", tag: "🎭 Debate", color: "#7dd3fc", registered: false },
  { id: 6, title: "Tarang Fest", college: "VNR VJIET", date: "Apr 22", type: "Cultural", tag: "🎪 Cultural", color: "#fca5a5", registered: false },
];

const SKILLS = [
  { icon: "⚛️", title: "React JS", level: "Beginner → Pro", color: "#00d9f5" },
  { icon: "🐍", title: "Python", level: "Data Science path", color: "#facc15" },
  { icon: "🧠", title: "DSA", level: "Arrays → Graphs", color: "#a78bfa" },
  { icon: "☁️", title: "AWS Cloud", level: "Certification path", color: "#fb923c" },
  { icon: "🤖", title: "AI/ML", level: "Beginner friendly", color: "#00f5a0" },
  { icon: "🗄️", title: "SQL & MongoDB", level: "Database basics", color: "#f472b6" },
];

const TEAM_POSTS = [
  { id: 1, name: "Kiran Teja", college: "JNTU", skills: ["React", "Node.js"], looking: "Hackathon partner", avatar: "🧑‍💻", connected: false },
  { id: 2, name: "Divya Lakshmi", college: "CBIT", skills: ["Python", "ML"], looking: "AI project teammate", avatar: "👩‍💻", connected: false },
  { id: 3, name: "Arjun Reddy", college: "CBIT", skills: ["Java", "DSA"], looking: "Coding contest team", avatar: "🧑‍🎓", connected: false },
  { id: 4, name: "Ananya Reddy", college: "IIIT", skills: ["UI/UX", "Figma"], looking: "Frontend developer", avatar: "👩‍🎨", connected: false },
];

const LEADERBOARD = [
  { rank: 1, name: "Sai Charan", college: "VNR", points: 2840, badge: "🥇" },
  { rank: 2, name: "Divya Lakshmi", college: "CBIT", points: 2650, badge: "🥈" },
  { rank: 3, name: "Arjun Reddy", college: "CBIT", points: 2410, badge: "🥉" },
  { rank: 4, name: "Kiran Teja", college: "JNTU", points: 2200, badge: "⭐" },
  { rank: 5, name: "Jagruthi", college: "MREC", points: 1980, badge: "🔥" },
];

// ============ COMPONENTS ============

function Navbar({ activePage, setActivePage }) {
  const links = ["Home", "Tech", "Non-Tech", "Skills", "Teams", "Leaderboard", "Profile"];
  return (
    <nav style={{
      position: "sticky", top: 0, zIndex: 100,
      background: "rgba(6,6,18,0.9)", backdropFilter: "blur(20px)",
      borderBottom: "1px solid rgba(255,255,255,0.06)",
      padding: "0 4%",
    }}>
      <div style={{ maxWidth: 1300, margin: "0 auto", display: "flex", alignItems: "center", justifyContent: "space-between", height: 64 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 10, cursor: "pointer" }} onClick={() => setActivePage("Home")}>
          <div style={{
            width: 34, height: 34, borderRadius: 10,
            background: "linear-gradient(135deg, #7c3aed, #06b6d4)",
            display: "flex", alignItems: "center", justifyContent: "center", fontSize: 16
          }}>🎓</div>
          <span style={{ fontWeight: 800, fontSize: 18, letterSpacing: -0.5, fontFamily: "'Syne', sans-serif" }}>
            Campus<span style={{
              background: "linear-gradient(90deg, #7c3aed, #06b6d4)",
              WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent"
            }}>Connect</span>
          </span>
        </div>
        <div style={{ display: "flex", gap: 24, alignItems: "center", flexWrap: "wrap" }}>
          {links.map(l => (
            <span key={l} onClick={() => setActivePage(l)} style={{
              color: activePage === l ? "#fff" : "#64748b",
              fontSize: 13, fontWeight: activePage === l ? 700 : 500,
              cursor: "pointer", transition: "color 0.2s",
              fontFamily: "'DM Sans', sans-serif",
              borderBottom: activePage === l ? "2px solid #7c3aed" : "2px solid transparent",
              paddingBottom: 2,
            }}>{l}</span>
          ))}
        </div>
      </div>
    </nav>
  );
}

function EventCard({ event, isNonTech, user }) {
  const [registered, setRegistered] = useState(false);

useEffect(() => {
  const checkRegistered = async () => {
    if (!user) return;
    const q = query(
      collection(db, "registrations"),
      where("eventTitle", "==", event.title),
      where("userId", "==", user.uid)
    );
    const snapshot = await getDocs(q);
    if (!snapshot.empty) setRegistered(true);
  };
  checkRegistered();
}, [user, event.title]);
  const [hovered, setHovered] = useState(false);

  const handleRegister = async () => {
    if (!user) {
      alert("Please login first to register!");
      return;
    }
    try {
      await addDoc(collection(db, "registrations"), {
        eventTitle: event.title,
        eventCollege: event.college,
        userId: user.uid,
        userName: user.displayName,
        timestamp: new Date()
      });
      setRegistered(true);
      alert("Successfully Registered! 🎉");
    } catch (error) {
      alert("Error registering. Try again!");
    }
  };

  return (
    <div onMouseEnter={() => setHovered(true)} onMouseLeave={() => setHovered(false)}
      style={{
        background: hovered ? `linear-gradient(135deg, ${event.color}12, ${event.color}05)` : "rgba(255,255,255,0.03)",
        border: `1px solid ${hovered ? event.color + "40" : "rgba(255,255,255,0.06)"}`,
        borderRadius: 16, padding: 24, transition: "all 0.3s",
        transform: hovered ? "translateY(-4px)" : "none",
        cursor: "pointer",
      }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 14 }}>
        <span style={{
          background: `${event.color}20`, color: event.color,
          padding: "4px 12px", borderRadius: 100, fontSize: 11,
          fontWeight: 700, fontFamily: "'DM Sans', sans-serif"
        }}>{event.tag}</span>
        <span style={{ color: "#64748b", fontSize: 12, fontFamily: "'DM Sans', sans-serif" }}>📅 {event.date}</span>
      </div>
      <h3 style={{ fontSize: 17, fontWeight: 700, marginBottom: 8, fontFamily: "'Syne', sans-serif" }}>{event.title}</h3>
      <p style={{ color: "#64748b", fontSize: 13, fontFamily: "'DM Sans', sans-serif", marginBottom: 14 }}>🏫 {event.college}</p>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        {!isNonTech && <span style={{ color: "#00f5a0", fontSize: 14, fontWeight: 700 }}>💰 {event.prize}</span>}
        <span style={{ color: "#64748b", fontSize: 12, background: "rgba(255,255,255,0.05)", padding: "4px 10px", borderRadius: 8 }}>{event.type}</span>
        <button onClick={handleRegister} style={{
          background: registered ? "rgba(0,245,160,0.15)" : "linear-gradient(135deg,#7c3aed,#06b6d4)",
          border: "none", color: registered ? "#00f5a0" : "#fff",
          padding: "6px 16px", borderRadius: 100, fontSize: 12,
          fontWeight: 700, cursor: registered ? "default" : "pointer",
          fontFamily: "'DM Sans', sans-serif"
        }}>
          {registered ? "✅ Registered" : "Register →"}
        </button>
      </div>
    </div>
  );
}

// ============ PAGES ============

function HomePage({ setActivePage }) {
  const [count1, setCount1] = useState(0);
  const [count2, setCount2] = useState(0);
  const [count3, setCount3] = useState(0);

  useEffect(() => {
    const animate = (setter, target) => {
      let val = 0;
      const step = Math.ceil(target / 50);
      const t = setInterval(() => {
        val += step;
        if (val >= target) { setter(target); clearInterval(t); }
        else setter(val);
      }, 25);
    };
    animate(setCount1, 200);
    animate(setCount2, 50);
    animate(setCount3, 5000);
  }, []);

  return (
    <div style={{ padding: "80px 4%", maxWidth: 1300, margin: "0 auto" }}>
      <div style={{ textAlign: "center", marginBottom: 80 }}>
        <div style={{
          display: "inline-flex", alignItems: "center", gap: 8,
          background: "rgba(124,58,237,0.12)", border: "1px solid rgba(124,58,237,0.25)",
          padding: "6px 18px", borderRadius: 100, marginBottom: 28
        }}>
          <div style={{ width: 7, height: 7, borderRadius: "50%", background: "#22c55e" }} />
          <span style={{ color: "#a78bfa", fontSize: 12, fontWeight: 700, letterSpacing: 1.5, fontFamily: "'DM Sans', sans-serif" }}>
            LIVE FOR TELANGANA COLLEGES
          </span>
        </div>

        <div style={{ fontSize: 64, marginBottom: 20 }}>🎓</div>

        <h1 style={{
          fontSize: "clamp(40px, 6vw, 72px)", fontWeight: 800,
          lineHeight: 1.05, letterSpacing: -2, marginBottom: 20,
          fontFamily: "'Syne', sans-serif"
        }}>
          One Stop Platform<br />
          <span style={{
            background: "linear-gradient(90deg, #7c3aed, #06b6d4)",
            WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent"
          }}>for Campus Life</span>
        </h1>

        <p style={{ color: "#64748b", fontSize: 18, maxWidth: 500, margin: "0 auto 36px", fontFamily: "'DM Sans', sans-serif", lineHeight: 1.6 }}>
          Tech events, Non-tech events, Team finding, Skills — anni oka chota! Telangana colleges ki specially built! 🚀
        </p>

        <div style={{ display: "flex", gap: 14, justifyContent: "center", flexWrap: "wrap" }}>
          <button onClick={() => setActivePage("Tech")} style={{
            background: "linear-gradient(135deg, #7c3aed, #06b6d4)",
            border: "none", color: "#fff", padding: "14px 36px",
            borderRadius: 100, fontSize: 15, fontWeight: 700, cursor: "pointer",
            fontFamily: "'Syne', sans-serif"
          }}>Explore Events 🚀</button>
          <button onClick={() => setActivePage("Teams")} style={{
            background: "rgba(255,255,255,0.06)", border: "1px solid rgba(255,255,255,0.12)",
            color: "#fff", padding: "14px 36px", borderRadius: 100,
            fontSize: 15, fontWeight: 700, cursor: "pointer", fontFamily: "'Syne', sans-serif"
          }}>Find Team 🤝</button>
        </div>
      </div>

      {/* Stats */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: 20, marginBottom: 80 }}>
        {[
          { val: count1 + "+", label: "Events Listed", color: "#7c3aed" },
          { val: count2 + "+", label: "Colleges", color: "#06b6d4" },
          { val: count3 + "+", label: "Students", color: "#00f5a0" },
        ].map((s, i) => (
          <div key={i} style={{
            background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.07)",
            borderRadius: 20, padding: "32px 24px", textAlign: "center"
          }}>
            <div style={{ fontSize: 44, fontWeight: 800, color: s.color, fontFamily: "'Syne', sans-serif" }}>{s.val}</div>
            <div style={{ color: "#64748b", fontSize: 14, fontFamily: "'DM Sans', sans-serif", marginTop: 6 }}>{s.label}</div>
          </div>
        ))}
      </div>

      {/* Categories */}
      <h2 style={{ fontSize: 32, fontWeight: 800, marginBottom: 28, fontFamily: "'Syne', sans-serif" }}>Explore Categories</h2>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill,minmax(280px,1fr))", gap: 16 }}>
        {[
          { icon: "💻", title: "Tech Events", desc: "Hackathons, Coding, AI/ML competitions", color: "#7c3aed", page: "Tech" },
          { icon: "🎨", title: "Non-Tech Events", desc: "Dance, Singing, Photography, Arts", color: "#f472b6", page: "Non-Tech" },
          { icon: "🤝", title: "Team Finder", desc: "Find teammates for your next project", color: "#06b6d4", page: "Teams" },
          { icon: "📚", title: "Skills", desc: "Learn React, DSA, Python and more", color: "#00f5a0", page: "Skills" },
          { icon: "🏆", title: "Leaderboard", desc: "Top performers across Telangana", color: "#facc15", page: "Leaderboard" },
          { icon: "👤", title: "Profile", desc: "Your achievements and progress", color: "#fb923c", page: "Profile" },
        ].map((c, i) => (
          <div key={i} onClick={() => setActivePage(c.page)} style={{
            background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.07)",
            borderRadius: 16, padding: 24, cursor: "pointer", transition: "all 0.3s",
          }}
            onMouseEnter={e => e.currentTarget.style.border = `1px solid ${c.color}40`}
            onMouseLeave={e => e.currentTarget.style.border = "1px solid rgba(255,255,255,0.07)"}
          >
            <div style={{ fontSize: 32, marginBottom: 12 }}>{c.icon}</div>
            <h3 style={{ fontSize: 16, fontWeight: 700, marginBottom: 6, fontFamily: "'Syne', sans-serif" }}>{c.title}</h3>
            <p style={{ color: "#64748b", fontSize: 13, fontFamily: "'DM Sans', sans-serif" }}>{c.desc}</p>
          </div>
        ))}
      </div>
    </div>
  );
}

function TechPage({ user }) {
  const [filter, setFilter] = useState("All");
  const filters = ["All", "Hackathon", "Coding"];
  const filtered = filter === "All" ? TECH_EVENTS : TECH_EVENTS.filter(e => e.type === filter);
  return (
    <div style={{ padding: "60px 4%", maxWidth: 1300, margin: "0 auto" }}>
      <h2 style={{ fontSize: 40, fontWeight: 800, marginBottom: 8, fontFamily: "'Syne', sans-serif" }}>💻 Tech Events</h2>
      <p style={{ color: "#64748b", fontFamily: "'DM Sans', sans-serif", marginBottom: 32 }}>Telangana lo anni top tech competitions ikkade!</p>
      <div style={{ display: "flex", gap: 10, marginBottom: 32 }}>
        {filters.map(f => (
          <button key={f} onClick={() => setFilter(f)} style={{
            background: filter === f ? "linear-gradient(135deg,#7c3aed,#06b6d4)" : "rgba(255,255,255,0.05)",
            border: "1px solid rgba(255,255,255,0.1)", color: "#fff",
            padding: "8px 24px", borderRadius: 100, fontSize: 13,
            fontWeight: 600, cursor: "pointer", fontFamily: "'Syne', sans-serif"
          }}>{f}</button>
        ))}
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill,minmax(320px,1fr))", gap: 20 }}>
        {filtered.map(e => <EventCard key={e.id} event={e} user={user} />)}
      </div>
    </div>
  );
}

function NonTechPage({ user }) {
  const [filter, setFilter] = useState("All");
  const filters = ["All", "Dance", "Singing", "Photography", "Art", "Debate", "Cultural"];
  const filtered = filter === "All" ? NONTEC_EVENTS : NONTEC_EVENTS.filter(e => e.type === filter);
  return (
    <div style={{ padding: "60px 4%", maxWidth: 1300, margin: "0 auto" }}>
      <h2 style={{ fontSize: 40, fontWeight: 800, marginBottom: 8, fontFamily: "'Syne', sans-serif" }}>🎨 Non-Tech Events</h2>
      <p style={{ color: "#64748b", fontFamily: "'DM Sans', sans-serif", marginBottom: 32 }}>Dance, Singing, Photography — meeru talent showcase cheyyi!</p>
      <div style={{ display: "flex", gap: 10, marginBottom: 32, flexWrap: "wrap" }}>
        {filters.map(f => (
          <button key={f} onClick={() => setFilter(f)} style={{
            background: filter === f ? "linear-gradient(135deg,#f472b6,#fb923c)" : "rgba(255,255,255,0.05)",
            border: "1px solid rgba(255,255,255,0.1)", color: "#fff",
            padding: "8px 20px", borderRadius: 100, fontSize: 13,
            fontWeight: 600, cursor: "pointer", fontFamily: "'Syne', sans-serif"
          }}>{f}</button>
        ))}
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill,minmax(320px,1fr))", gap: 20 }}>
        {filtered.map(e => <EventCard key={e.id} event={e} isNonTech user={user} />)}
      </div>
    </div>
  );
}

function SkillsPage() {
  return (
    <div style={{ padding: "60px 4%", maxWidth: 1300, margin: "0 auto" }}>
      <h2 style={{ fontSize: 40, fontWeight: 800, marginBottom: 8, fontFamily: "'Syne', sans-serif" }}>📚 Skills</h2>
      <p style={{ color: "#64748b", fontFamily: "'DM Sans', sans-serif", marginBottom: 32 }}>Meeru career ki needed skills ikkade nerchuko!</p>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill,minmax(300px,1fr))", gap: 20 }}>
        {SKILLS.map((s, i) => (
          <div key={i} style={{
            background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.07)",
            borderRadius: 16, padding: 24
          }}>
            <div style={{ fontSize: 36, marginBottom: 14 }}>{s.icon}</div>
            <h3 style={{ fontSize: 18, fontWeight: 700, marginBottom: 6, fontFamily: "'Syne', sans-serif" }}>{s.title}</h3>
            <p style={{ color: "#64748b", fontSize: 13, fontFamily: "'DM Sans', sans-serif", marginBottom: 16 }}>{s.level}</p>
            <div style={{ background: "rgba(255,255,255,0.06)", borderRadius: 100, height: 6, overflow: "hidden" }}>
              <div style={{
                width: `${30 + i * 12}%`, height: "100%",
                background: `linear-gradient(90deg, ${s.color}, ${s.color}80)`,
                borderRadius: 100
              }} />
            </div>
            <div style={{ display: "flex", justifyContent: "space-between", marginTop: 8 }}>
              <span style={{ color: "#64748b", fontSize: 11, fontFamily: "'DM Sans', sans-serif" }}>Progress</span>
              <span style={{ color: s.color, fontSize: 11, fontWeight: 700, fontFamily: "'DM Sans', sans-serif" }}>{30 + i * 12}%</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function TeamsPage({ user }) {
  const [posts, setPosts] = useState(TEAM_POSTS);
  const [showForm, setShowForm] = useState(false);
  const [newPost, setNewPost] = useState({ skills: "", looking: "" });

  const handleConnect = async (post) => {
    if (!user) { alert("Please login first!"); return; }
    try {
      await addDoc(collection(db, "connections"), {
        fromUser: user.displayName,
        fromUserId: user.uid,
        toUser: post.name,
        toCollege: post.college,
        timestamp: new Date()
      });
      setPosts(prev => prev.map(p => p.id === post.id ? { ...p, connected: true } : p));
      alert(`Connected with ${post.name}! 🎉`);
    } catch (error) {
      alert("Error connecting. Try again!");
    }
  };

  const handlePostTeam = async () => {
    if (!user) { alert("Please login first!"); return; }
    if (!newPost.skills || !newPost.looking) { alert("Please fill all fields!"); return; }
    try {
      const postData = {
        name: user.displayName,
        college: "MREC",
        skills: newPost.skills.split(",").map(s => s.trim()),
        looking: newPost.looking,
        avatar: "🧑‍💻",
        userId: user.uid,
        timestamp: new Date()
      };
      await addDoc(collection(db, "teamPosts"), postData);
      setPosts(prev => [...prev, { ...postData, id: Date.now(), connected: false }]);
      setShowForm(false);
      setNewPost({ skills: "", looking: "" });
      alert("Team post created! 🎉");
    } catch (error) {
      alert("Error posting. Try again!");
    }
  };

  return (
    <div style={{ padding: "60px 4%", maxWidth: 1300, margin: "0 auto" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 32, flexWrap: "wrap", gap: 16 }}>
        <div>
          <h2 style={{ fontSize: 40, fontWeight: 800, marginBottom: 8, fontFamily: "'Syne', sans-serif" }}>🤝 Team Finder</h2>
          <p style={{ color: "#64748b", fontFamily: "'DM Sans', sans-serif" }}>Find your perfect hackathon team!</p>
        </div>
        <button onClick={() => setShowForm(!showForm)} style={{
          background: "linear-gradient(135deg,#7c3aed,#06b6d4)",
          border: "none", color: "#fff", padding: "12px 28px",
          borderRadius: 100, fontSize: 14, fontWeight: 700, cursor: "pointer",
          fontFamily: "'Syne', sans-serif"
        }}>+ Post Requirement</button>
      </div>

      {showForm && (
        <div style={{
          background: "rgba(124,58,237,0.08)", border: "1px solid rgba(124,58,237,0.25)",
          borderRadius: 16, padding: 24, marginBottom: 32
        }}>
          <h3 style={{ fontFamily: "'Syne', sans-serif", marginBottom: 16 }}>Post Your Team Requirement</h3>
          <input
            placeholder="Your skills (e.g. React, Node.js)"
            value={newPost.skills}
            onChange={e => setNewPost({ ...newPost, skills: e.target.value })}
            style={{
              width: "100%", background: "rgba(255,255,255,0.05)",
              border: "1px solid rgba(255,255,255,0.1)", color: "#fff",
              padding: "10px 16px", borderRadius: 10, fontSize: 14,
              fontFamily: "'DM Sans', sans-serif", marginBottom: 12, outline: "none"
            }}
          />
          <input
            placeholder="Looking for (e.g. Hackathon partner)"
            value={newPost.looking}
            onChange={e => setNewPost({ ...newPost, looking: e.target.value })}
            style={{
              width: "100%", background: "rgba(255,255,255,0.05)",
              border: "1px solid rgba(255,255,255,0.1)", color: "#fff",
              padding: "10px 16px", borderRadius: 10, fontSize: 14,
              fontFamily: "'DM Sans', sans-serif", marginBottom: 16, outline: "none"
            }}
          />
          <button onClick={handlePostTeam} style={{
            background: "linear-gradient(135deg,#7c3aed,#06b6d4)",
            border: "none", color: "#fff", padding: "10px 28px",
            borderRadius: 100, fontSize: 14, fontWeight: 700, cursor: "pointer"
          }}>Post 🚀</button>
        </div>
      )}

      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill,minmax(300px,1fr))", gap: 20 }}>
        {posts.map((p, i) => (
          <div key={i} style={{
            background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.07)",
            borderRadius: 16, padding: 24
          }}>
            <div style={{ display: "flex", alignItems: "center", gap: 14, marginBottom: 16 }}>
              <div style={{ fontSize: 36 }}>{p.avatar}</div>
              <div>
                <div style={{ fontWeight: 700, fontFamily: "'Syne', sans-serif" }}>{p.name}</div>
                <div style={{ color: "#64748b", fontSize: 12, fontFamily: "'DM Sans', sans-serif" }}>🏫 {p.college}</div>
              </div>
            </div>
            <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginBottom: 14 }}>
              {p.skills.map((sk, j) => (
                <span key={j} style={{
                  background: "rgba(124,58,237,0.15)", color: "#a78bfa",
                  padding: "3px 10px", borderRadius: 8, fontSize: 11,
                  fontFamily: "'DM Sans', sans-serif", fontWeight: 600
                }}>{sk}</span>
              ))}
            </div>
            <p style={{ color: "#64748b", fontSize: 13, fontFamily: "'DM Sans', sans-serif", marginBottom: 16 }}>
              🔍 {p.looking}
            </p>
            <button onClick={() => handleConnect(p)} style={{
              background: p.connected ? "rgba(0,245,160,0.15)" : "linear-gradient(135deg,#7c3aed,#06b6d4)",
              border: "none", color: p.connected ? "#00f5a0" : "#fff",
              padding: "8px 20px", borderRadius: 100, fontSize: 13,
              fontWeight: 700, cursor: p.connected ? "default" : "pointer",
              fontFamily: "'DM Sans', sans-serif", width: "100%"
            }}>
              {p.connected ? "✅ Connected" : "Connect 🤝"}
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}

function LeaderboardPage() {
  return (
    <div style={{ padding: "60px 4%", maxWidth: 900, margin: "0 auto" }}>
      <h2 style={{ fontSize: 40, fontWeight: 800, marginBottom: 8, fontFamily: "'Syne', sans-serif" }}>🏆 Leaderboard</h2>
      <p style={{ color: "#64748b", fontFamily: "'DM Sans', sans-serif", marginBottom: 32 }}>Top performers across Telangana colleges!</p>
      <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
        {LEADERBOARD.map((s, i) => (
          <div key={i} style={{
            background: i === 4 ? "rgba(124,58,237,0.08)" : "rgba(255,255,255,0.03)",
            border: i === 4 ? "1px solid rgba(124,58,237,0.3)" : "1px solid rgba(255,255,255,0.07)",
            borderRadius: 16, padding: "18px 24px", transition: "all 0.3s",
            display: "flex", alignItems: "center", gap: 16
          }}>
            <div style={{ fontSize: 28, width: 40, textAlign: "center" }}>{s.badge}</div>
            <div style={{
              width: 42, height: 42, borderRadius: 12,
              background: "linear-gradient(135deg,#7c3aed,#06b6d4)",
              display: "flex", alignItems: "center", justifyContent: "center",
              fontSize: 14, fontWeight: 800, fontFamily: "'Syne', sans-serif"
            }}>{s.name[0]}</div>
            <div style={{ flex: 1 }}>
              <div style={{ fontWeight: 700, fontSize: 15, fontFamily: "'Syne', sans-serif" }}>
                {s.name} {i === 4 && <span style={{ color: "#a78bfa", fontSize: 12 }}>← Meeru!</span>}
              </div>
              <div style={{ color: "#64748b", fontSize: 12, fontFamily: "'DM Sans', sans-serif" }}>🏫 {s.college}</div>
            </div>
            <div style={{ textAlign: "right" }}>
              <div style={{ fontSize: 18, fontWeight: 800, color: i === 0 ? "#facc15" : "#fff", fontFamily: "'Syne', sans-serif" }}>
                {s.points.toLocaleString()}
              </div>
              <div style={{ color: "#64748b", fontSize: 11, fontFamily: "'DM Sans', sans-serif" }}>points</div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function ProfilePage({ user }) {
  const achievements = ["🥇 HackFest Winner", "💻 50 LeetCode", "📜 AWS Certified", "🎤 Sur Sangam 2nd"];
  return (
    <div style={{ padding: "60px 4%", maxWidth: 900, margin: "0 auto" }}>
      <div style={{
        background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.07)",
        borderRadius: 20, padding: 36, marginBottom: 24,
        display: "flex", gap: 28, alignItems: "center", flexWrap: "wrap"
      }}>
        <div style={{
          width: 90, height: 90, borderRadius: 20,
          background: "linear-gradient(135deg,#7c3aed,#06b6d4)",
          display: "flex", alignItems: "center", justifyContent: "center",
          fontSize: 36, flexShrink: 0, overflow: "hidden"
        }}>
          {user?.photoURL ? <img src={user.photoURL} alt="profile" style={{ width: "100%", height: "100%", objectFit: "cover" }} /> : "👩‍💻"}
        </div>
        <div style={{ flex: 1 }}>
          <h2 style={{ fontSize: 28, fontWeight: 800, marginBottom: 4, fontFamily: "'Syne', sans-serif" }}>
            {user?.displayName || "Jagruthi"}
          </h2>
          <p style={{ color: "#64748b", fontFamily: "'DM Sans', sans-serif", fontSize: 14, marginBottom: 12 }}>
            🏫 MREC Hyderabad &nbsp;|&nbsp; 💻 CSE 2nd Year &nbsp;|&nbsp; 📍 Hyderabad, Telangana
          </p>
          <p style={{ color: "#94a3b8", fontFamily: "'DM Sans', sans-serif", fontSize: 13, marginBottom: 12 }}>
            📧 {user?.email || "jagruthiakula47@gmail.com"}
          </p>
          <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
            {["React", "Java", "DSA", "Problem Solving"].map((sk, i) => (
              <span key={i} style={{
                background: "rgba(124,58,237,0.15)", color: "#a78bfa",
                padding: "4px 12px", borderRadius: 8, fontSize: 12,
                fontFamily: "'DM Sans', sans-serif", fontWeight: 600
              }}>{sk}</span>
            ))}
          </div>
        </div>
        <div style={{ textAlign: "center" }}>
          <div style={{ fontSize: 32, fontWeight: 800, color: "#facc15", fontFamily: "'Syne', sans-serif" }}>1,980</div>
          <div style={{ color: "#64748b", fontSize: 12, fontFamily: "'DM Sans', sans-serif" }}>Campus Points</div>
          <div style={{ color: "#a78bfa", fontSize: 13, fontWeight: 600, marginTop: 4 }}>Rank #5 🔥</div>
        </div>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 20 }}>
        <div style={{
          background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.07)",
          borderRadius: 16, padding: 24
        }}>
          <h3 style={{ fontSize: 16, fontWeight: 700, marginBottom: 20, fontFamily: "'Syne', sans-serif" }}>📊 My Stats</h3>
          {[
            { label: "Events Participated", val: "12", color: "#00f5a0" },
            { label: "LeetCode Solved", val: "68", color: "#a78bfa" },
            { label: "Teams Joined", val: "3", color: "#06b6d4" },
            { label: "Certifications", val: "2", color: "#facc15" },
          ].map((s, i) => (
            <div key={i} style={{ display: "flex", justifyContent: "space-between", marginBottom: 14 }}>
              <span style={{ color: "#64748b", fontSize: 13, fontFamily: "'DM Sans', sans-serif" }}>{s.label}</span>
              <span style={{ color: s.color, fontWeight: 700, fontFamily: "'Syne', sans-serif" }}>{s.val}</span>
            </div>
          ))}
        </div>

        <div style={{
          background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.07)",
          borderRadius: 16, padding: 24
        }}>
          <h3 style={{ fontSize: 16, fontWeight: 700, marginBottom: 20, fontFamily: "'Syne', sans-serif" }}>🏆 Achievements</h3>
          {achievements.map((a, i) => (
            <div key={i} style={{
              background: "rgba(255,255,255,0.04)", borderRadius: 10,
              padding: "10px 14px", marginBottom: 10,
              fontSize: 13, fontFamily: "'DM Sans', sans-serif"
            }}>{a}</div>
          ))}
        </div>
      </div>
    </div>
  );
}

// ============ MAIN APP ============
export default function App() {
  const [activePage, setActivePage] = useState("Home");
  const [user, setUser] = useState(null);

  useEffect(() => {
    onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
    });
  }, []);

  const renderPage = () => {
    switch (activePage) {
      case "Home": return <HomePage setActivePage={setActivePage} />;
      case "Tech": return <TechPage user={user} />;
      case "Non-Tech": return <NonTechPage user={user} />;
      case "Skills": return <SkillsPage />;
      case "Teams": return <TeamsPage user={user} />;
      case "Leaderboard": return <LeaderboardPage />;
      case "Profile": return <ProfilePage user={user} />;
      default: return <HomePage setActivePage={setActivePage} />;
    }
  };

  return (
    <div style={{ background: "#060612", color: "#fff", minHeight: "100vh", fontFamily: "'Syne', sans-serif" }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Syne:wght@400;600;700;800&family=DM+Sans:wght@300;400;500;600&display=swap');
        * { box-sizing: border-box; margin: 0; padding: 0; }
        ::-webkit-scrollbar { width: 4px; }
        ::-webkit-scrollbar-track { background: #060612; }
        ::-webkit-scrollbar-thumb { background: #7c3aed; border-radius: 2px; }
        input::placeholder { color: #475569; }
      `}</style>

      <div style={{
        position: "fixed", width: 600, height: 600, borderRadius: "50%",
        background: "rgba(124,58,237,0.1)", filter: "blur(120px)",
        top: -200, left: -200, pointerEvents: "none", zIndex: 0
      }} />
      <div style={{
        position: "fixed", width: 400, height: 400, borderRadius: "50%",
        background: "rgba(6,182,212,0.07)", filter: "blur(100px)",
        bottom: 100, right: -100, pointerEvents: "none", zIndex: 0
      }} />

      <div style={{ position: "relative", zIndex: 1 }}>
        <Navbar activePage={activePage} setActivePage={setActivePage} />

        {!user ? (
          <div style={{ textAlign: "center", padding: "80px 20px" }}>
            <div style={{ fontSize: 64, marginBottom: 24 }}>🎓</div>
            <h2 style={{ fontSize: 32, fontWeight: 800, marginBottom: 12, fontFamily: "'Syne', sans-serif" }}>
              Welcome to Campus Connect!
            </h2>
            <p style={{ color: "#64748b", marginBottom: 32, fontFamily: "'DM Sans', sans-serif" }}>
              Login to explore events, find teams, and more!
            </p>
            <button onClick={signInWithGoogle} style={{
              background: "linear-gradient(135deg, #7c3aed, #06b6d4)",
              border: "none", color: "#fff", padding: "14px 36px",
              borderRadius: 100, fontSize: 16, fontWeight: 700, cursor: "pointer",
              fontFamily: "'Syne', sans-serif"
            }}>🔐 Login with Google</button>
          </div>
        ) : (
          <>
            <div style={{ textAlign: "right", padding: "10px 4%", display: "flex", justifyContent: "flex-end", alignItems: "center", gap: 12 }}>
              {user.photoURL && <img src={user.photoURL} alt="avatar" style={{ width: 32, height: 32, borderRadius: "50%" }} />}
              <span style={{ color: "#94a3b8", fontSize: 13, fontFamily: "'DM Sans', sans-serif" }}>
                👋 {user.displayName}
              </span>
              <button onClick={logout} style={{
                background: "transparent", border: "1px solid #7c3aed",
                color: "#a78bfa", padding: "6px 18px",
                borderRadius: 100, fontSize: 13, cursor: "pointer",
                fontFamily: "'DM Sans', sans-serif"
              }}>Logout</button>
            </div>
            {renderPage()}
          </>
        )}

        <footer style={{
          borderTop: "1px solid rgba(255,255,255,0.05)",
          padding: "24px 4%", textAlign: "center",
          color: "#334155", fontFamily: "'DM Sans', sans-serif", fontSize: 13
        }}>
          Made with ❤️ by <span style={{ color: "#7c3aed", fontWeight: 700 }}>Jagruthi</span> — MREC CSE 2nd Year &nbsp;|&nbsp; Campus Connect © 2025
        </footer>
      </div>
    </div>
  );
}