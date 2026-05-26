# LicitaPro Obras

SaaS para constructoras, arquitectos, contratistas y estudios técnicos en Bolivia. Permite analizar licitaciones, cargar pliegos, generar checklist y matriz de cumplimiento, crear presupuestos por capítulos, manejar APUs, materiales, proveedores, cotizaciones, documentos, reportes y membresías.

## Tecnologías

- Next.js 16, React 19 y TypeScript estricto.
- TailwindCSS 4, Framer Motion, Lucide React y Recharts.
- Prisma ORM 6 y PostgreSQL Neon.
- Auth propia segura con JWT httpOnly y bcrypt.
- Zod para validación.
- ExcelJS y PDFKit para exportaciones.
- OpenAI preparado mediante `OPENAI_API_KEY`, con fallback demo si no existe.

## Instalación

```bash
npm install
```

Crea `.env` desde `.env.example` y completa las variables:

```env
DATABASE_URL=
NEXTAUTH_SECRET=
NEXTAUTH_URL=
OPENAI_API_KEY=
ADMIN_USERNAME=
ADMIN_PASSWORD=
STORAGE_PROVIDER=local
APP_NAME=ConstructorIA Bolivia
```

Notas:

- `.env` está ignorado por Git.
- `DATABASE_URL` debe apuntar a Neon PostgreSQL.
- `ADMIN_PASSWORD` se usa solo en seed y se guarda hasheado con bcrypt.
- Si `OPENAI_API_KEY` queda vacío, el análisis de pliegos usa datos demo para no romper el flujo.

## Base de Datos

```bash
npx prisma generate
npx prisma migrate dev
npm run seed
```

El seed crea:

- SUPER_ADMIN usando `ADMIN_USERNAME` y `ADMIN_PASSWORD` del `.env`.
- Empresa demo: `Constructora Demo Bolivia`.
- Owner demo: `owner@demo.com` / `Demo123456`.
- Planes Básico, Profesional y Empresa.
- Licitaciones, presupuestos, materiales, APUs, proveedores, cotizaciones, documentos, categorías y logs demo.

## Desarrollo

```bash
npm run dev
```

Abre `http://localhost:3000`.

## Scripts

```json
{
  "dev": "next dev",
  "build": "next build",
  "start": "next start",
  "lint": "eslint",
  "prisma:generate": "prisma generate",
  "prisma:migrate": "prisma migrate dev",
  "prisma:seed": "tsx prisma/seed.ts",
  "seed": "npm run prisma:seed",
  "db:studio": "prisma studio"
}
```

## Funciones Implementadas

- Landing premium con módulos, planes, FAQ y CTA.
- Login, registro, logout, recuperación preparada y rutas protegidas por `proxy.ts`.
- Panel SUPER_ADMIN: métricas globales, empresas, usuarios, planes, membresías, precios globales, categorías, IA, auditoría y configuración.
- Panel empresa: dashboard, licitaciones, análisis IA/demo, checklist, matriz de cumplimiento, presupuestos, APUs, materiales, proveedores, cotizaciones, documentos, reportes, usuarios, configuración y perfil.
- Carga local de archivos de licitación en `/uploads`.
- Exportación de presupuestos a Excel y PDF.
- Auditoría básica para acciones importantes.

## Seguridad

- No se hardcodean credenciales ni `DATABASE_URL`.
- Contraseñas hasheadas con bcrypt.
- Sesiones JWT firmadas en cookie `httpOnly`.
- SUPER_ADMIN ve toda la plataforma.
- Usuarios de empresa se restringen a `companyId`.
- `.env` y `/uploads` no se suben al repositorio.
- Los logs no imprimen credenciales.

## Deploy

Para Vercel, Railway o Render:

1. Configura las variables de entorno del proyecto.
2. Ejecuta `npx prisma migrate deploy` en el pipeline o release step.
3. Ejecuta `npm run build`.
4. Inicia con `npm run start`.

Para almacenamiento productivo, reemplaza el storage local por S3, Cloudflare R2 o proveedor compatible usando la variable `STORAGE_PROVIDER`.

## Pendientes Futuros

- OCR para PDFs escaneados.
- Emails transaccionales para recuperación de contraseña y alertas.
- Importación Excel/CSV avanzada desde UI.
- Versionado visual de presupuestos.
- Pagos reales y facturación.
- API pública para plan Empresa.
