// Lightweight tokenizer for VSCode-like syntax highlighting (JS/TS family)
// Outputs an array of {type, value} tokens. No external libs.

export type ITokenType =
  | "comment"
  | "string"
  | "keyword"
  | "function"
  | "number"
  | "type"
  | "operator"
  | "plain";

export interface IToken {
  type: ITokenType;
  value: string;
}

const KEYWORDS = new Set([
  "if",
  "else",
  "return",
  "const",
  "let",
  "var",
  "function",
  "class",
  "extends",
  "implements",
  "interface",
  "type",
  "enum",
  "import",
  "from",
  "export",
  "default",
  "async",
  "await",
  "new",
  "delete",
  "typeof",
  "instanceof",
  "for",
  "while",
  "do",
  "switch",
  "case",
  "break",
  "continue",
  "try",
  "catch",
  "finally",
  "throw",
  "this",
  "super",
  "void",
  "null",
  "undefined",
  "true",
  "false",
  "in",
  "of",
  "as",
  "yield",
  "static",
  "public",
  "private",
  "protected",
  "readonly",
  "get",
  "set",
]);

const OPERATOR_CHARS = new Set([
  "=",
  "+",
  "-",
  "*",
  "/",
  "%",
  "<",
  ">",
  "!",
  "&",
  "|",
  "^",
  "~",
  "?",
  ":",
]);

const isLetter = (c: string): boolean => /[A-Za-z_$]/.test(c);
const isIdent = (c: string): boolean => /[A-Za-z0-9_$]/.test(c);
const isDigit = (c: string): boolean => /[0-9]/.test(c);

export const tokenize = (source: string): IToken[] => {
  const tokens: IToken[] = [];
  let i = 0;
  const n = source.length;

  const push = (type: ITokenType, value: string) => {
    if (!value) return;
    if (tokens.length > 0 && tokens[tokens.length - 1].type === type) {
      tokens[tokens.length - 1].value += value;
    } else {
      tokens.push({ type, value });
    }
  };

  while (i < n) {
    const c = source[i];
    const next = source[i + 1];

    // line comment
    if (c === "/" && next === "/") {
      let j = i;
      while (j < n && source[j] !== "\n") j++;
      push("comment", source.slice(i, j));
      i = j;
      continue;
    }

    // block comment
    if (c === "/" && next === "*") {
      let j = i + 2;
      while (j < n && !(source[j] === "*" && source[j + 1] === "/")) j++;
      j = Math.min(n, j + 2);
      push("comment", source.slice(i, j));
      i = j;
      continue;
    }

    // string literals
    if (c === '"' || c === "'" || c === "`") {
      const quote = c;
      let j = i + 1;
      while (j < n) {
        if (source[j] === "\\") {
          j += 2;
          continue;
        }
        if (source[j] === quote) {
          j++;
          break;
        }
        j++;
      }
      push("string", source.slice(i, j));
      i = j;
      continue;
    }

    // numbers
    if (isDigit(c) || (c === "." && isDigit(next))) {
      let j = i;
      while (j < n && /[0-9._eExXbBoOaAfF]/.test(source[j])) j++;
      push("number", source.slice(i, j));
      i = j;
      continue;
    }

    // identifiers / keywords / functions / types
    if (isLetter(c)) {
      let j = i;
      while (j < n && isIdent(source[j])) j++;
      const word = source.slice(i, j);
      if (KEYWORDS.has(word)) {
        push("keyword", word);
      } else {
        // skip whitespace to detect function call (
        let k = j;
        while (k < n && (source[k] === " " || source[k] === "\t")) k++;
        if (source[k] === "(") {
          push("function", word);
        } else if (/^[A-Z]/.test(word)) {
          push("type", word);
        } else {
          push("plain", word);
        }
      }
      i = j;
      continue;
    }

    // operators
    if (OPERATOR_CHARS.has(c)) {
      push("operator", c);
      i++;
      continue;
    }

    // whitespace / punctuation pass through
    push("plain", c);
    i++;
  }

  return tokens;
};

export const TOKEN_COLORS: Record<ITokenType, string> = {
  keyword: "#569cd6",
  string: "#ce9178",
  comment: "#6a9955",
  function: "#dcdcaa",
  number: "#b5cea8",
  type: "#4ec9b0",
  operator: "#d4d4d4",
  plain: "#d4d4d4",
};
