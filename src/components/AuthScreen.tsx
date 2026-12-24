"use client";

import React, { useState } from "react";
import {
  CheckCircle2,
  Eye,
  EyeOff,
  KeyRound,
  Lock,
  Mail,
  Moon,
  ShieldCheck,
  Sun,
  UserPlus,
} from "lucide-react";
import { useLineUp } from "@/context/LineUpContext";
import { AppRole, ROLE_MATRIX, SpaceSlug } from "@/types/lineup";
import { createClient } from "@/lib/supabase/client";

export function AuthScreen() {
  const {
    users,
    spaces,
    loginWithCredentials,
    registerAccount,
    loginAsDemoUser,
    theme,
    setThemeMode,
    palette,
    setPalette,
    supabaseReady,
  } = useLineUp();

  const [mode, setMode] = useState<"login" | "register" | "recover">("login");
  const [email, setEmail] = useState("administrativo@lineupentertainment.co");
  const [password, setPassword] = useState("LineUp2026*");
  const [showPassword, setShowPassword] = useState(false);

  const [fullName, setFullName] = useState("");
  const [jobTitle, setJobTitle] = useState("");
  const [department, setDepartment] = useState<SpaceSlug>("produccion");
  const [role, setRole] = useState<AppRole>("lider_pm");
  const [acceptHabeasData, setAcceptHabeasData] = useState(true);

  const [loading, setLoading] = useState(false);
  const [feedback, setFeedback] = useState<{
    type: "error" | "success";
    message: string;
  } | null>(null);

  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFeedback(null);
    setLoading(true);
    const res = await loginWithCredentials(email, password);
    setLoading(false);
    if (!res.ok) {
      setFeedback({ type: "error", message: res.error || "Error al iniciar sesión." });
    }
  };

  const handleRegisterSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFeedback(null);
    if (!acceptHabeasData) {
      setFeedback({
        type: "error",
        message: "Debes aceptar la política de tratamiento de datos (Ley 1581 / Habeas Data Colombia).",
      });
      return;
    }
    setLoading(true);
    const res = await registerAccount({
      fullName,
      email,
      password,
      jobTitle,
      department,
      role,
    });
    setLoading(false);
    if (!res.ok) {
      setFeedback({ type: "error", message: res.error || "No se pudo crear la cuenta." });
    }
  };

  const handleRecoverSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFeedback(null);
    if (!email.trim()) {
      setFeedback({ type: "error", message: "Ingresa tu correo corporativo." });
      return;
    }
    setLoading(true);
    const supabase = createClient();
    if (supabase) {
      const { error } = await supabase.auth.resetPasswordForEmail(email.trim());
      setLoading(false);
      if (error) {
        setFeedback({ type: "error", message: error.message });
        return;
      }
    } else {
      await new Promise((r) => setTimeout(r, 300));
      setLoading(false);
    }
    setFeedback({
      type: "success",
      message: `Enviamos instrucciones de restablecimiento a ${email.trim()}. (En este preview puedes ingresar con LineUp2026*)`,
    });
  };

  const featuredDemoIds = [
    "usr-daniela",
    "usr-julian",
    "usr-camila",
    "usr-andres",
    "usr-mateo",
    "usr-proveedor",
  ];
  const demoProfiles = featuredDemoIds
    .map((id) => users.find((u) => u.id === id))
    .filter(Boolean);

  return (
    <div className="auth-viewport">
      <div className="auth-frame">
        {/* Panel Izquierdo Editorial Echora */}
        <section className="auth-showcase">
          <div>
            <div
              style={{
                display: "flex",
                flexWrap: "wrap",
                alignItems: "center",
                justifyContent: "space-between",
                gap: 10,
                marginBottom: 28,
              }}
            >
              <div style={{ display: "flex", alignItems: "center", gap: 11 }}>
                <div
                  style={{
                    width: 40,
                    height: 40,
                    borderRadius: 14,
                    background: "var(--accent)",
                    color: "var(--accent-ink)",
                    fontWeight: 700,
                    fontSize: 14,
                    display: "inline-flex",
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                >
                  LU
                </div>
                <div>
                  <div style={{ fontWeight: 700, fontSize: 15, letterSpacing: "-0.015em" }}>
                    Line Up Entretenimiento S.A.S.
                  </div>
                  <div style={{ fontSize: 12, color: "var(--muted)" }}>
                    Estudio Operativo de Eventos & Pagos
                  </div>
                </div>
              </div>

              <div className="thm-switch">
                <button
                  type="button"
                  className={`thm-opt ${theme === "light" ? "active" : ""}`}
                  onClick={(e) =>
                    setThemeMode("light", { x: e.clientX, y: e.clientY })
                  }
                >
                  <Sun size={12} /> Claro
                </button>
                <button
                  type="button"
                  className={`thm-opt ${theme === "dark" ? "active" : ""}`}
                  onClick={(e) =>
                    setThemeMode("dark", { x: e.clientX, y: e.clientY })
                  }
                >
                  <Moon size={12} /> Oscuro
                </button>
              </div>
            </div>

            <h1
              style={{
                fontSize: "clamp(28px, 3vw, 40px)",
                fontWeight: 600,
                lineHeight: 1.08,
                letterSpacing: "-0.028em",
                marginBottom: 14,
              }}
            >
              Claridad serena para producir cada evento de inicio a cierre financiero.
            </h1>
            <p
              style={{
                fontSize: 14.5,
                color: "var(--ink-2)",
                lineHeight: 1.55,
                marginBottom: 22,
              }}
            >
              Un espacio colaborativo hecho a medida para Dirección, Producción, Contabilidad,
              Comercial y Mercadeo — con tableros, presupuestos en COP y control automático de
              documentos de pago.
            </p>

            <div style={{ display: "grid", gap: 10 }}>
              {[
                "Jerarquía completa de 7 niveles con código consecutivo EVT-2026-NNN.",
                "Vistas Lista, Kanban, Hoja tipo Excel, Calendario y Cronograma Gantt.",
                "Validación obligatoria de los 5 soportes (RUT, Bancaria, Factura, Contrato y PILA).",
                "Control de sobrecostos por Gerencia, exportación Alegra y Copiloto IA.",
              ].map((line, i) => (
                <div
                  key={i}
                  style={{
                    display: "flex",
                    alignItems: "flex-start",
                    gap: 9,
                    fontSize: 13.5,
                    color: "var(--ink-2)",
                  }}
                >
                  <CheckCircle2
                    size={16}
                    style={{ color: "var(--good)", flexShrink: 0, marginTop: 2 }}
                  />
                  <span>{line}</span>
                </div>
              ))}
            </div>
          </div>

          <div
            style={{
              display: "flex",
              flexWrap: "wrap",
              alignItems: "center",
              justifyContent: "space-between",
              gap: 10,
              paddingTop: 16,
              borderTop: "1px solid var(--line)",
              fontSize: 12,
              color: "var(--muted)",
            }}
          >
            <span style={{ display: "inline-flex", alignItems: "center", gap: 6 }}>
              <ShieldCheck size={15} style={{ color: "var(--good)" }} />
              Ley 1581 Habeas Data · COP · GMT-5
            </span>
            <div style={{ display: "flex", alignItems: "center", gap: 5 }}>
              {(["slate", "tide", "harbour", "fern", "ember"] as const).map((p) => {
                const col =
                  p === "slate"
                    ? "#1f3a4a"
                    : p === "tide"
                    ? "#0c8276"
                    : p === "harbour"
                    ? "#2a62b6"
                    : p === "fern"
                    ? "#2c7a45"
                    : "#b04a22";
                return (
                  <button
                    key={p}
                    type="button"
                    onClick={() => setPalette(p)}
                    title={`Paleta ${p}`}
                    style={{
                      width: 16,
                      height: 16,
                      borderRadius: 99,
                      background: col,
                      outline: palette === p ? "2px solid var(--ink)" : "none",
                      outlineOffset: 2,
                    }}
                  />
                );
              })}
            </div>
          </div>
        </section>

        {/* Panel Derecho: Formulario de Autenticación */}
        <section className="auth-card">
          <div className="seg" style={{ width: "100%", marginBottom: 20 }}>
            <button
              type="button"
              id="tab-auth-login"
              onClick={() => {
                setMode("login");
                setFeedback(null);
              }}
              className={`seg-btn ${mode === "login" ? "active" : ""}`}
              style={{ flex: 1 }}
            >
              <Lock size={12} style={{ marginRight: 4 }} /> Ingresar
            </button>
            <button
              type="button"
              id="tab-auth-register"
              onClick={() => {
                setMode("register");
                setFeedback(null);
              }}
              className={`seg-btn ${mode === "register" ? "active" : ""}`}
              style={{ flex: 1 }}
            >
              <UserPlus size={12} style={{ marginRight: 4 }} /> Crear cuenta
            </button>
            <button
              type="button"
              id="tab-auth-recover"
              onClick={() => {
                setMode("recover");
                setFeedback(null);
              }}
              className={`seg-btn ${mode === "recover" ? "active" : ""}`}
              style={{ flex: 1 }}
            >
              <KeyRound size={12} style={{ marginRight: 4 }} /> Recuperar
            </button>
          </div>

          {feedback ? (
            <div
              style={{
                padding: "10px 13px",
                borderRadius: 12,
                marginBottom: 14,
                fontSize: 12.5,
                fontWeight: 600,
                background:
                  feedback.type === "error" ? "var(--bad-soft)" : "var(--good-soft)",
                color: feedback.type === "error" ? "var(--bad)" : "var(--good)",
              }}
            >
              {feedback.message}
            </div>
          ) : null}

          {mode === "login" ? (
            <form onSubmit={handleLoginSubmit} style={{ display: "grid", gap: 13 }}>
              <div>
                <label className="field-label" htmlFor="login-email">
                  Correo corporativo
                </label>
                <div style={{ position: "relative" }}>
                  <Mail
                    size={15}
                    style={{
                      position: "absolute",
                      left: 12,
                      top: "50%",
                      transform: "translateY(-50%)",
                      color: "var(--muted)",
                    }}
                  />
                  <input
                    id="login-email"
                    type="email"
                    required
                    className="input"
                    style={{ paddingLeft: 36 }}
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                  />
                </div>
              </div>

              <div>
                <label className="field-label" htmlFor="login-password">
                  Contraseña
                </label>
                <div style={{ position: "relative" }}>
                  <input
                    id="login-password"
                    type={showPassword ? "text" : "password"}
                    required
                    className="input"
                    style={{ paddingRight: 38 }}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((v) => !v)}
                    aria-label="Mostrar contraseña"
                    style={{
                      position: "absolute",
                      right: 11,
                      top: "50%",
                      transform: "translateY(-50%)",
                      color: "var(--muted)",
                    }}
                  >
                    {showPassword ? <EyeOff size={15} /> : <Eye size={15} />}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                id="btn-submit-login"
                disabled={loading}
                className="btn btn-primary"
                style={{ width: "100%", height: 42, marginTop: 4 }}
              >
                {loading ? "Verificando..." : "Entrar al Workspace Line Up"}
              </button>
            </form>
          ) : null}

          {mode === "register" ? (
            <form onSubmit={handleRegisterSubmit} style={{ display: "grid", gap: 11 }}>
              <div>
                <label className="field-label" htmlFor="reg-fullname">
                  Nombre completo
                </label>
                <input
                  id="reg-fullname"
                  type="text"
                  required
                  className="input"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="Ej. Laura Gómez"
                />
              </div>

              <div className="modal-grid-2">
                <div>
                  <label className="field-label" htmlFor="reg-email">
                    Correo
                  </label>
                  <input
                    id="reg-email"
                    type="email"
                    required
                    className="input"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                  />
                </div>
                <div>
                  <label className="field-label" htmlFor="reg-password">
                    Contraseña
                  </label>
                  <input
                    id="reg-password"
                    type="password"
                    required
                    minLength={6}
                    className="input"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                  />
                </div>
              </div>

              <div className="modal-grid-2">
                <div>
                  <label className="field-label" htmlFor="reg-department">
                    Área
                  </label>
                  <select
                    id="reg-department"
                    className="select"
                    value={department}
                    onChange={(e) => setDepartment(e.target.value as SpaceSlug)}
                  >
                    {spaces.map((sp) => (
                      <option key={sp.id} value={sp.slug}>
                        {sp.shortName}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="field-label" htmlFor="reg-role">
                    Rol (Matriz 2.2)
                  </label>
                  <select
                    id="reg-role"
                    className="select"
                    value={role}
                    onChange={(e) => setRole(e.target.value as AppRole)}
                  >
                    {(Object.keys(ROLE_MATRIX) as AppRole[]).map((rKey) => (
                      <option key={rKey} value={rKey}>
                        {ROLE_MATRIX[rKey].label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="field-label" htmlFor="reg-job">
                  Cargo
                </label>
                <input
                  id="reg-job"
                  type="text"
                  className="input"
                  value={jobTitle}
                  onChange={(e) => setJobTitle(e.target.value)}
                  placeholder="Ej. Productor Ejecutivo"
                />
              </div>

              <label
                style={{
                  display: "flex",
                  alignItems: "flex-start",
                  gap: 8,
                  fontSize: 12,
                  color: "var(--ink-2)",
                  cursor: "pointer",
                }}
              >
                <input
                  type="checkbox"
                  checked={acceptHabeasData}
                  onChange={(e) => setAcceptHabeasData(e.target.checked)}
                  style={{ marginTop: 3 }}
                />
                <span>
                  Autorizo el tratamiento de datos conforme a la Ley 1581 de 2012 (Habeas Data
                  Colombia).
                </span>
              </label>

              <button
                type="submit"
                id="btn-submit-register"
                disabled={loading}
                className="btn btn-primary"
                style={{ width: "100%", height: 42 }}
              >
                {loading ? "Creando cuenta..." : "Crear cuenta e ingresar"}
              </button>
            </form>
          ) : null}

          {mode === "recover" ? (
            <form onSubmit={handleRecoverSubmit} style={{ display: "grid", gap: 12 }}>
              <p style={{ fontSize: 13, color: "var(--ink-2)" }}>
                Te enviaremos un enlace de restablecimiento a tu correo registrado.
              </p>
              <input
                type="email"
                required
                className="input"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
              <button
                type="submit"
                className="btn btn-primary"
                disabled={loading}
                style={{ width: "100%", height: 42 }}
              >
                Enviar enlace de recuperación
              </button>
            </form>
          ) : null}

          {/* Acceso rápido por Rol (Matriz 2.2) */}
          <div style={{ marginTop: 22, paddingTop: 18, borderTop: "1px solid var(--line)" }}>
            <div
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                marginBottom: 10,
              }}
            >
              <span
                style={{
                  fontSize: 11,
                  fontWeight: 700,
                  textTransform: "uppercase",
                  letterSpacing: "0.06em",
                  color: "var(--muted)",
                }}
              >
                Acceso rápido por Rol (Matriz 2.2)
              </span>
              <span className="pill pill-brand" style={{ fontSize: 10.5 }}>
                {supabaseReady ? "Supabase" : "1 clic"}
              </span>
            </div>

            <div className="role-demo-grid">
              {demoProfiles.map((u) => {
                if (!u) return null;
                return (
                  <button
                    key={u.id}
                    type="button"
                    id={`demo-login-${u.id}`}
                    onClick={() => loginAsDemoUser(u.id)}
                    className="role-demo-btn"
                  >
                    <span
                      className="avatar"
                      style={{ background: u.avatarColor, width: 30, height: 30 }}
                    >
                      {u.initials}
                    </span>
                    <span style={{ minWidth: 0 }}>
                      <span
                        style={{
                          display: "block",
                          fontSize: 12.5,
                          fontWeight: 700,
                          color: "var(--ink)",
                          whiteSpace: "nowrap",
                          overflow: "hidden",
                          textOverflow: "ellipsis",
                        }}
                      >
                        {u.fullName}
                      </span>
                      <span
                        style={{
                          display: "block",
                          fontSize: 11,
                          color: "var(--muted)",
                          whiteSpace: "nowrap",
                          overflow: "hidden",
                          textOverflow: "ellipsis",
                        }}
                      >
                        {ROLE_MATRIX[u.role].label}
                      </span>
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
