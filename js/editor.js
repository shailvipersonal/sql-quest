/* SQL Quest — CodeMirror SQL editor wrapper. */
window.SQLQuest = window.SQLQuest || {};

(function () {
  function buildHintTables() {
    const tables = {};
    for (const t of SQLQuest.data.SCHEMA) {
      tables[t.name] = t.columns.map((c) => c.split(/\s+/)[0]);
    }
    return tables;
  }

  function create(container, initialValue) {
    container.innerHTML = "";
    const ta = document.createElement("textarea");
    ta.value = initialValue || "";
    container.appendChild(ta);

    const cm = CodeMirror.fromTextArea(ta, {
      mode: "text/x-sql",
      theme: "dracula",
      lineNumbers: true,
      autoCloseBrackets: true,
      matchBrackets: true,
      smartIndent: true,
      tabSize: 2,
      extraKeys: {
        "Ctrl-Enter": () => { if (cm._onRun) cm._onRun(); },
        "Cmd-Enter": () => { if (cm._onRun) cm._onRun(); },
        "Ctrl-Space": "autocomplete"
      },
      hintOptions: { tables: buildHintTables() }
    });
    cm.setSize("100%", 200);
    setTimeout(() => cm.refresh(), 30);
    return cm;
  }

  SQLQuest.editor = { create };
})();
