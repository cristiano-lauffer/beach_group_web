# ADR 1: BeachGroup - Gerenciamento de quadras de beach tennis* **Status:** Aceito* **Data:** 2026-08-21* **Decisores:** Cristiano Serafim, Daniel Rodrigues, Vitória Fortes

## 1. Contexto
A aplicação requer uma interface Web desacoplada para consumir a Web API desenvolvida em .NET 10.
O prazo de entrega do projeto é de 8 semanas. A equipe possui conhecimento prévio em HTML/
JavaScript básico, bem como C#.

## 2. Opções Consideradas
* *Opção 1 (Angular):* Oferece uma estrutura robusta e padronizada, mas possui uma curva de
aprendizado alta exigindo TypeScript estrito e Injeção de Dependência.

* *Opção 2 (React):* Altamente popular e flexível, porém exige a montagem manual da pilha de
bibliotecas (roteamento, formulários) e o aprendizado de JSX e estado funcional.

* *Opção 3 (Vue.js 3 - Composition API):* Oferece reatividade simples via Proxies, excelente
documentação oficial e integração nativa com o Vue Router sem necessidade de bibliotecas externas
complexas.

## 3. Decisão
Escolhemos o *React*, pois alguns dos componentes do grupo tem conhecimento prévio e sua fexibilidade de trabalho.

## 4. Consequências
### Positivas:
* Rapidez no desenvolvimento da interface (curva de aprendizado rápida).

* Código HTML/CSS fácil de manter e entender por todos os integrantes do grupo.
* Ótimo para utilização de blocos reutilizáveis
### Negativas / Riscos (Trade-offs):
* Mitigação: Utilizaremos Swagger para produtividade e testes em tempo de desenvolvimento

---

## Como rodar o front

Pré-requisitos: Node.js 20.19+ (ou 22.12+) e a API (`beach_group_api`) rodando em `http://localhost:5000`.

```bash
npm install
npm run dev
```

O site abre em http://localhost:5173. Essa porta já está liberada no CORS da API.

Para apontar para outro endereço da API, crie um arquivo `.env` na raiz com:

```
VITE_API_URL=http://localhost:5000/api
```

### Telas

| Rota | O que faz |
|---|---|
| `/` | Página inicial |
| `/cadastro` | Cadastro de novo usuário |
| `/login` | Login. Salva o token JWT e os dados do usuário no localStorage |
| `/usuario` | Área logada: dados do usuário, usuários, quadras (cadastrar, editar, excluir) e reservas (reservar, listar, cancelar) |

Se o token vencer (8h), qualquer chamada à API retorna 401 e o site volta para o login.
