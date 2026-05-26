"use client";

import Link from "next/link";
import type { ReactNode } from "react";
import { motion } from "framer-motion";
import {
  AlertTriangle,
  ArrowRight,
  BarChart3,
  Bell,
  Building2,
  CheckCircle2,
  ClipboardCheck,
  FileText,
  Layers3,
  LineChart,
  PackageCheck,
  ShieldCheck,
  Sparkles,
  Table2,
  Users,
  WalletCards,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { LinkButton } from "@/components/ui/button";

const problems = [
  "Documentos incompletos",
  "Fechas mal controladas",
  "Presupuestos desactualizados",
  "Precios de materiales mal calculados",
  "Cotizaciones dispersas",
  "Pliegos revisados manualmente",
  "Falta de historial de costos",
  "APUs mal organizados",
  "Errores en propuestas económicas",
];

const modules = [
  ["Licitaciones inteligentes", FileText],
  ["Presupuestos de obra", Table2],
  ["Precios de materiales", PackageCheck],
  ["APUs", Layers3],
  ["Proveedores", Users],
  ["Cotizaciones", WalletCards],
  ["Documentos", ClipboardCheck],
  ["Reportes", BarChart3],
  ["Alertas", Bell],
];

const plans = [
  ["Básico", "BOB 149", "Control inicial para equipos pequeños.", ["2 usuarios", "5 presupuestos/mes", "3 licitaciones/mes", "Excel básico"]],
  [
    "Profesional",
    "BOB 449",
    "Operación completa para constructoras activas.",
    ["10 usuarios", "Presupuestos ilimitados", "APUs completos", "PDF y Excel"],
  ],
  ["Empresa", "A medida", "Roles avanzados, multiempresa y reportes gerenciales.", ["Usuarios configurables", "Licitaciones ilimitadas", "API preparada", "Soporte prioritario"]],
];

export function LandingPage() {
  return (
    <main className="blueprint-grid min-h-screen overflow-hidden">
      <nav className="fixed inset-x-0 top-0 z-50 border-b border-white/10 bg-[#070907]/80 backdrop-blur-xl">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-4 sm:px-6 lg:px-8">
          <Link href="/" className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-cyan-300 text-zinc-950">
              <Building2 className="h-5 w-5" />
            </div>
            <div>
              <p className="font-semibold text-white">LicitaPro Obras</p>
              <p className="text-xs text-zinc-500">ConstructorIA Bolivia</p>
            </div>
          </Link>
          <div className="hidden items-center gap-6 text-sm text-zinc-400 md:flex">
            <Link href="/caracteristicas" className="hover:text-white">Características</Link>
            <Link href="/precios" className="hover:text-white">Planes</Link>
            <Link href="/contacto" className="hover:text-white">Contacto</Link>
          </div>
          <div className="flex items-center gap-2">
            <LinkButton href="/login" variant="ghost">Login</LinkButton>
            <LinkButton href="/registro" className="hidden sm:inline-flex">Solicitar acceso</LinkButton>
          </div>
        </div>
      </nav>

      <section className="relative mx-auto flex min-h-[88svh] max-w-7xl items-center px-4 pb-16 pt-28 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.65 }}
          className="relative z-10 max-w-3xl"
        >
          <Badge tone="cyan" className="mb-6">
            <Sparkles className="mr-2 h-3.5 w-3.5" />
            SaaS para costos, propuestas y control documental
          </Badge>
          <h1 className="text-balance text-5xl font-semibold leading-[1.02] text-white sm:text-6xl lg:text-7xl">
            Presupuesta, analiza licitaciones y controla tus costos de obra con inteligencia.
          </h1>
          <p className="mt-6 max-w-2xl text-lg leading-8 text-zinc-300">
            Una plataforma para constructoras, arquitectos y contratistas que necesitan preparar propuestas más rápidas, ordenadas y rentables.
          </p>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <LinkButton href="/registro">
              Solicitar demo
              <ArrowRight className="h-4 w-4" />
            </LinkButton>
            <LinkButton href="/precios" variant="secondary">Ver planes</LinkButton>
          </div>
        </motion.div>

        <motion.div
          aria-hidden
          initial={{ opacity: 0, scale: 0.96, x: 60 }}
          animate={{ opacity: 1, scale: 1, x: 0 }}
          transition={{ duration: 0.8, delay: 0.15 }}
          className="pointer-events-none absolute right-[-70px] top-28 hidden w-[580px] rotate-[-2deg] lg:block"
        >
          <div className="glass-panel rounded-lg p-4">
            <div className="mb-4 flex items-center justify-between">
              <div>
                <p className="text-xs uppercase tracking-[0.14em] text-cyan-200">Dashboard operativo</p>
                <p className="mt-1 text-xl font-semibold text-white">Propuesta LIC-EDU-2026</p>
              </div>
              <Badge tone="green">En preparación</Badge>
            </div>
            <div className="grid grid-cols-2 gap-3">
              {[
                ["Licitaciones analizadas", "24", "cyan"],
                ["Presupuestos creados", "118", "green"],
                ["Documentos controlados", "492", "amber"],
                ["Precios actualizados", "1.2k", "cyan"],
              ].map(([label, value, tone]) => (
                <div key={label} className="rounded-lg border border-white/10 bg-white/[0.04] p-4">
                  <p className="text-xs text-zinc-500">{label}</p>
                  <p className="mt-2 text-3xl font-semibold text-white">{value}</p>
                  <div className={`mt-3 h-1.5 rounded-full ${tone === "green" ? "bg-emerald-300" : tone === "amber" ? "bg-amber-300" : "bg-cyan-300"}`} />
                </div>
              ))}
            </div>
            <div className="mt-4 rounded-lg border border-white/10 bg-black/25 p-4">
              <div className="mb-3 flex items-center justify-between text-sm">
                <span className="text-zinc-300">Matriz de cumplimiento</span>
                <span className="text-cyan-200">72%</span>
              </div>
              <div className="space-y-2">
                {["Garantía", "Experiencia", "APUs", "Formulario B-1"].map((item, index) => (
                  <div key={item} className="flex items-center gap-3 text-sm text-zinc-300">
                    <span className={`h-2 w-2 rounded-full ${index < 2 ? "bg-emerald-300" : "bg-amber-300"}`} />
                    <span>{item}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </motion.div>
      </section>

      <section className="border-y border-white/10 bg-black/25 py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid gap-4 md:grid-cols-3">
            {["Licitaciones", "Presupuestos", "Costos"].map((label, index) => (
              <Card key={label}>
                <p className="text-sm text-zinc-400">{label}</p>
                <p className="mt-3 text-3xl font-semibold text-white">{["IA estructurada", "Capítulos e ítems", "Precios auditables"][index]}</p>
              </Card>
            ))}
          </div>
        </div>
      </section>

      <Section eyebrow="Problema" title="Las propuestas se pierden cuando la información vive dispersa.">
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {problems.map((problem) => (
            <div key={problem} className="flex items-center gap-3 rounded-lg border border-white/10 bg-white/[0.04] p-4">
              <AlertTriangle className="h-4 w-4 text-amber-200" />
              <span className="text-sm text-zinc-300">{problem}</span>
            </div>
          ))}
        </div>
      </Section>

      <Section eyebrow="Solución" title="Un flujo conectado desde el pliego hasta el reporte final.">
        <div className="grid gap-4 lg:grid-cols-3">
          {[
            ["Analiza pliegos", "Extrae fechas, requisitos, riesgos, formularios y criterios de evaluación con JSON estructurado."],
            ["Calcula costos", "Crea presupuestos por capítulos, APUs, materiales propios, cotizaciones y proveedores."],
            ["Exporta con control", "Genera Excel, PDF, checklist documental, matriz de cumplimiento y reportes ejecutivos."],
          ].map(([title, copy]) => (
            <Card key={title}>
              <CheckCircle2 className="h-5 w-5 text-emerald-200" />
              <h3 className="mt-4 text-xl font-semibold text-white">{title}</h3>
              <p className="mt-3 text-sm leading-6 text-zinc-400">{copy}</p>
            </Card>
          ))}
        </div>
      </Section>

      <Section eyebrow="Módulos" title="La operación completa para licitaciones y presupuestos de obra.">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {modules.map(([label, Icon]) => (
            <Card key={label as string} className="group transition hover:border-cyan-300/35 hover:bg-white/[0.07]">
              <Icon className="h-5 w-5 text-cyan-200" />
              <h3 className="mt-4 font-semibold text-white">{label as string}</h3>
            </Card>
          ))}
        </div>
      </Section>

      <Section eyebrow="Beneficios" title="Menos riesgo documental, mayor control económico.">
        <div className="grid gap-4 md:grid-cols-2">
          {[
            "Menos errores y más rapidez al preparar propuestas.",
            "Presupuestos profesionales con APUs y totales automáticos.",
            "Historial de precios y comparación de proveedores.",
            "Alertas para documentos, licitaciones y membresías.",
          ].map((benefit) => (
            <div key={benefit} className="flex gap-4 rounded-lg border border-white/10 bg-white/[0.04] p-5">
              <ShieldCheck className="mt-1 h-5 w-5 text-emerald-200" />
              <p className="text-zinc-300">{benefit}</p>
            </div>
          ))}
        </div>
      </Section>

      <Section eyebrow="Planes" title="Membresías editables desde el panel SUPER_ADMIN.">
        <div className="grid gap-4 lg:grid-cols-3">
          {plans.map(([name, price, description, features]) => (
            <Card key={name as string} className={name === "Profesional" ? "border-cyan-300/35" : ""}>
              <p className="text-sm text-zinc-400">{name as string}</p>
              <p className="mt-3 text-3xl font-semibold text-white">{price as string}</p>
              <p className="mt-3 text-sm leading-6 text-zinc-400">{description as string}</p>
              <ul className="mt-5 space-y-2">
                {(features as string[]).map((feature) => (
                  <li key={feature} className="flex items-center gap-2 text-sm text-zinc-300">
                    <CheckCircle2 className="h-4 w-4 text-emerald-200" />
                    {feature}
                  </li>
                ))}
              </ul>
            </Card>
          ))}
        </div>
      </Section>

      <Section eyebrow="FAQ" title="Preguntas frecuentes antes de presentar una propuesta.">
        <div className="grid gap-3 md:grid-cols-2">
          {[
            ["¿Los precios son exactos?", "No. Son referenciales y deben validarse con proveedores antes de presentar una propuesta final."],
            ["¿Puedo cargar mis propios precios?", "Sí. Cada empresa maneja precios propios, referenciales y cotizados."],
            ["¿El sistema reemplaza al presupuestista?", "No. Ordena información, calcula y alerta; la revisión profesional sigue siendo necesaria."],
            ["¿Puedo exportar a Excel?", "Sí. El MVP exporta presupuestos y reportes básicos a Excel y PDF."],
            ["¿Puedo analizar pliegos?", "Sí. Con OpenAI configurado usa IA; sin API key genera análisis demo para probar el flujo."],
            ["¿Qué pasa si mi PDF está escaneado?", "El sistema deja preparado el manejo para OCR futuro y marca el caso como texto insuficiente."],
            ["¿Puedo tener varios usuarios?", "Sí. Los límites dependen del plan y el SUPER_ADMIN puede editarlos."],
          ].map(([question, answer]) => (
            <Card key={question}>
              <h3 className="font-semibold text-white">{question}</h3>
              <p className="mt-2 text-sm leading-6 text-zinc-400">{answer}</p>
            </Card>
          ))}
        </div>
      </Section>

      <section className="px-4 py-20 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-5xl rounded-lg border border-cyan-300/20 bg-cyan-300/10 p-8 text-center sm:p-12">
          <LineChart className="mx-auto h-8 w-8 text-cyan-100" />
          <h2 className="mt-5 text-3xl font-semibold text-white">
            Empieza a controlar tus licitaciones, presupuestos y costos de obra desde un solo lugar.
          </h2>
          <div className="mt-8">
            <LinkButton href="/registro">
              Solicitar acceso
              <ArrowRight className="h-4 w-4" />
            </LinkButton>
          </div>
        </div>
      </section>
    </main>
  );
}

function Section({ eyebrow, title, children }: { eyebrow: string; title: string; children: ReactNode }) {
  return (
    <section className="px-4 py-20 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl">
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-cyan-200">{eyebrow}</p>
        <h2 className="mt-3 max-w-3xl text-3xl font-semibold text-white sm:text-4xl">{title}</h2>
        <div className="mt-8">{children}</div>
      </div>
    </section>
  );
}
