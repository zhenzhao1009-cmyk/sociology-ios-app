import fs from 'node:fs';
import path from 'node:path';

const rootDir = process.cwd();
const outDir = path.join(rootDir, 'www');

const FILES_TO_COPY = ['index.html', 'manifest.json', 'sw.js'];
const DIRS_TO_COPY = ['icons', 'slides'];

fs.rmSync(outDir, { recursive: true, force: true });
fs.mkdirSync(outDir, { recursive: true });

for (const file of FILES_TO_COPY) {
  const src = path.join(rootDir, file);
  if (!fs.existsSync(src)) {
    throw new Error(`Missing required file: ${src}`);
  }
  fs.copyFileSync(src, path.join(outDir, file));
}

for (const dir of DIRS_TO_COPY) {
  const src = path.join(rootDir, dir);
  if (!fs.existsSync(src)) {
    throw new Error(`Missing required directory: ${src}`);
  }
  fs.cpSync(src, path.join(outDir, dir), { recursive: true });
}

function countFiles(dir) {
  let total = 0;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) total += countFiles(full);
    else if (entry.isFile()) total += 1;
  }
  return total;
}

const requiredOutputs = [
  path.join(outDir, 'index.html'),
  path.join(outDir, 'manifest.json'),
  path.join(outDir, 'sw.js'),
  path.join(outDir, 'icons', 'apple-touch-icon.png'),
  path.join(outDir, 'icons', 'icon-192.png'),
  path.join(outDir, 'icons', 'icon-512.png'),
  path.join(outDir, 'slides', 'slide_64.jpg'),
];

for (const file of requiredOutputs) {
  if (!fs.existsSync(file)) {
    throw new Error(`Verification failed, missing output: ${file}`);
  }
}

const totalFiles = countFiles(outDir);
const iconCount = countFiles(path.join(outDir, 'icons'));
const slideCount = countFiles(path.join(outDir, 'slides'));
console.log(
  `Prepared www/ with ${totalFiles} files (${iconCount} icons, ${slideCount} slides).`
);
