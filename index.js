// ============================================================
// Mini API de Catálogo com Express
// Atividade Guiada — Desenvolvimento Web 2
// ============================================================
const express = require("express");
const app = express();

// ============================================================
// Dados (Passo 3) — array fixo no código, sem banco de dados
// ============================================================
const produtos = [
  { id: 1, nome: "Teclado mecânico",       categoria: "eletronicos", preco: 250  },
  { id: 2, nome: "Mouse sem fio",          categoria: "eletronicos", preco: 90   },
  { id: 3, nome: "Monitor 24 polegadas",   categoria: "eletronicos", preco: 900  },
  { id: 4, nome: "Cadeira gamer",          categoria: "moveis",      preco: 1200 },
  { id: 5, nome: "Mesa de escritório",     categoria: "moveis",      preco: 650  },
  { id: 6, nome: "Livro de JavaScript",    categoria: "livros",      preco: 80   },
  { id: 7, nome: "Livro de Node.js",       categoria: "livros",      preco: 95   },
  { id: 8, nome: "Fone de ouvido",         categoria: "eletronicos", preco: 150  }
];

// ============================================================
// Middleware global (Passo 6)
// Registra horário, método e URL antes de qualquer rota.
// Deve ficar ACIMA das rotas (a ordem importa).
// ============================================================
app.use((req, res, next) => {
  const hora = new Date().toLocaleTimeString("pt-BR");
  console.log(`[ ${hora} ] ${req.method} ${req.url}`);
  next();
});

// ============================================================
// GET / — rota fixa (Passo 2)
// ============================================================
app.get("/", (req, res) => {
  res.send("Catálogo no ar!");
});

// ============================================================
// GET /produtos/total — DESAFIO 3
// Precisa vir ANTES de /produtos/:id para não ser capturada por ele
// ============================================================
app.get("/produtos/total", (req, res) => {
  res.json({ total: produtos.length });
});

// ============================================================
// GET /produtos — lista com filtros (Passo 5 + Desafios 1, 2 e 4)
// Query strings suportadas:
//   ?categoria=livros     (case-insensitive — Desafio 2)
//   ?limite=3             (validação com parseInt + isNaN)
//   ?precoMax=100         (Desafio 1: filtro por preço máximo)
//   ?ordem=preco          (Desafio 4: ordena do mais barato ao mais caro)
// ============================================================
app.get("/produtos", (req, res) => {
  let resultado = [...produtos]; // cópia para não mexer no original

  // Filtro por categoria (case-insensitive)
  const categoria = req.query.categoria;
  if (categoria) {
    const alvo = String(categoria).toLowerCase();
    resultado = resultado.filter(
      (p) => p.categoria.toLowerCase() === alvo
    );
  }

  // Filtro por preço máximo (Desafio 1)
  if (req.query.precoMax !== undefined) {
    const precoMax = parseInt(req.query.precoMax, 10);
    if (isNaN(precoMax) || precoMax < 0) {
      return res.status(400).json({
        erro: "O preço máximo deve ser um número maior ou igual a zero"
      });
    }
    resultado = resultado.filter((p) => p.preco <= precoMax);
  }

  // Filtro numérico por limite (Passo 5)
  if (req.query.limite !== undefined) {
    const limite = parseInt(req.query.limite, 10);
    if (isNaN(limite) || limite < 1) {
      return res.status(400).json({
        erro: "O limite deve ser um número maior que zero"
      });
    }
    resultado = resultado.slice(0, limite);
  }

  // Ordenação (Desafio 4) — ordena uma cópia
  if (req.query.ordem === "preco") {
    resultado = [...resultado].sort((a, b) => a.preco - b.preco);
  }

  res.json(resultado);
});

// ============================================================
// GET /produtos/:id — parâmetro de rota (Passo 4)
// 400 se o id não for número, 404 se não existir
// ============================================================
app.get("/produtos/:id", (req, res) => {
  const id = parseInt(req.params.id, 10);

  if (isNaN(id)) {
    return res.status(400).json({ erro: "O id deve ser um número" });
  }

  const produto = produtos.find((p) => p.id === id);

  if (!produto) {
    return res.status(404).json({ erro: "Produto não encontrado" });
  }

  res.json(produto);
});

// ============================================================
// 404 em JSON para rotas não mapeadas
// ============================================================
app.use((req, res) => {
  res.status(404).json({ erro: "Rota não encontrada" });
});

// ============================================================
// Inicialização
// ============================================================
app.listen(3000, () => {
  console.log("Servidor rodando em http://localhost:3000");
});
