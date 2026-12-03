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
