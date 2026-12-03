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
