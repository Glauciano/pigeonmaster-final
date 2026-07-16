import { supabase, hasSupabase } from "./supabase";

export type Sex = "M" | "F" | "?";

export type User = {
  id: string;
  name: string;
  email: string;
};

export type Pigeon = {
  id: string;
  owner_id: string;
  name: string;
  ring: string;
  sex: Sex;
  born: string | null;
  notes?: string | null;
  created_at: string;
};

type Listener = (user: User | null) => void;
const listeners = new Set<Listener>();

function emit(user: User | null) {
  listeners.forEach((listener) => listener(user));
}

export function onAuth(cb: Listener) {
  listeners.add(cb);
  getUser().then(cb).catch(() => cb(null));

  let unsubscribe: (() => void) | undefined;

  if (hasSupabase && supabase) {
    const { data } = supabase.auth.onAuthStateChange((_event, session) => {
      if (!session?.user) {
        cb(null);
        return;
      }

      cb({
        id: session.user.id,
        name: session.user.user_metadata?.name ?? session.user.email?.split("@")[0] ?? "Usuário",
        email: session.user.email ?? "",
      });
    });

    unsubscribe = () => data.subscription.unsubscribe();
  }

  return () => {
    listeners.delete(cb);
    unsubscribe?.();
  };
}

export async function signUp(input: {
  name: string;
  email: string;
  password: string;
}) {
  if (hasSupabase && supabase) {
    const { data, error } = await supabase.auth.signUp({
      email: input.email,
      password: input.password,
      options: { data: { name: input.name } },
    });

    if (error) return { user: null, error: translate(error.message) };

    const id = data.user?.id;
    if (!id) return { user: null, error: "Confirme o e-mail para entrar." };

    const user: User = { id, name: input.name, email: input.email };
    emit(user);
    return { user, error: null };
  }

  const users = readLS<
    { id: string; name: string; email: string; password: string }[]
  >("pm.users", []);

  if (users.some((u) => u.email.toLowerCase() === input.email.toLowerCase())) {
    return { user: null, error: "Já existe uma conta com este e-mail." };
  }

  const id = crypto.randomUUID();
  users.push({
    id,
    name: input.name,
    email: input.email,
    password: input.password,
  });

  writeLS("pm.users", users);

  const user: User = { id, name: input.name, email: input.email };
  writeLS("pm.session", user.id);
  emit(user);

  return { user, error: null };
}

export async function signIn(email: string, password: string) {
  if (hasSupabase && supabase) {
    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (error) return { user: null, error: translate(error.message) };

    const id = data.user?.id;
    if (!id) return { user: null, error: "Falha ao entrar." };

    const user: User = {
      id,
      name: data.user.user_metadata?.name ?? email.split("@")[0],
      email,
    };

    emit(user);
    return { user, error: null };
  }

  const users = readLS<
    { id: string; name: string; email: string; password: string }[]
  >("pm.users", []);

  const found = users.find(
    (u) =>
      u.email.toLowerCase() === email.toLowerCase() &&
      u.password === password,
  );

  if (!found) return { user: null, error: "E-mail ou senha incorretos." };

  const user: User = {
    id: found.id,
    name: found.name,
    email: found.email,
  };

  writeLS("pm.session", user.id);
  emit(user);

  return { user, error: null };
}

export async function signOut() {
  if (hasSupabase && supabase) await supabase.auth.signOut();
  else localStorage.removeItem("pm.session");
  emit(null);
}

export async function getUser(): Promise<User | null> {
  if (hasSupabase && supabase) {
    const { data } = await supabase.auth.getSession();
    const user = data.session?.user;
    if (!user) return null;

    return {
      id: user.id,
      name: user.user_metadata?.name ?? user.email?.split("@")[0] ?? "Usuário",
      email: user.email ?? "",
    };
  }

  const sessionId = readLS<string | null>("pm.session", null);
  if (!sessionId) return null;

  const users = readLS<{ id: string; name: string; email: string }[]>(
    "pm.users",
    [],
  );

  return users.find((u) => u.id === sessionId) ?? null;
}

export async function listPigeons(ownerId: string): Promise<Pigeon[]> {
  if (hasSupabase && supabase) {
    const { data, error } = await supabase
      .from("pigeons")
      .select("*")
      .eq("owner_id", ownerId)
      .order("created_at", { ascending: false });

    if (error) throw error;
    return (data ?? []) as Pigeon[];
  }

  const all = readLS<Pigeon[]>("pm.pigeons", []);
  return all
    .filter((p) => p.owner_id === ownerId)
    .sort((a, b) => (a.created_at < b.created_at ? 1 : -1));
}

export async function addPigeon(pigeon: Omit<Pigeon, "id" | "created_at">) {
  if (hasSupabase && supabase) {
    const { data, error } = await supabase
      .from("pigeons")
      .insert(pigeon)
      .select()
      .single();

    if (error) throw error;
    return data as Pigeon;
  }

  const all = readLS<Pigeon[]>("pm.pigeons", []);
  const row: Pigeon = {
    ...pigeon,
    id: crypto.randomUUID(),
    created_at: new Date().toISOString(),
  };

  all.push(row);
  writeLS("pm.pigeons", all);
  return row;
}

export async function removePigeon(id: string) {
  if (hasSupabase && supabase) {
    const { error } = await supabase.from("pigeons").delete().eq("id", id);
    if (error) throw error;
    return;
  }

  const all = readLS<Pigeon[]>("pm.pigeons", []);
  writeLS("pm.pigeons", all.filter((p) => p.id !== id));
}

function readLS<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

function writeLS<T>(key: string, value: T) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {}
}

function translate(msg: string): string {
  const m = msg.toLowerCase();
  if (m.includes("already registered")) return "Já existe uma conta com este e-mail.";
  if (m.includes("invalid login")) return "E-mail ou senha incorretos.";
  if (m.includes("password")) return "A senha não atende aos requisitos.";
  if (m.includes("email")) return "E-mail inválido.";
  return msg;
}