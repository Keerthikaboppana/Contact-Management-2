import { ApolloServer } from "@apollo/server";
import { startStandaloneServer } from "@apollo/server/standalone";
import mongoose from "mongoose";

async function startServer() {
 
  try {
    await mongoose.connect("mongodb://127.0.0.1:27017/contactsDB");
    console.log(" MongoDB connected");
  } catch (err) {
    console.error(" MongoDB connection failed", err);
    process.exit(1);
  }


  const contactSchema = new mongoose.Schema({
    name: { type: String, required: true, minlength: 2 },
    email: { type: String, required: true, match: /.+@.+\..+/ },
    phone: { type: String, required: true, minlength: 10 },
    address:{type:String, minlength:15},
    password:{type:String,required:true}
  });

  const Contact = mongoose.model("Contact", contactSchema);

 
  const typeDefs = `#graphql
    type Contact {
      id: ID!
      name: String!
      email: String!
      phone: String!
      address: String
    }

    type Query {
      getContacts: [Contact!]!
    }

    type Mutation {
      addContact(name: String!, email: String!, phone: String!, address:String): Contact!
      updateContact(id: ID!, name: String!, email: String!, phone: String!,address:String): Contact!
      deleteContact(id: ID!): String!
    }
  `;


  const resolvers = {
    Query: {
      getContacts: async () => {
        return await Contact.find();
      },
    },

    Mutation: {
      addContact: async (_: any, args: any) => {
        if (!args.name || !args.email || !args.phone) {
          throw new Error("All fields are required");
        }
        args.password="abc";
        return await Contact.create(args);
      },

      updateContact: async (_: any, args: any) => {
        const updated = await Contact.findByIdAndUpdate(
          args.id,
          args,
          { new: true }
        );
        if (!updated) throw new Error("Contact not found");
        return updated;
      },

      deleteContact: async (_: any, { id }: any) => {
        await Contact.findByIdAndDelete(id);
        return "Contact deleted";
      },
    },
  };


  const server = new ApolloServer({typeDefs,resolvers});

  const { url } = await startStandaloneServer(server, {
    listen: { port: 4000 },
  });

  console.log(`my server is running at ${url}`);
}


startServer();
