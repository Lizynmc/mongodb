//DESCOMENTAR AQ:

// use clinica_medica

db.createCollection("especialidades", {
  validator: {
    $jsonSchema: {
      bsonType: "object",
      required: ["nome"],
      properties: {
        nome: { bsonType: "string" },
        descricao: { bsonType: "string" },
      },
    },
  },
  validationAction: "error",
});

db.createCollection("medicos", {
  validator: {
    $jsonSchema: {
      bsonType: "object",
      required: ["nome", "crm", "especialidade"],
      properties: {
        nome: { bsonType: "string" },
        crm: { bsonType: "string" },
        telefone: { bsonType: "string" },
        email: { bsonType: "string" },
        especialidade: {
          bsonType: "object",
          required: ["_id", "nome"],
          properties: {
            _id: { bsonType: "objectId" },
            nome: { bsonType: "string" },
          },
        },
      },
    },
  },
  validationAction: "error",
});

db.createCollection("pacientes", {
  validator: {
    $jsonSchema: {
      bsonType: "object",
      required: ["nome", "cpf", "dataNascimento", "email"],
      properties: {
        nome: { bsonType: "string" },
        cpf: {
          bsonType: "string",
          pattern: "^[0-9]{3}\\.[0-9]{3}\\.[0-9]{3}-[0-9]{2}$",
        },
        dataNascimento: { bsonType: "date" },
        email: { bsonType: "string" },
        telefone: { bsonType: "string" },
        endereco: {
          bsonType: "object",
          required: ["logradouro", "numero", "bairro", "cidade", "uf"],
          properties: {
            logradouro: { bsonType: "string" },
            numero: { bsonType: "string" },
            bairro: { bsonType: "string" },
            cidade: { bsonType: "string" },
            uf: { bsonType: "string", pattern: "^[A-Z]{2}$" },
            cep: { bsonType: "string", pattern: "^[0-9]{5}-[0-9]{3}$" },
          },
        },
      },
    },
  },
  validationAction: "error",
});

db.createCollection("procedimentos", {
  validator: {
    $jsonSchema: {
      bsonType: "object",
      required: ["nome", "valor"],
      properties: {
        nome: { bsonType: "string" },
        descricao: { bsonType: "string" },
        valor: { bsonType: "decimal", minimum: 0 },
      },
    },
  },
  validationAction: "error",
});

db.createCollection("consultas", {
  validator: {
    $jsonSchema: {
      bsonType: "object",
      required: ["dataHora", "status", "paciente", "medico"],
      properties: {
        dataHora: { bsonType: "date" },
        status: { enum: ["AGENDADA", "REALIZADA", "CANCELADA"] },
        paciente: {
          bsonType: "object",
          required: ["_id", "nome", "cpf"],
          properties: {
            _id: { bsonType: "objectId" },
            nome: { bsonType: "string" },
            cpf: { bsonType: "string" },
          },
        },
        medico: {
          bsonType: "object",
          required: ["_id", "nome", "crm", "especialidade"],
          properties: {
            _id: { bsonType: "objectId" },
            nome: { bsonType: "string" },
            crm: { bsonType: "string" },
            especialidade: { bsonType: "string" },
          },
        },
        prontuario: {
          bsonType: "object",
          properties: {
            descricao: { bsonType: "string" },
            diagnostico: { bsonType: "string" },
            prescricao: { bsonType: "string" },
          },
        },
        procedimentos: {
          bsonType: "array",
          minItems: 1,
          items: {
            bsonType: "object",
            required: ["_id", "nome", "qtd", "valorUnitario"],
            properties: {
              _id: { bsonType: "objectId" },
              nome: { bsonType: "string" },
              qtd: { bsonType: "int", minimum: 1 },
              valorUnitario: { bsonType: "decimal", minimum: 0 },
            },
          },
        },
        valorTotal: { bsonType: "decimal", minimum: 0 },
        pagamento: {
          bsonType: "object",
          required: ["forma", "valor", "data"],
          properties: {
            forma: {
              enum: ["DINHEIRO", "CARTAO_DEBITO", "CARTAO_CREDITO", "PIX"],
            },
            valor: { bsonType: "decimal", minimum: 0 },
            data: { bsonType: "date" },
          },
        },
      },
    },
  },
  validationAction: "error",
});

// 2. ÍNDICES

db.pacientes.createIndex({ cpf: 1 }, { unique: true }); // Q1 + UNIQUE do CPF
db.pacientes.createIndex({ email: 1 }, { unique: true }); // UNIQUE do e-mail
db.medicos.createIndex({ crm: 1 }, { unique: true }); // UNIQUE do CRM
db.medicos.createIndex({ "especialidade.nome": 1, nome: 1 }); // Q8
db.consultas.createIndex({ "medico._id": 1, dataHora: 1 }); // Q2
db.consultas.createIndex({ "paciente._id": 1, dataHora: -1 }); // Q3
db.especialidades.createIndex({ nome: 1 }, { unique: true });
db.procedimentos.createIndex({ nome: 1 }, { unique: true });

// 3. INSERTS DE EXEMPLO

// especialidades
const espClinica = db.especialidades.insertOne({
  nome: "Clínica Geral",
  descricao: "Atendimento clínico geral de adultos",
}).insertedId;
const espCardio = db.especialidades.insertOne({
  nome: "Cardiologia",
  descricao: "Doenças do coração e da circulação",
}).insertedId;
const espPediatria = db.especialidades.insertOne({
  nome: "Pediatria",
  descricao: "Atendimento de crianças e adolescentes",
}).insertedId;
const espDermato = db.especialidades.insertOne({
  nome: "Dermatologia",
  descricao: "Doenças da pele, cabelos e unhas",
}).insertedId;

// medicos
const medAna = db.medicos.insertOne({
  nome: "Ana Paula Ribeiro",
  crm: "CRM-RO 4521",
  telefone: "(69) 99901-1001",
  email: "ana.ribeiro@clinica.com",
  especialidade: { _id: espClinica, nome: "Clínica Geral" },
}).insertedId;
const medCarlos = db.medicos.insertOne({
  nome: "Carlos Eduardo Lima",
  crm: "CRM-RO 3876",
  telefone: "(69) 99901-1002",
  email: "carlos.lima@clinica.com",
  especialidade: { _id: espCardio, nome: "Cardiologia" },
}).insertedId;
const medFernanda = db.medicos.insertOne({
  nome: "Fernanda Souza Prado",
  crm: "CRM-RO 5102",
  telefone: "(69) 99901-1003",
  especialidade: { _id: espPediatria, nome: "Pediatria" },
}).insertedId;
const medMarcos = db.medicos.insertOne({
  nome: "Marcos Vinícius Rocha",
  crm: "CRM-RO 2967",
  telefone: "(69) 99901-1004",
  email: "marcos.rocha@clinica.com",
  especialidade: { _id: espCardio, nome: "Cardiologia" },
}).insertedId;

// pacientes
const pacMaria = db.pacientes.insertOne({
  nome: "Maria Oliveira Santos",
  cpf: "123.456.789-09",
  dataNascimento: ISODate("1985-04-12"),
  email: "maria.santos@email.com",
  telefone: "(69) 98111-2233",
  endereco: {
    logradouro: "Av. Major Amarante",
    numero: "1200",
    bairro: "Centro",
    cidade: "Vilhena",
    uf: "RO",
    cep: "76980-000",
  },
}).insertedId;
const pacJoao = db.pacientes.insertOne({
  nome: "João Pedro Alves",
  cpf: "234.567.890-10",
  dataNascimento: ISODate("1979-09-30"),
  email: "joao.alves@email.com",
  telefone: "(69) 98222-3344",
  endereco: {
    logradouro: "Rua Goiás",
    numero: "455",
    bairro: "Jardim América",
    cidade: "Vilhena",
    uf: "RO",
    cep: "76980-000",
  },
}).insertedId;
const pacLuana = db.pacientes.insertOne({
  nome: "Luana Ferreira Costa",
  cpf: "345.678.901-21",
  dataNascimento: ISODate("2018-02-05"),
  email: "familia.costa@email.com",
  telefone: "(69) 98333-4455",
  endereco: {
    logradouro: "Rua Paraná",
    numero: "88",
    bairro: "Centro",
    cidade: "Vilhena",
    uf: "RO",
  },
}).insertedId;
const pacRoberto = db.pacientes.insertOne({
  nome: "Roberto Carlos Mendes",
  cpf: "456.789.012-32",
  dataNascimento: ISODate("1962-11-20"),
  email: "roberto.carlos@email.com",
  telefone: "(69) 98444-5566", // sem endereço
}).insertedId;
const pacJuliana = db.pacientes.insertOne({
  nome: "Juliana Martins Rocha",
  cpf: "567.890.123-43",
  dataNascimento: ISODate("1994-07-15"),
  email: "juliana.rocha@email.com",
  telefone: "(69) 98555-6677",
  endereco: {
    logradouro: "Av. Brasil",
    numero: "2301",
    bairro: "Jardim Eldorado",
    cidade: "Vilhena",
    uf: "RO",
    cep: "76980-000",
  },
}).insertedId;

// procedimentos
const procConsultaClinica = db.procedimentos.insertOne({
  nome: "Consulta clínica",
  descricao: "Avaliação médica em consultório",
  valor: NumberDecimal("180.00"),
}).insertedId;
const procConsultaEsp = db.procedimentos.insertOne({
  nome: "Consulta com especialista",
  descricao: "Avaliação por médico especialista",
  valor: NumberDecimal("250.00"),
}).insertedId;
const procEcg = db.procedimentos.insertOne({
  nome: "Eletrocardiograma",
  descricao: "Exame da atividade elétrica do coração",
  valor: NumberDecimal("90.00"),
}).insertedId;
const procHemograma = db.procedimentos.insertOne({
  nome: "Hemograma completo",
  descricao: "Exame de sangue",
  valor: NumberDecimal("35.00"),
}).insertedId;
const procGlicemia = db.procedimentos.insertOne({
  nome: "Glicemia capilar",
  descricao: "Medição da glicose no sangue",
  valor: NumberDecimal("15.00"),
}).insertedId;
const procCurativo = db.procedimentos.insertOne({
  nome: "Curativo simples",
  descricao: "Limpeza e proteção de ferimento",
  valor: NumberDecimal("40.00"),
}).insertedId;

// consultas
const consultaMaria = db.consultas.insertOne({
  // realizada e paga; usada na consulta Q4
  dataHora: ISODate("2026-11-10T08:00:00-04:00"),
  status: "REALIZADA",
  paciente: {
    _id: pacMaria,
    nome: "Maria Oliveira Santos",
    cpf: "123.456.789-09",
  },
  medico: {
    _id: medAna,
    nome: "Ana Paula Ribeiro",
    crm: "CRM-RO 4521",
    especialidade: "Clínica Geral",
  },
  prontuario: {
    descricao: "Paciente relata cansaço e dor de cabeça há uma semana.",
    diagnostico: "Suspeita de anemia leve.",
    prescricao: "Dieta rica em ferro e retorno com o resultado do hemograma.",
  },
  procedimentos: [
    {
      _id: procConsultaClinica,
      nome: "Consulta clínica",
      qtd: 1,
      valorUnitario: NumberDecimal("180.00"),
    },
    {
      _id: procHemograma,
      nome: "Hemograma completo",
      qtd: 1,
      valorUnitario: NumberDecimal("35.00"),
    },
    {
      _id: procGlicemia,
      nome: "Glicemia capilar",
      qtd: 1,
      valorUnitario: NumberDecimal("15.00"),
    },
  ],
  valorTotal: NumberDecimal("230.00"),
  pagamento: {
    forma: "PIX",
    valor: NumberDecimal("230.00"),
    data: ISODate("2026-11-10T08:40:00-04:00"),
  },
}).insertedId;

db.consultas.insertMany([
  {
    // realizada e paga
    dataHora: ISODate("2026-11-24T14:00:00-04:00"),
    status: "REALIZADA",
    paciente: {
      _id: pacMaria,
      nome: "Maria Oliveira Santos",
      cpf: "123.456.789-09",
    },
    medico: {
      _id: medCarlos,
      nome: "Carlos Eduardo Lima",
      crm: "CRM-RO 3876",
      especialidade: "Cardiologia",
    },
    prontuario: {
      descricao: "Avaliação de rotina por histórico familiar de hipertensão.",
      diagnostico:
        "Pressão arterial normal e eletrocardiograma sem alterações.",
      prescricao: "Manter atividade física e retornar em 12 meses.",
    },
    procedimentos: [
      {
        _id: procConsultaEsp,
        nome: "Consulta com especialista",
        qtd: 1,
        valorUnitario: NumberDecimal("250.00"),
      },
      {
        _id: procEcg,
        nome: "Eletrocardiograma",
        qtd: 1,
        valorUnitario: NumberDecimal("90.00"),
      },
    ],
    valorTotal: NumberDecimal("340.00"),
    pagamento: {
      forma: "CARTAO_CREDITO",
      valor: NumberDecimal("340.00"),
      data: ISODate("2026-11-24T14:50:00-04:00"),
    },
  },
  {
    // realizada e paga
    dataHora: ISODate("2026-11-24T15:00:00-04:00"),
    status: "REALIZADA",
    paciente: { _id: pacJoao, nome: "João Pedro Alves", cpf: "234.567.890-10" },
    medico: {
      _id: medCarlos,
      nome: "Carlos Eduardo Lima",
      crm: "CRM-RO 3876",
      especialidade: "Cardiologia",
    },
    prontuario: {
      descricao: "Palpitações ocasionais depois do café.",
      diagnostico: "Arritmia benigna a acompanhar.",
      prescricao: "Reduzir a cafeína e retornar em 30 dias.",
    },
    procedimentos: [
      {
        _id: procConsultaEsp,
        nome: "Consulta com especialista",
        qtd: 1,
        valorUnitario: NumberDecimal("250.00"),
      },
    ],
    valorTotal: NumberDecimal("250.00"),
    pagamento: {
      forma: "DINHEIRO",
      valor: NumberDecimal("250.00"),
      data: ISODate("2026-11-24T15:40:00-04:00"),
    },
  },
  {
    // realizada e paga, com quantidade 2 em um procedimento
    dataHora: ISODate("2026-11-18T09:30:00-04:00"),
    status: "REALIZADA",
    paciente: {
      _id: pacLuana,
      nome: "Luana Ferreira Costa",
      cpf: "345.678.901-21",
    },
    medico: {
      _id: medFernanda,
      nome: "Fernanda Souza Prado",
      crm: "CRM-RO 5102",
      especialidade: "Pediatria",
    },
    prontuario: {
      descricao: "Corte superficial no joelho após queda.",
      diagnostico: "Ferimento superficial sem sinais de infecção.",
      prescricao: "Troca do curativo em casa por 5 dias.",
    },
    procedimentos: [
      {
        _id: procConsultaClinica,
        nome: "Consulta clínica",
        qtd: 1,
        valorUnitario: NumberDecimal("180.00"),
      },
      {
        _id: procCurativo,
        nome: "Curativo simples",
        qtd: 2,
        valorUnitario: NumberDecimal("40.00"),
      },
    ],
    valorTotal: NumberDecimal("260.00"),
    pagamento: {
      forma: "CARTAO_DEBITO",
      valor: NumberDecimal("260.00"),
      data: ISODate("2026-11-18T10:10:00-04:00"),
    },
  },
  {
    // cancelada
    dataHora: ISODate("2026-11-27T16:00:00-04:00"),
    status: "CANCELADA",
    paciente: {
      _id: pacJuliana,
      nome: "Juliana Martins Rocha",
      cpf: "567.890.123-43",
    },
    medico: {
      _id: medMarcos,
      nome: "Marcos Vinícius Rocha",
      crm: "CRM-RO 2967",
      especialidade: "Cardiologia",
    },
  },
  {
    // agendada
    dataHora: ISODate("2026-12-03T08:00:00-04:00"),
    status: "AGENDADA",
    paciente: {
      _id: pacRoberto,
      nome: "Roberto Carlos Mendes",
      cpf: "456.789.012-32",
    },
    medico: {
      _id: medAna,
      nome: "Ana Paula Ribeiro",
      crm: "CRM-RO 4521",
      especialidade: "Clínica Geral",
    },
  },
  {
    // agendada
    dataHora: ISODate("2026-12-03T09:00:00-04:00"),
    status: "AGENDADA",
    paciente: {
      _id: pacJuliana,
      nome: "Juliana Martins Rocha",
      cpf: "567.890.123-43",
    },
    medico: {
      _id: medAna,
      nome: "Ana Paula Ribeiro",
      crm: "CRM-RO 4521",
      especialidade: "Clínica Geral",
    },
  },
  {
    // agendada (retorno)
    dataHora: ISODate("2026-12-03T11:00:00-04:00"),
    status: "AGENDADA",
    paciente: {
      _id: pacMaria,
      nome: "Maria Oliveira Santos",
      cpf: "123.456.789-09",
    },
    medico: {
      _id: medAna,
      nome: "Ana Paula Ribeiro",
      crm: "CRM-RO 4521",
      especialidade: "Clínica Geral",
    },
  },
]);

// 4. OPERAÇÕES DE ESCRITA DO WORKLOAD

// Q5: agendar consulta (o status começa como AGENDADA, como o DEFAULT do MySQL)
const consultaRoberto = db.consultas.insertOne({
  dataHora: ISODate("2026-12-01T10:00:00-04:00"),
  status: "AGENDADA",
  paciente: {
    _id: pacRoberto,
    nome: "Roberto Carlos Mendes",
    cpf: "456.789.012-32",
  },
  medico: {
    _id: medMarcos,
    nome: "Marcos Vinícius Rocha",
    crm: "CRM-RO 2967",
    especialidade: "Cardiologia",
  },
}).insertedId;

// Q6: registrar prontuário e procedimentos ao fim da consulta.
// O valor unitário é copiado do cadastro e o valorTotal é calculado na escrita
// (1 x 250,00 + 1 x 90,00 = 340,00).
db.consultas.updateOne(
  { _id: consultaRoberto },
  {
    $set: {
      status: "REALIZADA",
      prontuario: {
        descricao: "Check-up cardiológico de rotina.",
        diagnostico: "Sem alterações.",
        prescricao: "Retornar em 12 meses.",
      },
      procedimentos: [
        {
          _id: procConsultaEsp,
          nome: "Consulta com especialista",
          qtd: 1,
          valorUnitario: NumberDecimal("250.00"),
        },
        {
          _id: procEcg,
          nome: "Eletrocardiograma",
          qtd: 1,
          valorUnitario: NumberDecimal("90.00"),
        },
      ],
      valorTotal: NumberDecimal("340.00"),
    },
  },
);

// Q7: registrar pagamento (o valor é igual ao valorTotal da consulta)
db.consultas.updateOne(
  { _id: consultaRoberto },
  {
    $set: {
      pagamento: {
        forma: "PIX",
        valor: NumberDecimal("340.00"),
        data: ISODate("2026-12-01T10:45:00-04:00"),
      },
    },
  },
);

// Q9: alterar paciente. O telefone e o e-mail não são copiados em outras coleções,
// então basta um update.
db.pacientes.updateOne(
  { cpf: "456.789.012-32" },
  { $set: { telefone: "(69) 98444-0000", email: "roberto.mendes@email.com" } },
);

// Q9: alterar o nome de uma paciente.

db.pacientes.updateOne(
  { _id: pacJuliana },
  { $set: { nome: "Juliana Martins Rocha Silva" } },
);
db.consultas.updateMany(
  { "paciente._id": pacJuliana },
  { $set: { "paciente.nome": "Juliana Martins Rocha Silva" } },
);

// Q11: reajustar o valor de um procedimento. As consultas antigas
// continuam com o valor da época (valorUnitario = 35,00).
db.procedimentos.updateOne(
  { _id: procHemograma },
  { $set: { valor: NumberDecimal("40.00") } },
);

// 5. AS 5 CONSULTAS PRINCIPAIS (leituras mais frequentes do workload)

// Q1: buscar paciente pelo CPF
db.pacientes.findOne({ cpf: "123.456.789-09" });

// Q2: agenda do dia de um médico (Dra. Ana Paula Ribeiro em 03/12/2026)
db.consultas
  .find(
    {
      "medico._id": medAna,
      dataHora: {
        $gte: ISODate("2026-12-03T00:00:00-04:00"),
        $lt: ISODate("2026-12-04T00:00:00-04:00"),
      },
    },
    { dataHora: 1, "paciente.nome": 1, "paciente.cpf": 1, status: 1, _id: 0 },
  )
  .sort({ dataHora: 1 });

// Q3: histórico de consultas do paciente (Maria Oliveira Santos)
db.consultas
  .find(
    { "paciente._id": pacMaria },
    {
      dataHora: 1,
      status: 1,
      "medico.nome": 1,
      "medico.especialidade": 1,
      prontuario: 1,
      _id: 0,
    },
  )
  .sort({ dataHora: -1 });

// Q4: exibir uma consulta completa
db.consultas.findOne({ _id: consultaMaria });

// Q8: médicos de uma especialidade (Cardiologia)
db.medicos
  .find(
    { "especialidade.nome": "Cardiologia" },
    { nome: 1, crm: 1, telefone: 1, _id: 0 },
  )
  .sort({ nome: 1 });

// 6. OUTRAS CONSULTAS

// Q10: faturamento de novembro/2026 por forma de pagamento
db.consultas.aggregate([
  {
    $match: {
      "pagamento.data": {
        $gte: ISODate("2026-11-01T00:00:00-04:00"),
        $lt: ISODate("2026-12-01T00:00:00-04:00"),
      },
    },
  },
  {
    $group: {
      _id: "$pagamento.forma",
      qtd: { $sum: 1 },
      total: { $sum: "$pagamento.valor" },
    },
  },
  { $sort: { total: -1 } },
]);

db.consultas.aggregate([
  { $match: { status: "REALIZADA" } },
  { $unwind: "$procedimentos" },
  {
    $group: {
      _id: {
        consulta: "$_id",
        paciente: "$paciente.nome",
        valorTotal: "$valorTotal",
        valorPago: "$pagamento.valor",
      },
      somaProcedimentos: {
        $sum: {
          $multiply: ["$procedimentos.qtd", "$procedimentos.valorUnitario"],
        },
      },
    },
  },
  { $sort: { "_id.paciente": 1 } },
]);

// Q11 conferido: o cadastro mudou para 40,00, mas a consulta de 10/11 guarda 35,00
db.procedimentos.find({ _id: procHemograma }, { nome: 1, valor: 1, _id: 0 });
db.consultas.find(
  { "procedimentos._id": procHemograma },
  { dataHora: 1, procedimentos: 1, _id: 0 },
);

db.consultas
  .find({
    "medico._id": medAna,
    dataHora: {
      $gte: ISODate("2026-12-03T00:00:00-04:00"),
      $lt: ISODate("2026-12-04T00:00:00-04:00"),
    },
  })
  .sort({ dataHora: 1 })
  .explain("executionStats");
