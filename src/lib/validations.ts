import { z } from "zod";
import { PRODUCT_CATEGORIES } from "@/lib/constants";

export const productCategorySchema = z.enum(PRODUCT_CATEGORIES);

export const productFormSchema = z.object({
  category: productCategorySchema,
  name: z.string().min(2).max(120),
  slug: z
    .string()
    .min(2)
    .max(120)
    .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/),
  shortDesc: z.string().min(5).max(200),
  description: z.string().min(10).max(8000),
  imagesJson: z.string().refine((s) => {
    try {
      const arr = JSON.parse(s) as unknown;
      return Array.isArray(arr) && arr.every((x) => typeof x === "string");
    } catch {
      return false;
    }
  }, "Lista de rutas de imagen inválida"),
  specsFileUrl: z.preprocess(() => "", z.literal("")),
  technicalTip: z.string().max(4000).optional().or(z.literal("")),
  priceCents: z.coerce.number().int().min(0).optional().nullable(),
  stock: z.coerce.number().int().min(0).optional().default(0),
  loyaltyOnly: z.boolean().optional(),
  requestQuoteOnly: z.boolean().optional(),
  published: z.boolean().optional(),
});

export const registerSchema = z.object({
  name: z.string().min(2).max(80),
  email: z.string().email(),
  password: z.string().min(8).max(128),
  loyaltyCode: z.string().min(4).max(64).optional().or(z.literal("")),
});

export const contactSchema = z.object({
  name: z.string().min(2).max(80),
  email: z.string().email(),
  phone: z.string().max(40).optional().or(z.literal("")),
  city: z.string().trim().min(2).max(120),
  type: z.enum(["presupuesto", "soporte", "otro"]),
  intendedUse: z.string().trim().max(400).optional().or(z.literal("")),
  message: z.string().min(10).max(4000),
}).superRefine((data, ctx) => {
  if (data.type === "presupuesto" && !data.intendedUse?.trim()) {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      message: "Indicá el tipo de uso que desea darle",
      path: ["intendedUse"],
    });
  }
});

const partnerUploadPathRegex = /^\/uploads\/partners\/[A-Za-z0-9._-]+$/;

function isValidPartnerImageRef(s: string): boolean {
  const t = s.trim();
  if (partnerUploadPathRegex.test(t)) return true;
  if (t.startsWith("/images/")) return true;
  try {
    const u = new URL(t);
    return u.protocol === "http:" || u.protocol === "https:";
  } catch {
    return false;
  }
}

export const partnerCompanyFormSchema = z
  .object({
    name: z.string().min(2).max(120),
    slug: z
      .string()
      .min(2)
      .max(120)
      .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/),
    description: z.string().min(10).max(4000),
    location: z.preprocess((v) => (v === undefined || v === null ? "" : String(v)), z.string().max(200)),
    contactPhone: z.preprocess((v) => (v === undefined || v === null ? "" : String(v)), z.string().max(60)),
    websiteUrl: z.preprocess((v) => (v === undefined || v === null ? "" : String(v)), z.string().max(500)),
    imageUrl: z.preprocess((v) => (v === undefined || v === null ? "" : String(v)), z.string().max(500)),
    sortOrder: z.coerce.number().int().min(0).max(99999).optional().default(0),
    published: z.boolean().optional(),
  })
  .superRefine((data, ctx) => {
    const web = data.websiteUrl.trim();
    if (web !== "" && !URL.canParse(web)) {
      ctx.addIssue({ code: z.ZodIssueCode.custom, message: "Sitio web inválido", path: ["websiteUrl"] });
    }
    if (data.published) {
      const img = data.imageUrl.trim();
      if (!img) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: "Para publicar necesitás subir una imagen (logo o foto de la empresa).",
          path: ["imageUrl"],
        });
        return;
      }
      if (!isValidPartnerImageRef(img)) {
        ctx.addIssue({ code: z.ZodIssueCode.custom, message: "Ruta o URL de imagen no permitida", path: ["imageUrl"] });
      }
    }
  });

export const cartCheckoutSchema = z.object({
  guestName: z.string().max(120).optional().or(z.literal("")),
  guestEmail: z.string().email().optional().or(z.literal("")),
  guestPhone: z.string().max(40).optional().or(z.literal("")),
  guestAddress: z.string().max(500).optional().or(z.literal("")),
  notes: z.string().max(2000).optional().or(z.literal("")),
  items: z
    .array(
      z.object({
        productId: z.string().min(1),
        name: z.string(),
        qty: z.number().int().positive(),
      }),
    )
    .min(1),
});
