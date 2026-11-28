/** Rejects raw hex colors outside src/styles/tokens.css. */
const hex =
  /#(?:[0-9a-fA-F]{8}|[0-9a-fA-F]{6}|[0-9a-fA-F]{4}|[0-9a-fA-F]{3})\b/;

/** @type {import("eslint").Rule.RuleModule} */
const rule = {
  meta: {
    type: "problem",
    docs: {
      description: "Raw hex colors belong only in src/styles/tokens.css",
    },
    schema: [],
    messages: {
      hex: "Raw hex colors are only allowed in src/styles/tokens.css.",
    },
  },
  create(context) {
    const filename = context.filename.replaceAll("\\", "/");
    if (filename.endsWith("/src/styles/tokens.css")) {
      return {};
    }
    return {
      Program(node) {
        const lines = context.sourceCode.getText().split("\n");
        lines.forEach((line, index) => {
          if (!hex.test(line)) {
            return;
          }
          context.report({
            node,
            loc: {
              start: { line: index + 1, column: 0 },
              end: { line: index + 1, column: line.length },
            },
            messageId: "hex",
          });
        });
      },
    };
  },
};

const cssParser = {
  meta: { name: "css-as-text" },
  parse(text) {
    const lines = text.split("\n");
    const last = lines.at(-1) ?? "";
    return {
      type: "Program",
      start: 0,
      end: text.length,
      body: [],
      sourceType: "script",
      range: [0, text.length],
      loc: {
        start: { line: 1, column: 0 },
        end: { line: lines.length, column: last.length },
      },
      tokens: [],
      comments: [],
    };
  },
};

const noRawHex = { rule, cssParser };

export default noRawHex;
