import { NextResponse } from 'next/server';
import fs from 'fs';
import path from 'path';

const DATA_DIR = path.join(process.cwd(), 'data');
const FILE = path.join(DATA_DIR, 'saved.json');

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
  const { user, recipe } = body;
  if (!user || !recipe) return NextResponse.json({ ok: false, error: 'missing user or recipe' }, { status: 400 });
  const raw = fs.readFileSync(FILE, 'utf-8');
  const all = JSON.parse(raw || '{}');
  all[user] = all[user] || [];
  // avoid duplicates
  const instrToKey = (ins: any) => JSON.stringify(ins || '');
  if (!all[user].some((r: any) => r.name === recipe.name && instrToKey(r.instructions) === instrToKey(recipe.instructions))) {
    all[user].push({ ...recipe, savedAt: Date.now() });
    fs.writeFileSync(FILE, JSON.stringify(all, null, 2), 'utf-8');
  }
  return NextResponse.json({ ok: true });
}
