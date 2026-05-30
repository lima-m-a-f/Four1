# four✦suite

> **Plataforma SaaS unificada** com 4 aplicativos interligados: aprender, ensinar, contratar e trabalhar — onde certificados viram oportunidades de renda.

[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)
[![Next.js](https://img.shields.io/badge/Next.js-14-black)](https://nextjs.org)
[![Claude AI](https://img.shields.io/badge/Claude-Sonnet_4-orange)](https://anthropic.com)
[![Status: MVP](https://img.shields.io/badge/Status-MVP-green)](https://github.com)

---

## 🎯 O Problema

O mercado de freelancing e educação online são silos separados. Quem aprende uma habilidade não tem um caminho direto para monetizá-la. Quem quer contratar serviços não sabe se o profissional realmente sabe o que faz.

**four✦suite** resolve isso com um ecossistema fechado onde **certificados emitidos no app de cursos desbloqueiam automaticamente a oferta de serviços no marketplace**, criando um ciclo virtuoso de aprendizado → validação → renda.

---

## 🚀 Os 4 Apps

| App | Função | Quem usa |
|-----|--------|----------|
| 📚 **Aprender** | Matrícula em cursos, progresso e emissão de certificados | Estudantes / Profissionais em transição |
| 🎓 **Ensinar** | Criação, publicação e gestão de cursos | Especialistas / Educadores |
| 💼 **Contratar** | Busca e contratação de serviços verificados | Empresas / Clientes |
| ⚡ **Trabalhar** | Oferta de serviços desbloqueados por certificados | Freelancers / Profissionais |

### 🔗 Como se Interligam

```
 APRENDER → [Conclui curso] → CERTIFICADO
                                    ↓
 TRABALHAR ← [Certificado desbloqueia] ← [Serviço visível]
                                    ↓
 CONTRATAR ← [Cliente encontra profissional verificado]
```

---

## ✨ Funcionalidades MVP

### Core
- [x] Catálogo de cursos com progresso e simulação de conclusão
- [x] Emissão de certificados ao completar cursos
- [x] Certificados desbloqueiam serviços correspondentes no marketplace
- [x] Contratação de serviços com histórico de pedidos
- [x] Publicação de serviços condicionada a certificado válido
- [x] Criação de cursos pelo instrutor com formulário dinâmico
- [x] Dashboard de receita e alunos para instrutores

### AI (Powered by Claude)
- [x] Assistente contextual que lê o perfil e certificados do usuário
- [x] Recomendações de cursos e caminhos de carreira
- [x] Sugestões de serviços a oferecer baseadas nas habilidades

### UX
- [x] Design system dark com identidade visual por app
- [x] Toast notifications para todas as ações
- [x] User profile card na sidebar com certificados ativos
- [x] Responsive grid layout
- [x] Animações CSS suaves (fade-in, transições)

---

## 🛠️ Stack Técnica

```
Frontend:   React 18 + Hooks
Styling:    CSS-in-JS (zero deps)
Fonts:      Bricolage Grotesque + Plus Jakarta Sans (Google Fonts)
AI:         Anthropic Claude claude-sonnet-4-20250514 via REST API
Database:   PostgreSQL (prod) / in-memory state (MVP demo)
Auth:       Planned: Clerk / NextAuth
Payments:   Planned: Stripe Connect (split payments instructor/plataforma)
Storage:    Planned: Supabase Storage (vídeos de cursos)
Deploy:     Vercel / Railway
```

---

## 📁 Estrutura do Projeto

```
four-suite/
├── src/
│   ├── apps/
│   │   ├── LearnApp.jsx       # App de cursos (aluno)
│   │   ├── TeachApp.jsx       # App de cursos (instrutor)
│   │   ├── HireApp.jsx        # App de contratação
│   │   └── WorkApp.jsx        # App de serviços
│   ├── components/
│   │   ├── Sidebar.jsx
│   │   ├── AIPanel.jsx
│   │   ├── CertificateCard.jsx
│   │   └── Toast.jsx
│   ├── store/
│   │   └── db.js              # Estado compartilhado / Zustand
│   ├── styles/
│   │   └── tokens.js          # Design tokens
│   └── App.jsx                # Entry point + routing
├── public/
├── docs/
│   └── architecture.md
├── FourSuite.jsx              # MVP monolítico (demo/concurso)
├── package.json
└── README.md
```

---

## 🚦 Como Rodar

### Demo rápida (apenas React)
```bash
# Cole o FourSuite.jsx em qualquer projeto React
# Ou use no StackBlitz / CodeSandbox

npx create-react-app four-suite
cd four-suite
# Substitua src/App.js pelo conteúdo de FourSuite.jsx
npm start
```

### Setup completo
```bash
git clone https://github.com/seu-usuario/four-suite
cd four-suite
npm install
cp .env.example .env.local
# Adicione ANTHROPIC_API_KEY no .env.local
npm run dev
```

---

## 🔐 Variáveis de Ambiente

```env
ANTHROPIC_API_KEY=sk-ant-...
NEXT_PUBLIC_APP_URL=http://localhost:3000

# Futura produção
DATABASE_URL=postgresql://...
STRIPE_SECRET_KEY=sk_...
STRIPE_WEBHOOK_SECRET=whsec_...
```

---

## 🗺️ Roadmap

### v0.2 (próximo sprint)
- [ ] Autenticação real (Clerk)
- [ ] Banco de dados persistente (Supabase)
- [ ] Upload de módulos de curso (vídeo + PDF)
- [ ] Sistema de avaliações e reviews
- [ ] Chat em tempo real cliente ↔ freelancer

### v0.3
- [ ] Pagamentos com Stripe Connect
- [ ] Repasse automático: 70% instrutor / 30% plataforma
- [ ] App mobile (React Native)
- [ ] Sistema de escrow para serviços

### v1.0
- [ ] Certificados com NFT/blockchain verification
- [ ] Matching com IA (perfil do cliente ↔ perfil do profissional)
- [ ] Analytics de mercado em tempo real (Imply/Apache Druid)
- [ ] API pública para integrações

---

## 💡 Modelo de Negócio

| Fonte | Taxa | Sobre |
|-------|------|-------|
| Transações de serviços | 10% | Valor de cada contrato |
| Venda de cursos | 30% | Revenue share com instrutor |
| Assinatura Pro | R$ 49/mês | Destaque no marketplace + analytics |
| Certificação Empresarial | R$ 299/curso | Emissão de certificados verificados |

---

## 🤝 Contribuindo

```bash
# Fork, clone, branch
git checkout -b feature/minha-feature

# Commit com Conventional Commits
git commit -m "feat(learn): adicionar progresso por módulo"

# PR com descrição clara
```

---

## 📄 Licença

MIT © 2025 four✦suite

---

<p align="center">Feito com ✦ e muito café ☕</p>
