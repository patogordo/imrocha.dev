// Monaco in parts (only Markdown and the core of the editor), loaded once and shared by the editor and the diff
type Monaco = typeof import("monaco-editor");
let loading: Promise<Monaco> | undefined;

export function loadMonaco(): Promise<Monaco> {
  return (loading ??= (async () => {
    const [monaco, { default: EditorWorker }] = await Promise.all([
      import("monaco-editor/esm/vs/editor/edcore.main.js") as Promise<Monaco>,
      import("monaco-editor/esm/vs/editor/editor.worker.js?worker"),
      import("monaco-editor/esm/vs/basic-languages/markdown/markdown.contribution.js"),
    ]);
    self.MonacoEnvironment = { getWorker: () => new EditorWorker() };
    monaco.editor.defineTheme("paper", {
      base: "vs",
      inherit: true,
      rules: [
        { token: "keyword", foreground: "1f45c9", fontStyle: "bold" },
        { token: "string", foreground: "7a3b00" },
        { token: "string.link", foreground: "1f45c9" },
        { token: "variable", foreground: "6b2fa0" },
        { token: "comment", foreground: "4f5464" },
      ],
      colors: {
        "editor.background": "#ece6d7",
        "editor.foreground": "#171b38",
        "editorLineNumber.foreground": "#6b6757",
        "editorLineNumber.activeForeground": "#171b38",
        "editor.lineHighlightBackground": "#e3dcc9",
        "editor.lineHighlightBorder": "#00000000",
        "editorCursor.foreground": "#1f45c9",
        "editor.selectionBackground": "#1f45c93d",
        "editor.inactiveSelectionBackground": "#1f45c922",
        "editorWidget.background": "#f6f2e8",
        "editorWidget.border": "#171b38",
        "quickInput.background": "#f6f2e8",
        "menu.background": "#f6f2e8",
        "menu.foreground": "#171b38",
        "diffEditor.insertedTextBackground": "#2e7d3233",
        "diffEditor.removedTextBackground": "#b3261e33",
        "diffEditor.insertedLineBackground": "#2e7d321a",
        "diffEditor.removedLineBackground": "#b3261e1a",
        focusBorder: "#1f45c9",
      },
    });
    return monaco;
  })());
}
