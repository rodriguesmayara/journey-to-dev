/**
 * Cole aqui o link CSV publicado da planilha do Google Sheets
 * (Arquivo > Compartilhar > Publicar na Web > Página selecionada > .csv).
 * Enquanto estiver vazio (""), a página carrega os materiais demonstrativos locais.
 */
export const SHEETS_CSV_URL = "";

export interface MaterialItem {
  titulo: string;
  instrumento: string;
  tipo: string;
  nivel: string;
  descricao: string;
  url: string;
  destaque: "SIM" | "NAO";
  ativo: "SIM" | "NAO";
  demonstrativo?: boolean;
}

export const INSTRUMENT_FILTERS = [
  "Todos",
  "Piano",
  "Teclado",
  "Canto",
  "Violão",
  "Baixo",
  "Flauta Doce",
  "Teoria Musical",
] as const;

export const INSTRUMENT_DEFAULT_IMAGES: Record<string, string> = {
  Piano: "/fotos/materiais/piano.jpg",
  Teclado: "/fotos/materiais/teclado.jpg",
  Canto: "/fotos/materiais/canto.jpg",
  Violão: "/fotos/materiais/violao.jpg",
  Baixo: "/fotos/materiais/baixo.jpg",
  "Flauta Doce": "/fotos/materiais/flauta.jpg",
  "Teoria Musical": "/fotos/materiais/teoria.jpg",
};

export const FALLBACK_MATERIAIS: MaterialItem[] = [];

function normalizeHeader(value: string): string {
  return value
    .trim()
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "");
}

function normalizeFlag(value: string | undefined): "SIM" | "NAO" {
  const normalized = value?.trim().toUpperCase() ?? "";
  return ["SIM", "S", "TRUE", "1", "YES", "Y"].includes(normalized)
    ? "SIM"
    : "NAO";
}

function isSafeMaterialUrl(url: string): boolean {
  const trimmed = url.trim();
  if (!trimmed) return false;
  if (trimmed.startsWith("/") && !trimmed.startsWith("//")) return true;
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === "https:" || parsed.protocol === "http:";
  } catch {
    return false;
  }
}

function detectCsvDelimiter(csvText: string): "," | ";" {
  const firstLine = csvText.split(/\r?\n/, 1)[0] ?? "";
  let commaCount = 0;
  let semicolonCount = 0;
  let inQuotes = false;

  for (let i = 0; i < firstLine.length; i += 1) {
    const ch = firstLine[i];
    if (ch === '"') {
      inQuotes = !inQuotes;
    } else if (!inQuotes) {
      if (ch === ",") commaCount += 1;
      else if (ch === ";") semicolonCount += 1;
    }
  }

  return semicolonCount > commaCount ? ";" : ",";
}

function parseCsvRows(csvText: string): string[][] {
  const delimiter = detectCsvDelimiter(csvText);
  const rows: string[][] = [];
  let row: string[] = [];
  let cell = "";
  let inQuotes = false;

  for (let i = 0; i < csvText.length; i += 1) {
    const ch = csvText[i];
    const next = csvText[i + 1];

    if (inQuotes) {
      if (ch === '"' && next === '"') {
        cell += '"';
        i += 1;
      } else if (ch === '"') {
        inQuotes = false;
      } else {
        cell += ch;
      }
      continue;
    }

    if (ch === '"') {
      inQuotes = true;
    } else if (ch === delimiter) {
      row.push(cell);
      cell = "";
    } else if (ch === "\r" && next === "\n") {
      row.push(cell);
      rows.push(row);
      row = [];
      cell = "";
      i += 1;
    } else if (ch === "\n" || ch === "\r") {
      row.push(cell);
      rows.push(row);
      row = [];
      cell = "";
    } else {
      cell += ch;
    }
  }

  if (cell.length > 0 || row.length > 0) {
    row.push(cell);
    rows.push(row);
  }

  return rows;
}

export function sortMateriais(items: MaterialItem[]): MaterialItem[] {
  return [...items].sort((a, b) => {
    const aFeatured = a.destaque === "SIM" ? 0 : 1;
    const bFeatured = b.destaque === "SIM" ? 0 : 1;
    return aFeatured - bFeatured;
  });
}

export function parseMateriaisCsv(csvText: string): MaterialItem[] {
  const rows = parseCsvRows(csvText.replace(/^\uFEFF/, ""));
  if (rows.length < 2) return [];

  const headers = rows[0].map(normalizeHeader);
  const col = (name: string) => headers.indexOf(name);

  const idxTitulo = col("titulo");
  const idxInstrumento = col("instrumento");
  const idxTipo = col("tipo");
  const idxNivel = col("nivel");
  const idxDescricao = col("descricao");
  const idxUrl = col("url");
  const idxDestaque = col("destaque");
  const idxAtivo = col("ativo");

  if (idxTitulo === -1 || idxUrl === -1) return [];

  const parsed: MaterialItem[] = [];

  for (let i = 1; i < rows.length; i += 1) {
    const r = rows[i];
    const titulo = (r[idxTitulo] ?? "").trim();
    const url = (r[idxUrl] ?? "").trim();
    const ativo = normalizeFlag(idxAtivo >= 0 ? r[idxAtivo] : "SIM");

    if (!titulo || !isSafeMaterialUrl(url) || ativo !== "SIM") continue;

    parsed.push({
      titulo,
      instrumento: (idxInstrumento >= 0 ? r[idxInstrumento] : "Geral")?.trim() || "Geral",
      tipo: (idxTipo >= 0 ? r[idxTipo] : "PDF")?.trim() || "PDF",
      nivel: (idxNivel >= 0 ? r[idxNivel] : "Todos")?.trim() || "Todos",
      descricao: (idxDescricao >= 0 ? r[idxDescricao] : "")?.trim() || "",
      url,
      destaque: normalizeFlag(idxDestaque >= 0 ? r[idxDestaque] : "NAO"),
      ativo,
      demonstrativo: false,
    });
  }

  return sortMateriais(parsed);
}

export async function fetchMateriais(): Promise<{
  items: MaterialItem[];
  isFallback: boolean;
  loadError: boolean;
}> {
  const fallback = sortMateriais(FALLBACK_MATERIAIS);
  const csvUrl = SHEETS_CSV_URL.trim();

  if (!csvUrl) {
    return { items: fallback, isFallback: true, loadError: false };
  }

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 8000);

  try {
    const response = await fetch(csvUrl, {
      cache: "no-store",
      signal: controller.signal,
    });
    if (!response.ok) {
      return { items: fallback, isFallback: true, loadError: true };
    }
    const text = await response.text();
    const parsed = parseMateriaisCsv(text);
    if (parsed.length === 0) {
      return { items: fallback, isFallback: true, loadError: true };
    }
    return { items: parsed, isFallback: false, loadError: false };
  } catch {
    return { items: fallback, isFallback: true, loadError: true };
  } finally {
    clearTimeout(timer);
  }
}
