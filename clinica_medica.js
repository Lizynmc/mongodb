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
