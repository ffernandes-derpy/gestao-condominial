# Condo360 – Gestão condominial

PWA em Next.js (App Router) + Supabase, publicado na Vercel.

## Funcionalidades (primeira entrega)
- Login e cadastro de moradores por **código do condomínio**, com aprovação pela administração
- Chamados com foto, categoria, protocolo, alocação de técnico, material previsto e histórico
- Encomendas com foto, **QR Code** de retirada e registro de data, hora e quem retirou
- Comunicados para todo o condomínio ou por bloco, com confirmação de leitura
- Dashboard por perfil (síndico/admin, morador, portaria, técnico)
- Gestão de moradores, papéis, blocos e unidades
- Multicondomínio: todas as tabelas têm `tenant_id` e RLS por condomínio

## Rodar localmente
```bash
npm install
cp .env.example .env.local   # já aponta para o projeto Supabase "Gestão Condominial"
npm run dev
```

## Variáveis de ambiente (Vercel e local)
| Nome | Valor |
|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | URL do projeto Supabase |
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | chave publicável (`sb_publishable_...`) |

A chave publicável é pública por desenho; a segurança vem das políticas RLS do banco.

## Supabase (Authentication → URL Configuration)
- **Site URL**: endereço do app na Vercel
- **Redirect URLs**: `https://SEU-APP.vercel.app/auth/callback`

## Convenção de fotos
- `chamados-fotos/<id do usuário>/<arquivo>.jpg`
- `correspondencias-fotos/<tenant_id>/<arquivo>.jpg`
