import { gql, useQuery, useMutation } from "@apollo/client";
import { useState } from "react";

// GraphQL queries & mutations
const GET_CONTACTS = gql`
  query {
    getContacts {
      id
      name
      email
      phone
      address
    }
  }
`;

const ADD_CONTACT = gql`
  mutation ($name: String!, $email: String!, $phone: String!, $address:String) {
    addContact(name: $name, email: $email, phone: $phone, address:$address) {
      id
      name
      email
      phone
      address
    }
  }
`;

const UPDATE_CONTACT = gql`
  mutation ($id: ID!, $name: String!, $email: String!, $phone: String!,$address:String) {
    updateContact(id: $id, name: $name, email: $email, phone: $phone,address:$address) {
      id
      name
      email
      phone
      address
    }
  }
`;

const DELETE_CONTACT = gql`
  mutation ($id: ID!) {
    deleteContact(id: $id)
  }
`;

export default function App() {
  const { data, loading, error } = useQuery(GET_CONTACTS);
  const [addContact] = useMutation(ADD_CONTACT, { refetchQueries: [GET_CONTACTS] });
  const [updateContact] = useMutation(UPDATE_CONTACT, { refetchQueries: [GET_CONTACTS] });
  const [deleteContact] = useMutation(DELETE_CONTACT, { refetchQueries: [GET_CONTACTS] });

  const [form, setForm] = useState({ name: "", email: "", phone: "", address:"" });
  const [editId, setEditId] = useState<string | null>(null);
  const [editForm, setEditForm] = useState({ name: "", email: "", phone: "" ,address:""});

  // Add new contact

  const handleAdd = () => {
    if (!form.name || !form.email || !form.phone) return alert("All fields are required");
    console.log("**",form);
    addContact({ variables: form });
    setForm({ name: "", email: "", phone: "" , address:""});
  };

  // Start editing a contact
  const startEdit = (contact: any) => {
    setEditId(contact.id);
    setEditForm({ name: contact.name, email: contact.email, phone: contact.phone, address:contact.address });
  };

  // Save edited contact
  const handleUpdate = () => {
    if (!editForm.name || !editForm.email || !editForm.phone|| !editForm.address) return alert("All fields are required");
    updateContact({ variables: { id: editId, ...editForm } });
    setEditId(null);
  };

  // Delete operation
  const handleDelete = (id: string) => {
    if (confirm("Are you sure you want to delete this contact?")) {
      deleteContact({ variables: { id } });
    }
  };

  if (loading) return <p>Loading...</p>;
  if (error) return <p>Error: {error.message}</p>;

  return (
    <div style={{ padding: 20 }}>
      <h2>Contact Manager</h2>

      {/* Add Contact Form, giving 3  */}
      <input
        placeholder="Name"
        value={form.name}
        onChange={(e) => setForm({ ...form, name: e.target.value })}
      />
      <input
        placeholder="Email"
        value={form.email}
        onChange={(e) => setForm({ ...form, email: e.target.value })}
      />
      <input
        placeholder="Phone"
        value={form.phone}
        onChange={(e) => setForm({ ...form, phone: e.target.value })}
      />
      <input
        placeholder="Address"
        value={form.address}
        onChange={(e) => setForm({ ...form, address: e.target.value })}
      />
      <button onClick={handleAdd}>Add Contact</button>

      <hr />

      {/* Contact List */}
      {data.getContacts.map((c: any) => (
        <div key={c.id} style={{ marginBottom: 10 }}>
          {editId === c.id ? (
            <>
              <input
                value={editForm.name}
                onChange={(e) => setEditForm({ ...editForm, name: e.target.value })}
              />
              <input
                value={editForm.email}
                onChange={(e) => setEditForm({ ...editForm, email: e.target.value })}
              />
              <input
                value={editForm.phone}
                onChange={(e) => setEditForm({ ...editForm, phone: e.target.value })}
              />
              <input
                value={editForm.address}
                onChange={(e) => setEditForm({ ...editForm, address: e.target.value })}
              />
              <button onClick={handleUpdate}>Save</button>
              <button onClick={() => setEditId(null)}>Cancel</button>
            </>
          ) : (
            <>
              {c.name} | {c.email} | {c.phone} | {c.address}{" "}
              <button onClick={() => startEdit(c)}>Edit</button>
              <button onClick={() => handleDelete(c.id)}>Delete</button>
            </>
          )}
        </div>
      ))}
    </div>
  );
}
