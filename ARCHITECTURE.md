# Arquitetura — four✦suite

## Visão Geral

```
┌─────────────────────────────────────────────────────────────┐
│                      four✦suite                             │
│                                                             │
│  ┌──────────┐  ┌──────────┐  ┌──────────┐  ┌──────────┐  │
│  │ 📚 Learn │  │ 🎓 Teach │  │ 💼 Hire  │  │ ⚡ Work  │  │
│  └────┬─────┘  └────┬─────┘  └────┬─────┘  └────┬─────┘  │
│       │              │              │              │         │
│  ─────┴──────────────┴──────────────┴──────────────┴─────  │
│                   SHARED DATABASE LAYER                     │
│  ─────────────────────────────────────────────────────────  │
│   Users · Courses · Certificates · Services · Transactions  │
└─────────────────────────────────────────────────────────────┘
```

## Fluxo de Dados Principal

```
User → Enroll(Course) → Progress → Complete → Certificate
Certificate → Unlock(Service) → Publish(Service) → Orders
Orders → Revenue → Instructor Revenue Share
```

## Entidades do Banco de Dados

### users
```sql
CREATE TABLE users (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name        VARCHAR(100) NOT NULL,
  email       VARCHAR(255) UNIQUE NOT NULL,
  avatar_url  TEXT,
  role        VARCHAR(20) DEFAULT 'learner', -- learner | instructor | client
  created_at  TIMESTAMP DEFAULT NOW()
);
```

### courses
```sql
CREATE TABLE courses (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title       VARCHAR(200) NOT NULL,
  description TEXT,
  category    VARCHAR(50),
  price       DECIMAL(10,2) NOT NULL,
  hours       INTEGER,
  instructor_id UUID REFERENCES users(id),
  cert_name   VARCHAR(100), -- nome do certificado emitido
  status      VARCHAR(20) DEFAULT 'draft', -- draft | active | archived
  created_at  TIMESTAMP DEFAULT NOW()
);
```

### enrollments
```sql
CREATE TABLE enrollments (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id     UUID REFERENCES users(id),
  course_id   UUID REFERENCES courses(id),
  progress    INTEGER DEFAULT 0, -- 0-100
  completed   BOOLEAN DEFAULT FALSE,
  enrolled_at TIMESTAMP DEFAULT NOW(),
  completed_at TIMESTAMP,
  UNIQUE(user_id, course_id)
);
```

### certificates
```sql
CREATE TABLE certificates (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id     UUID REFERENCES users(id),
  course_id   UUID REFERENCES courses(id),
  cert_name   VARCHAR(100) NOT NULL,
  issued_at   TIMESTAMP DEFAULT NOW(),
  hash        VARCHAR(64), -- verificação blockchain futura
  UNIQUE(user_id, course_id)
);
```

### services
```sql
CREATE TABLE services (
  id           UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  provider_id  UUID REFERENCES users(id),
  title        VARCHAR(200) NOT NULL,
  description  TEXT,
  price        DECIMAL(10,2) NOT NULL,
  delivery_days INTEGER,
  required_cert_id UUID REFERENCES courses(id), -- certificado exigido
  status       VARCHAR(20) DEFAULT 'active',
  created_at   TIMESTAMP DEFAULT NOW()
);
```

### orders
```sql
CREATE TABLE orders (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  client_id   UUID REFERENCES users(id),
  service_id  UUID REFERENCES services(id),
  amount      DECIMAL(10,2) NOT NULL,
  status      VARCHAR(30) DEFAULT 'pending', -- pending | in_progress | delivered | completed
  created_at  TIMESTAMP DEFAULT NOW(),
  completed_at TIMESTAMP
);
```

## API Routes (Next.js)

```
GET    /api/courses              → lista cursos
POST   /api/courses              → criar curso (instructor)
POST   /api/enrollments          → matricular
PATCH  /api/enrollments/:id      → atualizar progresso
POST   /api/certificates         → emitir certificado (após conclusão)
GET    /api/services             → listar serviços (com filtros)
POST   /api/services             → criar serviço (requer certificado)
POST   /api/orders               → contratar serviço
GET    /api/users/:id/profile    → perfil completo com certificados
```

## Regra de Negócio Central

```javascript
// Ao publicar um serviço, verificar certificado
async function createService(userId, serviceData) {
  const { requiredCertId } = serviceData;
  
  const cert = await db.certificates.findOne({
    where: { userId, courseId: requiredCertId }
  });
  
  if (!cert) {
    throw new Error('CERTIFICATE_REQUIRED');
  }
  
  return db.services.create({ ...serviceData, providerId: userId });
}
```

## AI Integration

O assistente Claude é chamado com contexto do usuário:

```javascript
const systemPrompt = `
  Você é o assistente da four✦suite.
  Perfil do usuário:
  - Certificados: ${user.certificates.map(c => c.name).join(', ')}
  - Cursos em andamento: ${user.enrollments.filter(e => !e.completed).map(e => e.course.title).join(', ')}
  - Serviços oferecidos: ${user.services.length}
  
  Ajude com recomendações de cursos, dicas de carreira e como maximizar a renda na plataforma.
`;
```
