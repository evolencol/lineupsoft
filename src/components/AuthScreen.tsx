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
  Palette,
  ShieldCheck,
  Sun,
  UserPlus,
} from "lucide-react";
import { useLineUp } from "@/context/LineUpContext";
import { AppRole, ROLE_MATRIX, SpaceSlug } from "@/types/lineup";
import { createClient } from "@/lib/supabase/client";
import { WallPreset } from "./LiquidGlassFX";

export function AuthScreen() {
  const {
    users,
    spaces,
    loginWithCredentials,
    registerAccount,
    loginAsDemoUser,
    theme,
    toggleTheme,
    wall,
    setWall,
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
      await new Promise((r) => setTimeout(r, 350));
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
    <div className="auth-layout">
      {/* Tarjeta izquierda Liquid Glass */}
      <section className="auth-showcase glass">
        <div>
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              gap: 10,
              marginBottom: 28,
            }}
          >
            <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
              <div className="brand-logo" style={{ width: 42, height: 42, fontSize: 15 }}>
                LU
              </div>
              <div>
                <div
                  style={{
                    fontWeight: 800,
                    fontSize: 16,
                    letterSpacing: "-0.02em",
                  }}
                >
                  LINE UP ENTRETENIMIENTO S.A.S.
                </div>
                <div style={{ fontSize: 12, color: "var(--text-3)" }}>
                  Work OS · Gestión Colaborativa de Eventos & Pagos
                </div>
              </div>
            </div>

            <div style={{ display: "flex", gap: 6 }}>
              <button
                type="button"
                className="icon-btn"
                onClick={() => {
                  const order: WallPreset[] = ["ash", "aurora", "tide", "ember"];
                  const next = order[(order.indexOf(wall) + 1) % order.length];
                  setWall(next);
                }}
                title="Cambiar atmósfera de fondo"
              >
                <Palette size={15} />
              </button>
              <button
                type="button"
                onClick={toggleTheme}
                className="icon-btn"
                id="auth-theme-toggle"
                title={theme === "dark" ? "Modo claro" : "Modo oscuro"}
              >
                {theme === "dark" ? <Sun size={15} /> : <Moon size={15} />}
              </button>
            </div>
          </div>

          <h1
            style={{
              fontFamily: "var(--font-display)",
              fontSize: "clamp(28px, 3vw, 40px)",
              fontWeight: 750,
              lineHeight: 1.08,
              letterSpacing: "-0.03em",
              marginBottom: 14,
            }}
          >
            Cada evento, presupuesto, proveedor y soporte en un solo espacio cristalino.
          </h1>
          <p
            style={{
              fontSize: 14.5,
              color: "var(--text-2)",
              maxWidth: 540,
              lineHeight: 1.55,
              marginBottom: 24,
            }}
          >
            Diseñado para Dirección, Producción, Contabilidad, Comercial y Mercadeo de Line Up
            Entretenimiento — combinando agilidad tipo Monday/ClickUp, control financiero en COP y
            validación tributaria automática.
          </p>

          <div style={{ display: "grid", gap: 11, maxWidth: 540 }}>
            {[
              "Jerarquía completa de 7 niveles y código automático EVT-2026-NNN.",
              "Vistas Lista, Tablero Kanban Drag & Drop, Hoja Excel, Calendario y Gantt.",
              "Bloqueo obligatorio de pagos sin los 5 soportes (RUT, Bancaria, Factura, Contrato y PILA).",
              "Control de sobrecostos por Gerencia, Cronómetro en Dynamic Island y Copiloto IA.",
            ].map((item, idx) => (
              <div
                key={idx}
                style={{
                  display: "flex",
                  alignItems: "flex-start",
                  gap: 10,
                  fontSize: 13.5,
                  color: "var(--text-2)",
                }}
              >
                <CheckCircle2
                  size={17}
                  style={{ color: "var(--green)", flexShrink: 0, marginTop: 2 }}
                />
                <span>{item}</span>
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
            gap: 12,
            paddingTop: 16,
            borderTop: "1px solid var(--sep)",
            fontSize: 12,
            color: "var(--text-3)",
          }}
        >
          <span style={{ display: "inline-flex", alignItems: "center", gap: 6 }}>
            <ShieldCheck size={15} style={{ color: "var(--green)" }} />
            Ley 1581 Habeas Data · GMT-5 Colombia · COP
          </span>
          <span>
            {supabaseReady
              ? "Supabase Auth Conectado"
              : "Liquid Glass Preview · Supabase SQL Listo"}
          </span>
        </div>
      </section>

      {/* Tarjeta derecha Formulario Glass */}
      <section className="auth-form-side">
        <div className="auth-card glass glass--thick">
          <div
            className="seg"
            style={{ width: "100%", marginBottom: 20 }}
          >
            <button
              type="button"
              id="tab-auth-login"
              onClick={() => {
                setMode("login");
                setFeedback(null);
              }}
              className={`seg-btn ${mode === "login" ? "active" : ""}`}
            >
              <Lock size={12} style={{ marginRight: 5 }} /> Iniciar sesión
            </button>
            <button
              type="button"
              id="tab-auth-register"
              onClick={() => {
                setMode("register");
                setFeedback(null);
              }}
              className={`seg-btn ${mode === "register" ? "active" : ""}`}
            >
              <UserPlus size={12} style={{ marginRight: 5 }} /> Crear cuenta
            </button>
            <button
              type="button"
              id="tab-auth-recover"
              onClick={() => {
                setMode("recover");
                setFeedback(null);
              }}
              className={`seg-btn ${mode === "recover" ? "active" : ""}`}
            >
              <KeyRound size={12} style={{ marginRight: 5 }} /> Recuperar
            </button>
          </div>

          {feedback ? (
            <div
              style={{
                padding: "10px 13px",
                borderRadius: "var(--r-sm)",
                marginBottom: 14,
                fontSize: 12.5,
                fontWeight: 550,
                background:
                  feedback.type === "error"
                    ? "var(--danger-soft)"
                    : "var(--green-soft)",
                color:
                  feedback.type === "error" ? "var(--danger)" : "var(--green)",
              }}
            >
              {feedback.message}
            </div>
          ) : null}

          {mode === "login" ? (
            <form onSubmit={handleLoginSubmit} style={{ display: "grid", gap: 13 }}>
              <div>
                <label className="field-label" htmlFor="login-email">
                  Correo electrónico corporativo
                </label>
                <div style={{ position: "relative" }}>
                  <Mail
                    size={15}
                    style={{
                      position: "absolute",
                      left: 12,
                      top: "50%",
                      transform: "translateY(-50%)",
                      color: "var(--text-3)",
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
                    placeholder="nombre@lineupentertainment.co"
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
                    placeholder="••••••••"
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
                      color: "var(--text-3)",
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
                {loading ? "Verificando credenciales..." : "Ingresar al Workspace Line Up"}
              </button>
            </form>
          ) : null}

          {mode === "register" ? (
            <form onSubmit={handleRegisterSubmit} style={{ display: "grid", gap: 11 }}>
              <div>
                <label className="field-label" htmlFor="reg-fullname">
                  Nombre y apellido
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

              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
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
                    placeholder="usuario@lineup.co"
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

              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
                <div>
                  <label className="field-label" htmlFor="reg-department">
                    Área / Espacio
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
                  Cargo en Line Up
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
                  color: "var(--text-2)",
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
                  Autorizo el tratamiento de datos personales conforme a la Ley 1581 de 2012
                  (Habeas Data Colombia) para uso interno de Line Up Entretenimiento S.A.S.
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
              <p style={{ fontSize: 13, color: "var(--text-2)" }}>
                Ingresa tu correo registrado para recibir el enlace seguro de recuperación.
              </p>
              <div>
                <label className="field-label" htmlFor="recover-email">
                  Correo corporativo
                </label>
                <input
                  id="recover-email"
                  type="email"
                  required
                  className="input"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
              </div>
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

          <div
            style={{
              marginTop: 22,
              paddingTop: 18,
              borderTop: "1px solid var(--sep)",
            }}
          >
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
                  color: "var(--text-3)",
                }}
              >
                Acceso rápido por Rol (Matriz 2.2)
              </span>
              <span className="pill pill-blue" style={{ fontSize: 10.5 }}>
                1 clic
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
                      style={{
                        background: u.avatarColor,
                        width: 29,
                        height: 29,
                      }}
                    >
                      {u.initials}
                    </span>
                    <span style={{ minWidth: 0 }}>
                      <span
                        style={{
                          display: "block",
                          fontSize: 12.5,
                          fontWeight: 700,
                          color: "var(--text)",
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
                          color: "var(--text-3)",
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
        </div>
      </section>
    </div>
  );
}
