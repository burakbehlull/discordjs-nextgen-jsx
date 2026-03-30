import fs from 'fs';
import path from 'path';
import ts from 'typescript';

export type JSXFileTransform = (
  filePath: string,
) => Promise<string | null | undefined> | string | null | undefined;

function isJsxSourceFile(filePath: string): boolean {
  return filePath.endsWith('.jsx') || filePath.endsWith('.tsx');
}

function getOutputPath(filePath: string): string {
  const cwd = process.cwd();
  const relativePath = path.relative(cwd, filePath);
  const parsed = path.parse(relativePath);

  const relativeDir = parsed.dir.startsWith('src')
    ? parsed.dir.slice('src'.length).replace(/^[/\\]/, '')
    : parsed.dir;

  return path.join(cwd, 'dist', relativeDir, `${parsed.name}.js`);
}

export const jsxFileTransform: JSXFileTransform = async (filePath: string) => {
  if (!isJsxSourceFile(filePath)) {
    return null;
  }

  const source = await fs.promises.readFile(filePath, 'utf8');
  const result = ts.transpileModule(source, {
    fileName: filePath,
    compilerOptions: {
      target: ts.ScriptTarget.ES2020,
      module: ts.ModuleKind.ESNext,
      jsx: ts.JsxEmit.ReactJSX,
      jsxImportSource: 'discordjs-nextgen-jsx',
      allowJs: true,
      esModuleInterop: true,
      allowSyntheticDefaultImports: true,
    },
    reportDiagnostics: false,
  });

  const outputPath = getOutputPath(filePath);
  await fs.promises.mkdir(path.dirname(outputPath), { recursive: true });
  await fs.promises.writeFile(outputPath, result.outputText, 'utf8');
  return outputPath;
};
