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
    toggleTheme,
    supabaseReady,
  } = useLineUp();

  const [mode, setMode] = useState<"login" | "register" | "recover">("login");
  const [email, setEmail] = useState("administrativo@lineupentertainment.co");
  const [password, setPassword] = useState("LineUp2026*");
  const [showPassword, setShowPassword] = useState(false);

  // Registro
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
      await new Promise((r) => setTimeout(r, 400));
      setLoading(false);
    }
    setFeedback({
      type: "success",
      message: `Enviamos instrucciones de restablecimiento a ${email.trim()}. (En el preview puedes ingresar con la clave corporativa LineUp2026*)`,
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
      {/* Columna Izquierda: Contexto corporativo Line Up Entretenimiento */}
      <section className="auth-showcase">
        <div>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 34 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
              <div className="brand-logo" style={{ width: 40, height: 40, fontSize: 15 }}>
                LU
              </div>
              <div>
                <div style={{ fontWeight: 800, fontSize: 17, letterSpacing: "-0.02em", color: "#fff" }}>
                  LINE UP ENTRETENIMIENTO S.A.S.
                </div>
                <div style={{ fontSize: 12, color: "hsl(215, 16%, 70%)" }}>
                  Work OS · Gestión Integral de Eventos, Operaciones y Pagos
                </div>
              </div>
            </div>
            <button
              type="button"
              onClick={toggleTheme}
              className="btn btn-sm"
              style={{
                background: "rgba(255,255,255,0.1)",
                color: "#fff",
                border: "1px solid rgba(255,255,255,0.16)",
              }}
              id="auth-theme-toggle"
            >
              {theme === "light" ? <Moon size={14} /> : <Sun size={14} />}
              {theme === "light" ? "Oscuro" : "Claro"}
            </button>
          </div>

          <h1
            style={{
              fontSize: "clamp(26px, 3vw, 36px)",
              fontWeight: 800,
              lineHeight: 1.16,
              letterSpacing: "-0.03em",
              marginBottom: 16,
              color: "#ffffff",
            }}
          >
            Cada evento, presupuesto, proveedor y soporte tributario en un solo lugar.
          </h1>
          <p
            style={{
              fontSize: 14.5,
              color: "hsl(214, 18%, 76%)",
              maxWidth: 540,
              lineHeight: 1.6,
              marginBottom: 28,
            }}
          >
            Plataforma colaborativa diseñada a medida para centralizar Dirección, Producción,
            Contabilidad, Comercial y Mercadeo — con tableros estilo Monday/ClickUp, control en
            pesos colombianos (COP) y validación automática de pagos DIAN.
          </p>

          <div style={{ display: "grid", gap: 12, maxWidth: 540 }}>
            {[
              "Jerarquía de 7 niveles: Espacios, Carpetas, Eventos (EVT-2026-NNN), Etapas, Tareas y Subtareas.",
              "Vistas sincronizadas: Lista agrupable, Tablero Kanban Drag & Drop, Hoja tipo Excel, Calendario y Mi Trabajo.",
              "Bloqueo automático de pagos sin RUT, Certificación Bancaria, Factura/Cuenta de Cobro, Contrato y Planilla PILA.",
              "Control financiero COP con autorización de sobrecostos por Gerencia y exportación compatible con Alegra ERP.",
            ].map((item, idx) => (
              <div
                key={idx}
                style={{
                  display: "flex",
                  alignItems: "flex-start",
                  gap: 10,
                  fontSize: 13.5,
                  color: "hsl(210, 22%, 88%)",
                }}
              >
                <CheckCircle2
                  size={17}
                  style={{ color: "hsl(168, 76%, 48%)", flexShrink: 0, marginTop: 2 }}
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
            paddingTop: 18,
            borderTop: "1px solid rgba(255,255,255,0.1)",
            fontSize: 12,
            color: "hsl(215, 16%, 68%)",
          }}
        >
          <span style={{ display: "inline-flex", alignItems: "center", gap: 6 }}>
            <ShieldCheck size={15} style={{ color: "hsl(168, 76%, 48%)" }} />
            Cumplimiento Ley 1581 Habeas Data · Zona GMT-5 Colombia · Moneda COP
          </span>
          <span>
            {supabaseReady
              ? "Supabase Auth Conectado"
              : "Preview Activo · Esquema SQL Supabase Listo"}
          </span>
        </div>
      </section>

      {/* Columna Derecha: Formulario de Autenticación + Acceso Rápido por Rol */}
      <section className="auth-form-side">
        <div className="auth-card">
          <div
            style={{
              display: "flex",
              gap: 6,
              padding: 4,
              background: "var(--bg-surface-subtle)",
              borderRadius: "var(--radius-sm)",
              marginBottom: 20,
            }}
          >
            <button
              type="button"
              id="tab-auth-login"
              onClick={() => {
                setMode("login");
                setFeedback(null);
              }}
              className="btn btn-sm"
              style={{
                flex: 1,
                background: mode === "login" ? "var(--bg-surface)" : "transparent",
                boxShadow: mode === "login" ? "var(--shadow-xs)" : "none",
              }}
            >
              <Lock size={13} /> Iniciar sesión
            </button>
            <button
              type="button"
              id="tab-auth-register"
              onClick={() => {
                setMode("register");
                setFeedback(null);
              }}
              className="btn btn-sm"
              style={{
                flex: 1,
                background: mode === "register" ? "var(--bg-surface)" : "transparent",
                boxShadow: mode === "register" ? "var(--shadow-xs)" : "none",
              }}
            >
              <UserPlus size={13} /> Crear cuenta
            </button>
            <button
              type="button"
              id="tab-auth-recover"
              onClick={() => {
                setMode("recover");
                setFeedback(null);
              }}
              className="btn btn-sm"
              style={{
                flex: 1,
                background: mode === "recover" ? "var(--bg-surface)" : "transparent",
                boxShadow: mode === "recover" ? "var(--shadow-xs)" : "none",
              }}
            >
              <KeyRound size={13} /> Recuperar
            </button>
          </div>

          {feedback ? (
            <div
              style={{
                padding: "10px 12px",
                borderRadius: "var(--radius-sm)",
                marginBottom: 14,
                fontSize: 12.5,
                fontWeight: 500,
                background:
                  feedback.type === "error"
                    ? "var(--accent-coral-soft)"
                    : "var(--accent-emerald-soft)",
                color:
                  feedback.type === "error"
                    ? "var(--accent-coral)"
                    : "var(--accent-emerald)",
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
                      left: 11,
                      top: "50%",
                      transform: "translateY(-50%)",
                      color: "var(--text-muted)",
                    }}
                  />
                  <input
                    id="login-email"
                    type="email"
                    required
                    className="input"
                    style={{ paddingLeft: 34 }}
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
                    style={{ paddingRight: 36 }}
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
                      right: 10,
                      top: "50%",
                      transform: "translateY(-50%)",
                      color: "var(--text-muted)",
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
                style={{ width: "100%", padding: "10px 14px", marginTop: 4 }}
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
                  color: "var(--text-secondary)",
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
                style={{ width: "100%", padding: "10px 14px" }}
              >
                {loading ? "Creando cuenta..." : "Crear cuenta e ingresar"}
              </button>
            </form>
          ) : null}

          {mode === "recover" ? (
            <form onSubmit={handleRecoverSubmit} style={{ display: "grid", gap: 12 }}>
              <p style={{ fontSize: 13, color: "var(--text-secondary)" }}>
                Ingresa tu correo registrado para recibir el enlace seguro de recuperación de
                acceso.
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
                style={{ width: "100%", padding: "10px 14px" }}
              >
                Enviar enlace de recuperación
              </button>
            </form>
          ) : null}

          {/* Selector rápido de Roles para validar la Matriz de Permisos 2.2 */}
          <div
            style={{
              marginTop: 22,
              paddingTop: 18,
              borderTop: "1px solid var(--border-subtle)",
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
                  fontSize: 11.5,
                  fontWeight: 700,
                  textTransform: "uppercase",
                  letterSpacing: "0.04em",
                  color: "var(--text-secondary)",
                }}
              >
                Acceso rápido por Rol (Prueba Matriz 2.2)
              </span>
              <span className="pill pill-brand" style={{ fontSize: 10.5 }}>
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
                        border: "none",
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
                          color: "var(--text-primary)",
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
                          color: "var(--text-secondary)",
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
