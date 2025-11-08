import { NextResponse } from 'next/server';
import fs from 'fs';
import path from 'path';

const DATA_DIR = path.join(process.cwd(), 'data');
const FILE = path.join(DATA_DIR, 'history.json');

function ensureDataFile() {
  if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR);
  if (!fs.existsSync(FILE)) fs.writeFileSync(FILE, JSON.stringify({}), 'utf-8');
}

export async function GET(request: Request) {
  ensureDataFile();
  const url = new URL(request.url);
  const user = url.searchParams.get('user');
  const raw = fs.readFileSync(FILE, 'utf-8');
  const all = JSON.parse(raw || '{}');
  const data = (user && all[user]) || [];
  return NextResponse.json({ ok: true, data });
}

export async function POST(request: Request) {
  ensureDataFile();
  const body = await request.json();
  const { user, recipes } = body;
  if (!user || !recipes) return NextResponse.json({ ok: false, error: 'missing user or recipes' }, { status: 400 });
  const raw = fs.readFileSync(FILE, 'utf-8');
  const all = JSON.parse(raw || '{}');
  all[user] = all[user] || [];
  recipes.forEach((recipe: any) => {
    const instrKey = (ins: any) => JSON.stringify(ins || '');
    if (!all[user].some((r: any) => r.name === recipe.name && instrKey(r.instructions) === instrKey(recipe.instructions))) {
      all[user].push({ ...recipe, generatedAt: Date.now() });
    }
  });
  fs.writeFileSync(FILE, JSON.stringify(all, null, 2), 'utf-8');
  return NextResponse.json({ ok: true });
}
