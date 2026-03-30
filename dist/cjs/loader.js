"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.jsxFileTransform = void 0;
const fs_1 = __importDefault(require("fs"));
const path_1 = __importDefault(require("path"));
const typescript_1 = __importDefault(require("typescript"));
function isJsxSourceFile(filePath) {
    return filePath.endsWith('.jsx') || filePath.endsWith('.tsx');
}
function getOutputPath(filePath) {
    const cwd = process.cwd();
    const relativePath = path_1.default.relative(cwd, filePath);
    const parsed = path_1.default.parse(relativePath);
    const relativeDir = parsed.dir.startsWith('src')
        ? parsed.dir.slice('src'.length).replace(/^[/\\]/, '')
        : parsed.dir;
    return path_1.default.join(cwd, 'dist', relativeDir, `${parsed.name}.js`);
}
const jsxFileTransform = async (filePath) => {
    if (!isJsxSourceFile(filePath)) {
        return null;
    }
    const source = await fs_1.default.promises.readFile(filePath, 'utf8');
    const result = typescript_1.default.transpileModule(source, {
        fileName: filePath,
        compilerOptions: {
            target: typescript_1.default.ScriptTarget.ES2020,
            module: typescript_1.default.ModuleKind.ESNext,
            jsx: typescript_1.default.JsxEmit.ReactJSX,
            jsxImportSource: 'discordjs-nextgen-jsx',
            allowJs: true,
            esModuleInterop: true,
            allowSyntheticDefaultImports: true,
        },
        reportDiagnostics: false,
    });
    const outputPath = getOutputPath(filePath);
    await fs_1.default.promises.mkdir(path_1.default.dirname(outputPath), { recursive: true });
    await fs_1.default.promises.writeFile(outputPath, result.outputText, 'utf8');
    return outputPath;
};
exports.jsxFileTransform = jsxFileTransform;
//# sourceMappingURL=loader.js.map