const fs = require('fs');
const path = require('path');
const tourActionDescriptions = require('../src/extensions/tour-action-descriptions.json');

const SOURCE_DIR = path.resolve(__dirname, '../src');
const DOCS_DIR = path.resolve(__dirname, '../docs');

// Helper to recursively find files
function findTourFiles(dir, fileList = []) {
  const files = fs.readdirSync(dir);

  files.forEach(file => {
    const filePath = path.join(dir, file);
    const stat = fs.statSync(filePath);

    if (stat.isDirectory()) {
      findTourFiles(filePath, fileList);
    } else {
      if (file.endsWith('.tour.ts')) {
        fileList.push(filePath);
      }
    }
  });

  return fileList;
}

/** Возвращает общий текст подсказки для документации тура. */
function resolveTourActionDescription(key) {
  // Опечатка в имени шаблона не должна попадать в сгенерированный текст.
  if (!Object.hasOwn(tourActionDescriptions, key)) {
    throw new Error(`Неизвестный шаблон описания тура: ${key}`);
  }

  return tourActionDescriptions[key];
}

// Helper to extract tour steps and metadata
function parseTourFile(content) {
  const steps = [];
  const metadata = {
    title: null,
    type: null
  };

  // Parse JSDoc metadata
  const titleMatch = /@title\s+(.+)/.exec(content);
  if (titleMatch) metadata.title = titleMatch[1].trim();

  const typeMatch = /@type\s+(.+)/.exec(content);
  if (typeMatch) metadata.type = typeMatch[1].trim();

  // Regex to capture title and description
  const stepRegex =
    /content:\s*\{[\s\S]*?title:\s*(['"`])([\s\S]*?)\1,\s*description:\s*(?:(['"`])([\s\S]*?)\3|tourActionDescriptions\.(\w+))/g;

  let match;
  while ((match = stepRegex.exec(content)) !== null) {
    const description = match[5]
      ? resolveTourActionDescription(match[5])
      : match[4].replace(/\$\{tourActionDescriptions\.(\w+)\}/g, (_, key) =>
          resolveTourActionDescription(key)
        );

    steps.push({
      title: match[2].trim(),
      description: description.trim().replace(/^\s+/gm, '')
    });
  }

  return { steps, metadata };
}

// Helper to create Markdown content
function generateMarkdown(filePath, data) {
  const { steps, metadata } = data;
  const relativePath = path.relative(SOURCE_DIR, filePath);

  // Fallback title from filename if not provided
  let title = metadata.title;
  if (!title) {
    const rawName = path.basename(filePath, '.tour.ts');
    title = rawName
      .split('-')
      .map(word => word.charAt(0).toUpperCase() + word.slice(1))
      .join(' ');
  }

  // Fallback type
  let type = metadata.type;
  if (!type) {
    const isView = relativePath.startsWith('views');
    type = isView ? 'Страница' : 'Компонент';
  }

  let md = `# ${title}\n\n`;

  md += `## 1. Обзор\n`;
  md += `**Название:** \`${title}\`\n\n`;

  md += `## 2. Разбор Интерфейса\n\n`;
  md += `> Автоматически сгенерировано из тура.\n\n`;

  if (steps.length > 0) {
    md += `### Элементы интерфейса\n`;
    md += `| Название / Элемент | Описание |\n`;
    md += `| :--- | :--- |\n`;

    steps.forEach(step => {
      const safeTitle = step.title.replace(/\|/g, '\\|');
      const safeDesc = step.description
        .replace(/\|/g, '\\|')
        .replace(/\n/g, '<br>');

      md += `| **${safeTitle}** | ${safeDesc} |\n`;
    });
  } else {
    md += `*Нет описанных элементов.*\n`;
  }

  // Technical details at the bottom
  md += `\n---\n`;
  md += `### Технические детали\n`;
  md += `**Тип:** \`${type}\`\n`;
  md += `**Исходный файл:** \`src/${relativePath}\`\n`;

  return md;
}

function main() {
  console.log('🔍 Scanning for .tour.ts files...');
  const files = findTourFiles(SOURCE_DIR);
  console.log(`✅ Found ${files.length} tour files.`);

  files.forEach(filePath => {
    const content = fs.readFileSync(filePath, 'utf-8');
    const data = parseTourFile(content);

    const relativePath = path.relative(SOURCE_DIR, filePath);
    const outRelativePath = relativePath.replace(/\.tour\.ts$/, '.md');
    const outPath = path.join(DOCS_DIR, 'generated', outRelativePath);

    const outDir = path.dirname(outPath);

    if (!fs.existsSync(outDir)) {
      fs.mkdirSync(outDir, { recursive: true });
    }

    const mdContent = generateMarkdown(filePath, data);
    fs.writeFileSync(outPath, mdContent);
    console.log(
      `📝 Generated: docs/generated/${outRelativePath} (${data.steps.length} steps)`
    );
  });

  console.log('🎉 Documentation generation complete!');
}

main();
