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
