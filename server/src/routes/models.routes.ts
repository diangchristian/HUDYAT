import { Router } from "express";
import express from "express";
import path from "node:path";
import { existsSync } from "node:fs";
import { readFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { prisma } from "../config/db.js";
import { FILE_MODEL_CATEGORIES, fileModelId } from "../config/file-models.js";

const router = Router();

function resolveModelAssetsDir() {
  const candidates = [
    path.resolve(fileURLToPath(new URL("../../model-assets", import.meta.url))),
    path.resolve(process.cwd(), "model-assets"),
    path.resolve(process.cwd(), "server/model-assets"),
  ];

  return candidates.find((candidate) => existsSync(candidate)) ?? candidates[0]!;
}

const modelAssetsDir = resolveModelAssetsDir();
const modelCatalogPath = path.join(modelAssetsDir, "catalog.json");

// These categories use the release in model-assets/catalog.json (the HUDYAT Trainer models), not the one in the database.
async function fileRelease(name: string) {
  const id = fileModelId(name);
  if (!FILE_MODEL_CATEGORIES.includes(id)) return null;
  const catalog = JSON.parse(await readFile(modelCatalogPath, "utf8"));
  const entry = catalog.categories.find(
    (e: { id: string; available: boolean }) => e.id === id && e.available,
  );
  if (!entry) return null;
  const release = { ...entry, name };
  for (const field of ["modelUrl", "weightsUrl", "handUrl", "faceUrl"])
    if (entry[field])
      release[field] = "/api/models/files/" + entry[field].replace(/^\.\//, "");
  return release;
}
// Public inference artifacts contain model parameters only, never camera recordings.
router.use(
  "/files",
  express.static(modelAssetsDir, {
    immutable: true,
    maxAge: "1y",
    dotfiles: "deny",
  }),
);


router.get("/:category", async (req, res) => {
  try {
    const key = String(req.params.category);
    const name = key.replace(/-/g, " ");

    console.log("[Models] Request:", { key, name });
    console.log("[Models] Working directory:", process.cwd());
    console.log("[Models] Asset directory:", modelAssetsDir);

    console.log("[Models] Querying database...");
    const category = await prisma.category.findFirst({
      where: {
        isActive: true,
        OR: [
          { id: key },
          { name: { equals: name, mode: "insensitive" } },
        ],
      },
      select: { id: true, name: true, modelRelease: true },
    });

    console.log("[Models] Database result:", category?.name ?? "Not found");

    const release = category
      ? ((await fileRelease(category.name)) ?? category.modelRelease)
      : null;

    console.log("[Models] Release found:", Boolean(release));

    if (!category || !release) {
      return res.status(404).json({
        message: "No model has been published for this category yet.",
      });
    }

    res.setHeader("Cache-Control", "no-store");
    return res.json({ data: release });
  } catch (error) {
    console.error("[Models] Catalog error:", error);

    return res.status(503).json({
      message: "Model catalog is temporarily unavailable.",
    });
  }
});


// router.get("/:category", async (req, res) => {
//   try {
//     const key = String(req.params.category);
//     const name = key.replace(/-/g, " ");

//     console.log("[Models] Request:", { key, name });
//     console.log("[Models] Working directory:", process.cwd());

//     console.log("[Models] Querying database...");


//     const category = await prisma.category.findFirst({
//       where: {
//         isActive: true,
//         OR: [{ id: key }, { name: { equals: name, mode: "insensitive" } }],
//       },
//       select: { id: true, name: true, modelRelease: true },
//     });
    
//     console.log("[Models] Database result:", category?.name ?? "Not found");

//     const release = category
//       ? ((await fileRelease(category.name)) ?? category.modelRelease)
//       : null;
//     if (!category || !release)
//       return res
//         .status(404)
//         .json({
//           message: "No model has been published for this category yet.",
//         });
//     res.setHeader("Cache-Control", "no-store");
//     return res.json({ data: release });
//   } catch {
//     return res
//       .status(503)
//       .json({ message: "Model catalog is temporarily unavailable." });
//   }
// });
export default router;
