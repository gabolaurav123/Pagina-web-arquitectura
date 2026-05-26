import bcrypt from "bcryptjs";
import {
  AiStatus,
  BudgetStatus,
  ChecklistState,
  ComplianceRisk,
  MaterialStatus,
  PrismaClient,
  QuoteStatus,
  RequirementState,
  Role,
  SubscriptionStatus,
  TenderStatus,
} from "@prisma/client";

const prisma = new PrismaClient();

const now = new Date();
const addDays = (days: number) => new Date(now.getTime() + days * 24 * 60 * 60 * 1000);

const workCategories = [
  "Obras preliminares",
  "Movimiento de tierras",
  "Fundaciones",
  "Hormigón",
  "Mampostería",
  "Revoques",
  "Pisos",
  "Cubiertas",
  "Cielos falsos",
  "Carpintería",
  "Instalación sanitaria",
  "Instalación eléctrica",
  "Pintura",
  "Limpieza final",
];

const materialRows = [
  ["Cemento IP-30", "Cemento", "bolsa", 58],
  ["Arena fina", "Áridos", "m3", 145],
  ["Grava", "Áridos", "m3", 155],
  ["Fierro 6 mm", "Fierro/acero", "barra", 22],
  ["Fierro 8 mm", "Fierro/acero", "barra", 34],
  ["Fierro 12 mm", "Fierro/acero", "barra", 78],
  ["Ladrillo 6H", "Ladrillos", "unidad", 1.55],
  ["Calamina galvanizada", "Cubiertas", "m2", 63],
  ["Pintura látex", "Pinturas", "galón", 115],
  ["Tubería PVC 2”", "Tuberías", "metro", 19],
  ["Cable N°12", "Eléctricos", "metro", 5.4],
  ["Cerámica", "Cerámicos", "m2", 72],
  ["Yeso", "Herramientas", "bolsa", 38],
  ["Puerta madera", "Puertas", "unidad", 680],
  ["Vidrio", "Vidrios", "m2", 95],
  ["Mano de obra albañil", "Mano de obra", "jornal", 180],
  ["Mano de obra ayudante", "Mano de obra", "jornal", 130],
  ["Hormigón premezclado", "Hormigón", "m3", 610],
  ["Madera de encofrado", "Maderas", "p2", 8.5],
  ["Clavos", "Herramientas", "kg", 18],
] as const;

async function findOrCreatePlan(name: string, data: Parameters<typeof prisma.membershipPlan.create>[0]["data"]) {
  return prisma.membershipPlan.upsert({
    where: { name },
    update: data,
    create: data,
  });
}

async function createAudit(userId: string | undefined, companyId: string | undefined, action: string, entity: string, entityId?: string) {
  await prisma.auditLog.create({
    data: {
      userId,
      companyId,
      action,
      entity,
      entityId,
      metadata: { seed: true },
    },
  });
}

async function ensureMaterial(companyId: string | null, name: string, category: string, unit: string, price: number, supplierId?: string) {
  const existing = await prisma.material.findFirst({
    where: { companyId, name, city: "Santa Cruz" },
  });

  if (existing) {
    return prisma.material.update({
      where: { id: existing.id },
      data: {
        category,
        unit,
        referencePrice: price,
        companyPrice: companyId ? price * 0.97 : null,
        supplierPrice: supplierId ? price * 0.95 : null,
        supplierId,
        updatedPriceAt: now,
        source: companyId ? "Seed empresa demo" : "Seed referencial Bolivia",
        status: MaterialStatus.REFERENCIAL,
        confidence: 78,
      },
    });
  }

  const material = await prisma.material.create({
    data: {
      companyId,
      name,
      category,
      unit,
      city: "Santa Cruz",
      department: "Santa Cruz",
      referencePrice: price,
      companyPrice: companyId ? price * 0.97 : null,
      supplierPrice: supplierId ? price * 0.95 : null,
      supplierId,
      currency: "BOB",
      updatedPriceAt: now,
      source: companyId ? "Seed empresa demo" : "Seed referencial Bolivia",
      observations: "Precio referencial para pruebas. Validar con proveedores antes de presentar propuesta.",
      status: MaterialStatus.REFERENCIAL,
      variationPct: 0,
      confidence: 78,
      histories: {
        create: [
          {
            price,
            currency: "BOB",
            source: "Seed inicial",
            city: "Santa Cruz",
            confidence: 78,
          },
        ],
      },
    },
  });

  return material;
}

async function main() {
  const adminUsername = process.env.ADMIN_USERNAME;
  const adminPassword = process.env.ADMIN_PASSWORD;

  if (!adminUsername || !adminPassword) {
    throw new Error("ADMIN_USERNAME y ADMIN_PASSWORD deben existir en .env para ejecutar el seed.");
  }

  const adminHash = await bcrypt.hash(adminPassword, 12);
  const demoHash = await bcrypt.hash(process.env.DEMO_OWNER_PASSWORD ?? "Demo123456", 12);

  const basicPlan = await findOrCreatePlan("Básico", {
    name: "Básico",
    description: "Para equipos pequeños que empiezan a ordenar licitaciones y presupuestos.",
    priceMonthly: 149,
    currency: "BOB",
    maxCompanies: 1,
    maxUsers: 2,
    maxBudgets: 5,
    maxTenders: 3,
    modules: {
      apus: false,
      suppliers: false,
      advancedReports: false,
      excelExport: true,
      pdfExport: false,
    },
    isActive: true,
  });

  const professionalPlan = await findOrCreatePlan("Profesional", {
    name: "Profesional",
    description: "Para constructoras y estudios que necesitan APUs, proveedores, cotizaciones y reportes.",
    priceMonthly: 449,
    currency: "BOB",
    maxCompanies: 1,
    maxUsers: 10,
    maxBudgets: null,
    maxTenders: 20,
    modules: {
      apus: true,
      suppliers: true,
      quotes: true,
      reports: true,
      alerts: true,
      excelExport: true,
      pdfExport: true,
    },
    isActive: true,
  });

  await findOrCreatePlan("Empresa", {
    name: "Empresa",
    description: "Para grupos con usuarios configurables, multisucursal y control documental avanzado.",
    priceMonthly: 1190,
    currency: "BOB",
    maxCompanies: null,
    maxUsers: null,
    maxBudgets: null,
    maxTenders: null,
    modules: {
      apus: true,
      suppliers: true,
      quotes: true,
      reports: true,
      alerts: true,
      apiReady: true,
      customization: true,
      excelExport: true,
      pdfExport: true,
    },
    isActive: true,
  });

  const admin = await prisma.user.upsert({
    where: { username: adminUsername },
    update: {
      passwordHash: adminHash,
      role: Role.SUPER_ADMIN,
      status: "ACTIVE",
      name: "Administrador Plataforma",
    },
    create: {
      username: adminUsername,
      name: "Administrador Plataforma",
      passwordHash: adminHash,
      role: Role.SUPER_ADMIN,
      status: "ACTIVE",
    },
  });

  const company = await prisma.company.upsert({
    where: { slug: "constructora-demo-bolivia" },
    update: {
      name: "Constructora Demo Bolivia",
      nit: "1020304050",
      city: "Santa Cruz",
      department: "Santa Cruz",
      phone: "+591 70000000",
      email: "contacto@demo.com",
      address: "Av. Cristo Redentor, Santa Cruz",
      isSuspended: false,
      createdById: admin.id,
    },
    create: {
      name: "Constructora Demo Bolivia",
      slug: "constructora-demo-bolivia",
      nit: "1020304050",
      city: "Santa Cruz",
      department: "Santa Cruz",
      phone: "+591 70000000",
      email: "contacto@demo.com",
      address: "Av. Cristo Redentor, Santa Cruz",
      createdById: admin.id,
    },
  });

  await prisma.subscription.upsert({
    where: { id: `sub-${company.id}` },
    update: {
      planId: professionalPlan.id,
      status: SubscriptionStatus.ACTIVE,
      startsAt: now,
      endsAt: addDays(365),
      trialEndsAt: addDays(14),
      notes: "Membresía demo activa por seed.",
    },
    create: {
      id: `sub-${company.id}`,
      companyId: company.id,
      planId: professionalPlan.id,
      status: SubscriptionStatus.ACTIVE,
      startsAt: now,
      endsAt: addDays(365),
      trialEndsAt: addDays(14),
      notes: "Membresía demo activa por seed.",
    },
  });

  const owner = await prisma.user.upsert({
    where: { email: "owner@demo.com" },
    update: {
      companyId: company.id,
      passwordHash: demoHash,
      role: Role.COMPANY_OWNER,
      status: "ACTIVE",
      name: "Owner Demo",
    },
    create: {
      email: "owner@demo.com",
      name: "Owner Demo",
      passwordHash: demoHash,
      role: Role.COMPANY_OWNER,
      status: "ACTIVE",
      companyId: company.id,
    },
  });

  const estimator = await prisma.user.upsert({
    where: { email: "estimador@demo.com" },
    update: {
      companyId: company.id,
      role: Role.ESTIMATOR,
      status: "ACTIVE",
      name: "Estimador Demo",
    },
    create: {
      email: "estimador@demo.com",
      name: "Estimador Demo",
      passwordHash: demoHash,
      role: Role.ESTIMATOR,
      status: "ACTIVE",
      companyId: company.id,
    },
  });

  const suppliers = await Promise.all(
    [
      ["Proveedor Cementos Bolivia", "Cemento", "Santa Cruz", "Roxana Pérez", "+591 76000001", "ventas@cementos.bo"],
      ["Ferretería Central", "Ferretería", "Santa Cruz", "Mario Vargas", "+591 76000002", "central@ferreteria.bo"],
      ["Materiales del Sur", "Materiales", "Tarija", "Carla Rojas", "+591 76000003", "sur@materiales.bo"],
    ].map(async ([name, category, city, contact, phone, email]) => {
      const existing = await prisma.supplier.findFirst({ where: { companyId: company.id, name } });
      if (existing) {
        return prisma.supplier.update({
          where: { id: existing.id },
          data: { category, city, contact, phone, email, rating: 4, deliveryTime: "2-4 días", paymentTerms: "Crédito 15 días" },
        });
      }

      return prisma.supplier.create({
        data: {
          companyId: company.id,
          name,
          category,
          city,
          contact,
          phone,
          email,
          nit: "1234567",
          rating: 4,
          deliveryTime: "2-4 días",
          paymentTerms: "Crédito 15 días",
          observations: "Proveedor demo para comparar cotizaciones.",
        },
      });
    }),
  );

  for (const [name, category, unit, price] of materialRows) {
    await ensureMaterial(null, name, category, unit, price);
    await ensureMaterial(company.id, name, category, unit, price, suppliers[0]?.id);
  }

  const projects = await Promise.all(
    [
      ["Construcción vivienda unifamiliar", "Familia Rivera", "Santa Cruz"],
      ["Remodelación de oficinas", "Grupo Empresarial Norte", "La Paz"],
      ["Batería de baños educativa", "Unidad Educativa Central", "Cochabamba"],
    ].map(async ([name, client, city]) => {
      const existing = await prisma.project.findFirst({ where: { companyId: company.id, name } });
      if (existing) return existing;
      return prisma.project.create({
        data: {
          companyId: company.id,
          createdById: owner.id,
          name,
          client,
          city,
          department: city,
          status: "Activo",
        },
      });
    }),
  );

  const tenders = await Promise.all(
    [
      ["Construcción de aulas educativas", "LIC-EDU-2026-001", "Gobierno Autónomo Municipal", TenderStatus.EN_ANALISIS, 845000],
      ["Mejoramiento de infraestructura municipal", "LIC-INF-2026-014", "Gobernación Departamental", TenderStatus.EN_PREPARACION, 1280000],
    ].map(async ([name, code, entity, status, amount]) => {
      const existing = await prisma.tender.findFirst({ where: { companyId: company.id, code: String(code) } });
      const data = {
        companyId: company.id,
        name: String(name),
        code: String(code),
        entity: String(entity),
        department: "Santa Cruz",
        city: "Santa Cruz",
        procurementType: "Licitación pública",
        object: String(name),
        referenceAmount: Number(amount),
        publishedAt: addDays(-5),
        submissionDeadline: addDays(18),
        openingDate: addDays(20),
        status: status as TenderStatus,
        responsibleId: owner.id,
        observations: "Pliego cargado para evaluación documental y económica.",
        interestLevel: 4,
        riskLevel: 2,
        participationProbability: 68,
      };
      if (existing) return prisma.tender.update({ where: { id: existing.id }, data });
      return prisma.tender.create({ data });
    }),
  );

  for (const tender of tenders) {
    await prisma.tenderAnalysis.upsert({
      where: { tenderId: tender.id },
      update: {
        status: AiStatus.FALLBACK,
        summary: "Análisis demo: la licitación requiere documentación legal vigente, experiencia específica, garantías y propuesta económica estructurada por ítems.",
        object: tender.object,
        entity: tender.entity,
        keyDates: [
          { label: "Presentación", date: tender.submissionDeadline },
          { label: "Apertura", date: tender.openingDate },
        ],
        risks: ["Revisar garantía de seriedad de propuesta", "Validar experiencia específica solicitada", "Confirmar formularios económicos"],
        recommendations: ["Asignar responsable documental", "Solicitar cotizaciones actualizadas", "Cerrar matriz de cumplimiento 72 horas antes"],
        rawJson: { source: "seed-demo" },
      },
      create: {
        tenderId: tender.id,
        provider: "demo",
        status: AiStatus.FALLBACK,
        summary: "Análisis demo: la licitación requiere documentación legal vigente, experiencia específica, garantías y propuesta económica estructurada por ítems.",
        object: tender.object,
        entity: tender.entity,
        keyDates: [
          { label: "Presentación", date: tender.submissionDeadline },
          { label: "Apertura", date: tender.openingDate },
        ],
        legalRequirements: ["NIT", "Matrícula de comercio", "Poder del representante legal"],
        administrativeRequirements: ["Formulario de presentación", "Garantía de seriedad", "Declaración jurada"],
        technicalRequirements: ["Experiencia específica", "Personal clave", "Equipo mínimo"],
        economicRequirements: ["Presupuesto detallado", "APUs", "Cronograma físico-financiero"],
        evaluationCriteria: ["Cumplimiento documental", "Experiencia", "Oferta económica"],
        risks: ["Revisar garantía de seriedad de propuesta", "Validar experiencia específica solicitada", "Confirmar formularios económicos"],
        recommendations: ["Asignar responsable documental", "Solicitar cotizaciones actualizadas", "Cerrar matriz de cumplimiento 72 horas antes"],
        rawJson: { source: "seed-demo" },
      },
    });

    const requirements = [
      ["Matrícula de comercio vigente", "legal", "Matrícula actualizada", ComplianceRisk.ALTO],
      ["Garantía de seriedad de propuesta", "administrativo", "Boleta o póliza", ComplianceRisk.CRITICO],
      ["Experiencia específica en obras educativas", "técnico", "Certificados de recepción definitiva", ComplianceRisk.ALTO],
      ["Presupuesto con APUs", "económico", "Planilla y análisis de precios unitarios", ComplianceRisk.MEDIO],
    ] as const;

    for (const [requirement, type, requiredDocument, risk] of requirements) {
      const existingReq = await prisma.complianceRequirement.findFirst({ where: { tenderId: tender.id, requirement } });
      if (!existingReq) {
        await prisma.complianceRequirement.create({
          data: {
            tenderId: tender.id,
            requirement,
            type,
            requiredDocument,
            responsible: "Equipo de propuesta",
            state: RequirementState.PENDIENTE,
            risk,
            dueDate: addDays(12),
            observation: "Generado por análisis demo.",
          },
        });
      }
    }

    for (const [category, title] of [
      ["Documentos legales", "Matrícula de comercio"],
      ["Garantías", "Garantía de seriedad"],
      ["Experiencia", "Certificados de experiencia"],
      ["Formularios", "Formularios administrativos y económicos"],
    ]) {
      const existingItem = await prisma.checklistItem.findFirst({ where: { tenderId: tender.id, category, title } });
      if (!existingItem) {
        await prisma.checklistItem.create({
          data: {
            tenderId: tender.id,
            category,
            title,
            description: "Ítem documental editable generado por el seed.",
            status: ChecklistState.PENDIENTE,
            responsible: "Owner Demo",
            dueDate: addDays(10),
          },
        });
      }
    }
  }

  const materialByName = async (name: string) =>
    prisma.material.findFirstOrThrow({ where: { companyId: company.id, name, city: "Santa Cruz" } });

  async function ensureApu(name: string, code: string, unit: string, category: string, lines: Array<[string, number, number]>) {
    const existing = await prisma.unitPriceAnalysis.findFirst({ where: { companyId: company.id, name } });
    const directCost = lines.reduce((sum, [, qty, price]) => sum + qty * price, 0);
    const finalUnitPrice = directCost * 1.1 * 1.12;
    const baseData = {
      companyId: company.id,
      name,
      code,
      unit,
      category,
      city: "Santa Cruz",
      performance: 1,
      description: `APU demo para ${name}.`,
      directCost,
      overheadPct: 10,
      profitPct: 12,
      finalUnitPrice,
      source: "Seed demo",
      observations: "Actualizar precios antes de presentar una propuesta final.",
      isTemplate: true,
    };

    const apu = existing
      ? await prisma.unitPriceAnalysis.update({ where: { id: existing.id }, data: baseData })
      : await prisma.unitPriceAnalysis.create({ data: baseData });

    await prisma.apuMaterial.deleteMany({ where: { apuId: apu.id } });
    await prisma.apuLabor.deleteMany({ where: { apuId: apu.id } });
    await prisma.apuEquipment.deleteMany({ where: { apuId: apu.id } });

    for (const [materialName, quantity, unitPrice] of lines) {
      const material = await materialByName(materialName).catch(() => null);
      await prisma.apuMaterial.create({
        data: {
          apuId: apu.id,
          materialId: material?.id,
          name: materialName,
          unit: material?.unit ?? "und",
          quantity,
          unitPrice,
          wastePct: 3,
          subtotal: quantity * unitPrice * 1.03,
        },
      });
    }

    await prisma.apuLabor.create({
      data: {
        apuId: apu.id,
        role: "Albañil + ayudante",
        unit: "jornal",
        performance: 1,
        wage: 310,
        factor: 0.35,
        subtotal: 108.5,
      },
    });

    return apu;
  }

  const apus = await Promise.all([
    ensureApu("Excavación manual", "APU-001", "m3", "Movimiento de tierras", [["Mano de obra ayudante", 0.8, 130]]),
    ensureApu("Hormigón simple", "APU-002", "m3", "Hormigón", [["Cemento IP-30", 7, 58], ["Arena fina", 0.55, 145], ["Grava", 0.8, 155]]),
    ensureApu("Muro de ladrillo 6H", "APU-003", "m2", "Mampostería", [["Ladrillo 6H", 32, 1.55], ["Cemento IP-30", 0.45, 58], ["Arena fina", 0.08, 145]]),
    ensureApu("Revoque interior", "APU-004", "m2", "Revoques", [["Cemento IP-30", 0.22, 58], ["Arena fina", 0.05, 145]]),
    ensureApu("Pintura látex interior", "APU-005", "m2", "Pintura", [["Pintura látex", 0.08, 115], ["Yeso", 0.05, 38]]),
  ]);

  async function ensureBudget(name: string, code: string, projectIndex: number, tenderIndex?: number) {
    const existing = await prisma.budget.findFirst({ where: { companyId: company.id, code } });
    const budgetData = {
      companyId: company.id,
      projectId: projects[projectIndex]?.id,
      tenderId: typeof tenderIndex === "number" ? tenders[tenderIndex]?.id : null,
      name,
      code,
      client: projects[projectIndex]?.client,
      city: projects[projectIndex]?.city,
      department: projects[projectIndex]?.department,
      date: now,
      currency: "BOB",
      status: BudgetStatus.EN_REVISION,
      responsibleId: estimator.id,
      description: "Presupuesto demo con capítulos e ítems calculados automáticamente.",
      observations: "Los precios son referenciales y deben validarse con proveedores.",
      overheadPct: 10,
      profitPct: 12,
      taxPct: 13,
      discount: 0,
    };

    const budget = existing
      ? await prisma.budget.update({ where: { id: existing.id }, data: budgetData })
      : await prisma.budget.create({ data: budgetData });

    await prisma.budgetItem.deleteMany({ where: { chapter: { budgetId: budget.id } } });
    await prisma.budgetChapter.deleteMany({ where: { budgetId: budget.id } });

    const chapterNames = ["Obras preliminares", "Movimiento de tierras", "Hormigón", "Mampostería", "Pintura"];
    let direct = 0;
    for (let index = 0; index < chapterNames.length; index += 1) {
      const chapter = await prisma.budgetChapter.create({
        data: { budgetId: budget.id, name: chapterNames[index], order: index + 1 },
      });
      const apu = apus[index] ?? apus[0];
      const quantity = [1, 45, 18, 120, 220][index] ?? 1;
      const unitPrice = Number(apu.finalUnitPrice);
      const total = quantity * unitPrice;
      direct += total;
      await prisma.budgetItem.create({
        data: {
          chapterId: chapter.id,
          apuId: apu.id,
          code: `ITEM-${index + 1}`,
          description: apu.name,
          unit: apu.unit,
          quantity,
          unitPrice,
          total,
          observations: "Ítem demo vinculado a APU.",
        },
      });
    }

    const overhead = direct * 0.1;
    const profit = direct * 0.12;
    const tax = (direct + overhead + profit) * 0.13;
    return prisma.budget.update({
      where: { id: budget.id },
      data: {
        directCostTotal: direct,
        overheadTotal: overhead,
        profitTotal: profit,
        taxTotal: tax,
        finalTotal: direct + overhead + profit + tax,
      },
    });
  }

  const budgets = await Promise.all([
    ensureBudget("Construcción vivienda unifamiliar", "PRES-2026-001", 0, 0),
    ensureBudget("Remodelación de oficinas", "PRES-2026-002", 1),
    ensureBudget("Batería de baños educativa", "PRES-2026-003", 2, 1),
  ]);

  for (const quoteData of [
    ["Cotización materiales obra gruesa", suppliers[0]?.id, budgets[0]?.id, [["Cemento IP-30", 220, 56], ["Fierro 12 mm", 80, 76], ["Arena fina", 24, 142]]],
    ["Cotización acabados interiores", suppliers[1]?.id, budgets[1]?.id, [["Pintura látex", 35, 112], ["Cerámica", 160, 70], ["Puerta madera", 12, 650]]],
  ] as const) {
    const [title, supplierId, budgetId, items] = quoteData;
    if (!supplierId) continue;
    const existing = await prisma.supplierQuote.findFirst({ where: { companyId: company.id, title } });
    const quote = existing
      ? await prisma.supplierQuote.update({
          where: { id: existing.id },
          data: { supplierId, budgetId, status: QuoteStatus.RECIBIDA, validityDate: addDays(20), observations: "Cotización demo registrada." },
        })
      : await prisma.supplierQuote.create({
          data: {
            companyId: company.id,
            supplierId,
            budgetId,
            title,
            date: now,
            validityDate: addDays(20),
            currency: "BOB",
            status: QuoteStatus.RECIBIDA,
            observations: "Cotización demo registrada.",
          },
        });

    await prisma.supplierQuoteItem.deleteMany({ where: { quoteId: quote.id } });
    for (const [materialName, quantity, unitPrice] of items) {
      const material = await materialByName(materialName).catch(() => null);
      await prisma.supplierQuoteItem.create({
        data: {
          quoteId: quote.id,
          materialId: material?.id,
          name: materialName,
          unit: material?.unit ?? "und",
          quantity,
          unitPrice,
          subtotal: quantity * unitPrice,
          deliveryTime: "3 días",
          observations: "Precio cotizado demo.",
        },
      });
    }
  }

  for (const [name, category, expiresAt] of [
    ["Matrícula de comercio", "Legal", addDays(120)],
    ["Poder representante legal", "Legal", addDays(365)],
    ["Certificados de experiencia", "Experiencia", addDays(90)],
    ["Garantía de seriedad", "Garantías", addDays(15)],
  ] as const) {
    const existing = await prisma.document.findFirst({ where: { companyId: company.id, name } });
    if (!existing) {
      await prisma.document.create({
        data: {
          companyId: company.id,
          projectId: projects[0]?.id,
          tenderId: tenders[0]?.id,
          name,
          type: "PDF",
          category,
          fileName: `${name.toLowerCase().replace(/\s+/g, "-")}.pdf`,
          path: "/uploads/demo",
          expiresAt,
          responsibleId: owner.id,
          status: "VIGENTE",
          observations: "Documento demo para gestor documental.",
        },
      });
    }
  }

  for (const notification of [
    {
      companyId: company.id,
      userId: owner.id,
      type: "TENDER_DUE_SOON" as const,
      title: "Licitación vence pronto",
      body: "La presentación de Construcción de aulas educativas vence en menos de 20 días.",
      href: `/empresa/licitaciones/${tenders[0]?.id}`,
    },
    {
      companyId: company.id,
      userId: owner.id,
      type: "OUTDATED_PRICE" as const,
      title: "Precios por validar",
      body: "Recuerda validar precios referenciales con proveedores antes de cerrar propuesta.",
      href: "/empresa/materiales",
    },
  ]) {
    const existing = await prisma.notification.findFirst({ where: { companyId: company.id, title: notification.title } });
    if (!existing) {
      await prisma.notification.create({ data: notification });
    }
  }

  for (const category of workCategories) {
    await prisma.systemSetting.upsert({
      where: { key: `category:${category}` },
      update: { value: { name: category, active: true } },
      create: { key: `category:${category}`, value: { name: category, active: true } },
    });
  }

  await prisma.systemSetting.upsert({
    where: { key: "ai:settings" },
    update: {
      value: {
        enabled: true,
        tenderPrompt: "Analiza pliegos bolivianos y devuelve JSON estructurado sin afirmar cumplimiento sin documentos cargados.",
        budgetPrompt: "Sugiere capítulos de presupuesto y APUs base con advertencias de validación.",
      },
    },
    create: {
      key: "ai:settings",
      value: {
        enabled: true,
        tenderPrompt: "Analiza pliegos bolivianos y devuelve JSON estructurado sin afirmar cumplimiento sin documentos cargados.",
        budgetPrompt: "Sugiere capítulos de presupuesto y APUs base con advertencias de validación.",
      },
    },
  });

  await prisma.aiUsageLog.create({
    data: {
      userId: owner.id,
      companyId: company.id,
      tenderId: tenders[0]?.id,
      feature: "seed-demo-analysis",
      provider: "demo",
      status: AiStatus.FALLBACK,
      tokens: 0,
    },
  });

  await createAudit(admin.id, company.id, "SEED_COMPLETED", "SystemSetting");
  await createAudit(owner.id, company.id, "DEMO_DATA_CREATED", "Company", company.id);

  console.log("Seed completado: admin, empresa demo, planes, materiales, APUs, licitaciones, presupuestos y proveedores listos.");
  console.log(`Admin inicial: ${adminUsername}`);
  console.log("Owner demo: owner@demo.com / Demo123456");
  console.log(`Plan base disponible: ${basicPlan.name}`);
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
