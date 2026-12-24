
import sharp from "sharp";
import fs from "node:fs/promises";
import path from "node:path";
import os from "node:os";

async function main() {
  const isDepartment =
  process.argv.includes("--departments");

const inputDir = path.resolve(
  isDepartment
    ? "public/departments"
    : "public/categories"
);

const maxSize = isDepartment ? 1200 : 800;

  const outputDir = await fs.mkdtemp(
    path.join(os.tmpdir(), "artora-images-")
  );

 const allFiles = await fs.readdir(inputDir);

const selectedFiles = process.argv
  .slice(2)
  .filter((arg) => arg !== "--departments");

if (selectedFiles.length === 0) {
  throw new Error("Select images to optimize.");
}

const files = allFiles.filter((file) =>
  selectedFiles.includes(file)
);

if (files.length !== selectedFiles.length) {
  throw new Error("Some selected images were not found.");
}

  let totalBefore = 0;
  let totalAfter = 0;

  const results = [];

  for (const file of files) {
    if (!/\.jpe?g$/i.test(file)) {
      continue;
    }

    const inputPath = path.join(inputDir, file);
    const outputPath = path.join(outputDir, file);

    const before = (await fs.stat(inputPath)).size;

    await sharp(inputPath)
      .rotate()
      .resize({
  width: maxSize,
  height: maxSize,
  fit: "inside",
  withoutEnlargement: true,
})
      .jpeg({
        quality: 82,
        mozjpeg: true,
      })
      .toFile(outputPath);

    const after = (await fs.stat(outputPath)).size;

    totalBefore += before;
    totalAfter += after;

    results.push({
      file,
      beforeKB: Math.round(before / 1024),
      afterKB: Math.round(after / 1024),
      reduced: `${(
        (1 - after / before) * 100
      ).toFixed(1)}%`,
    });
  }

  console.table(results);

  console.log(
    "Before:",
    (totalBefore / 1024 / 1024).toFixed(2),
    "MiB"
  );

  console.log(
    "After:",
    (totalAfter / 1024 / 1024).toFixed(2),
    "MiB"
  );

  console.log("Optimized images:", outputDir);
  console.log("Original images are unchanged.");
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
