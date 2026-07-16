# PigeonMaster AI — conectar ao Supabase (5 min)

Este app funciona em **dois modos** automaticamente:

- **Modo demo local** (padrão): usa `localStorage` do navegador. Não precisa de nada.
  Ideal para testar a UI. Os dados ficam só no seu navegador.
- **Modo Supabase** (nuvem): assim que as duas variáveis abaixo existirem no deploy,
  o app passa a usar Postgres + Auth reais. Os dados vão com você entre dispositivos.

## 1. Criar o projeto no Supabase

1. Acesse https://supabase.com e crie um projeto grátis (pode entrar com GitHub).
2. Espere o banco provisionar (~1 min).
3. Em **Project Settings → API**, copie:
   - `Project URL` → será `VITE_SUPABASE_URL`
   - `anon public` key → será `VITE_SUPABASE_ANON_KEY`
4. Abra o **SQL Editor** e cole o conteúdo de `supabase/schema.sql` → **Run**.
   Deve criar as tabelas `profiles` e `pigeons` + políticas RLS + trigger de auth.

## 2. Configurar as variáveis

### Vercel
*Project → Settings → Environment Variables*:
| Name | Value |
|---|---|
| `VITE_SUPABASE_URL` | `https://xxxx.supabase.co` |
| `VITE_SUPABASE_ANON_KEY` | `eyJhbGc...` |

Depois faça **Redeploy**.

### Netlify
*Site → Site configuration → Environment variables* — mesmas duas chaves. Depois *Deploys → Trigger deploy*.

### Arena / dev local
Crie um arquivo `.env.local` na raiz (NÃO suba para o Git):
```
VITE_SUPABASE_URL=https://xxxx.supabase.co
VITE_SUPABASE_ANON_KEY=eyJhbGc...
```

## 3. Como saber se conectou

No canto do dashboard aparece um chip:
- 🟢 **Supabase** → conectado à nuvem
- ⚪ **Demo local** → usando `localStorage`

## Segurança

A chave `anon` pode ir para o cliente sem problema: o Supabase confia nas
políticas RLS do schema, não no segredo da chave. Nunca exponha a `service_role`.
