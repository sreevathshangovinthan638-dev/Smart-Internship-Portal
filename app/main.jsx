const title = "Internship desk",
  roles = ["student", "company"],
  campus = false;
import React, { useState as state, useEffect } from "react";
import { createRoot } from "react-dom/client";
import axios from "axios";
import { QRCodeSVG } from "qrcode.react";
import "./theme.css";
import scene from "./scene.svg";
const api = axios.create({ baseURL: import.meta.env.VITE_API_URL || "/api" });
const auth = () => ({ Authorization: "Bearer " + sessionStorage.token });
function Form({ submit, children, label }) {
  return (
    <form
      onSubmit={async (e) => {
        e.preventDefault();
        let f = e.target;
        if (await submit(Object.fromEntries(new FormData(f)))) f.reset();
      }}
    >
      {children}
      <button>{label}</button>
    </form>
  );
}
const field = (name, placeholder, type = "text", required = true) => (
  <input {...{ name, placeholder, type, required }} aria-label={placeholder} />
);
function App() {
  const previous = React.useRef({}),
    [notice, tell] = state("");
  useEffect(() => {
    if (!x) {
      previous.current = {};
      tell("");
      return;
    }
    for (const item of x.orders || x.applications || []) {
      if (
        previous.current[item.id] &&
        previous.current[item.id] !== item.status
      )
        tell((item.title || "Order #" + item.id) + " · " + item.status);
      previous.current[item.id] = item.status;
    }
  });
  const [x, set] = state(null),
    [error, msg] = state(""),
    [signup, mode] = state(false),
    [logged, login] = state(!!sessionStorage.token);
  function logout() {
    sessionStorage.removeItem("token");
    set(null);
    login(false);
  }
  function fail(e) {
    if (e.response?.status === 401) logout();
    msg(JSON.stringify(e.response?.data || e.message));
    return false;
  }
  async function load() {
    try {
      let r = await api.get("/work", { headers: auth() });
      set(r.data);
    } catch (e) {
      fail(e);
    }
  }
  useEffect(() => {
    if (logged) {
      load();
      let id = setInterval(load, 10000);
      return () => clearInterval(id);
    }
  }, [logged]);
  async function send(action, data = {}) {
    msg("");
    try {
      let body = { action, ...data };
      if (data.file) {
        body = new FormData();
        Object.entries({ action, ...data }).forEach(([k, v]) =>
          body.append(k, v),
        );
      }
      let r = await api.post("/work", body, {
        headers: auth(),
        responseType: action === "bill" ? "blob" : "json",
      });
      if (action === "bill") {
        let a = document.createElement("a");
        a.href = URL.createObjectURL(r.data);
        a.download = "receipt.pdf";
        a.click();
        setTimeout(() => URL.revokeObjectURL(a.href), 2000);
      } else if (r.data.url) location.assign(r.data.url);
      else set(r.data);
      return true;
    } catch (e) {
      return fail(e);
    }
  }
  return (
    <>
      <header>
        <strong>{title}</strong>
        <span>Public demo · Use fictional details only</span>
        {x && <button onClick={logout}>{x.user} · Sign out</button>}
      </header>
      {notice && (
        <aside role="status">
          {notice} <button onClick={() => tell("")}>Dismiss</button>
        </aside>
      )}
      {error && <aside role="alert">{error}</aside>}
      {!logged ? (
        <main className="access">
          <div className="feature"><img alt="" src={scene}/><h2>Find your next role.</h2><p>Match your skills to internships, apply and track each decision.</p></div>
          <div className="gate">
          <small>Students &amp; companies</small>
          <h1>{signup ? "Join " + title : "Sign in"}</h1>
          <Form
            label={signup ? "Create account" : "Sign in"}
            submit={async (data) => {
              try {
                if (signup) await api.post("/register", data);
                sessionStorage.token = (
                  await api.post("/login", data)
                ).data.access;
                msg("");
                login(true);
                return true;
              } catch (e) {
                return fail(e);
              }
            }}
          >
            {field("username", "Username")}
            {field("password", "Password · 10+ characters", "password")}
            {signup && (
              <select name="role">
                {roles.map((r) => (
                  <option key={r}>{r}</option>
                ))}
              </select>
            )}
          </Form>
          <button className="quiet" onClick={() => mode(!signup)}>
            {signup ? "Back to sign in" : "Create account"}
          </button>
          </div>
        </main>
      ) : (
        x && <Panel {...{ x, send, msg }} />
      )}
    </>
  );
}
createRoot(document.getElementById("root")).render(<App />);

function Panel({ x, send }) {
  let [q, search] = state(""),
    [city, filter] = state("");
  return (
    <main>
      <section className="banner">
        <small>{x.role} / Applications</small>
        <h1>Internship desk</h1>
        {Object.entries(x.summary).map(([k, v]) => (
          <span key={k}>
            {v} {k}　
          </span>
        ))}
      </section>
      {x.role === "student" && (
        <article>
          <small>
            Profile · {x.saved ? "Resume saved" : "Upload PDF or TXT"}
          </small>
          <p>{x.skills.join(" · ")}</p>
          <Form
            submit={(d) => {
              if (!d.file.size) delete d.file;
              return send("profile", d);
            }}
            label="Save profile"
          >
            {field("skills", "Your skills")}
            {field("file", "Resume", "file", false)}
          </Form>
        </article>
      )}
      {x.role === "company" && (
        <Form label="Submit for approval" submit={(d) => send("post", d)}>
          {["title", "location", "description", "stipend"].map((k) => (
            <input required key={k} name={k} placeholder={k} />
          ))}
        </Form>
      )}
      <h2>Openings</h2>
      <input
        placeholder="Search jobs"
        onChange={(e) => search(e.target.value)}
      />{" "}
      <select onChange={(e) => filter(e.target.value)}>
        <option value="">All locations</option>
        {[...new Set(x.jobs.map((j) => j.location))].map((l) => (
          <option key={l}>{l}</option>
        ))}
      </select>
      <div className="gridbox">
        {x.jobs
          .filter(
            (j) =>
              (!city || j.location === city) &&
              [j.title, j.company, j.description]
                .join(" ")
                .toLowerCase()
                .includes(q.toLowerCase()),
          )
          .map((j) => (
            <article key={j.id}>
              <small>
                {j.company} / {j.location} · ₹{j.stipend}
              </small>
              <h2>{j.title}</h2>
              <p>{j.description}</p>
              {!j.approved && <p>Awaiting approval</p>}
              {x.role === "admin" &&
                !j.approved &&
                (j.verified ? (
                  <button onClick={() => send("approve", j)}>
                    Approve listing
                  </button>
                ) : (
                  <button
                    onClick={() =>
                      confirm(
                        "Have you independently checked this employer’s identity?",
                      ) && send("verify", { id: j.employer })
                    }
                  >
                    Confirm employer check
                  </button>
                ))}
              {x.role === "student" && (
                <>
                  <p>
                    {j.match}% skill overlap · Gaps{" "}
                    {j.missing.join(", ") || "—"}
                  </p>
                  {!x.applications.some((e) => e.job === j.id) && (
                    <button onClick={() => send("apply", j)}>Apply</button>
                  )}
                </>
              )}
            </article>
          ))}
      </div>
      <h2>Application updates</h2>
      {x.applications.map((e) => (
        <article key={e.id}>
          <small>{e.status}</small>
          <p>
            {e.name} · {e.title}
          </p>
          <details>
            <summary>Resume text</summary>
            {e.resume}
          </details>
          {x.role === "company" &&
            ["accepted", "rejected"].map((status) => (
              <button
                key={status}
                onClick={() => send("review", { id: e.id, status })}
              >
                {status}
              </button>
            ))}
        </article>
      ))}
    </main>
  );
}
