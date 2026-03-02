# BiteSpeed Backend Task – Identity Reconciliation API

## 🚀 Overview

This project is a solution to the BiteSpeed Backend Engineering assignment.

It implements an Identity Reconciliation API that links contacts based on email and/or phone number.

When multiple contacts share common information, they are merged under a single primary contact while maintaining secondary links.

---

## 🛠 Tech Stack

- Node.js (v20 LTS)
- Express.js
- PostgreSQL
- Prisma ORM

---

## 📦 Installation & Setup

### 1️⃣ Clone the repository

```bash
git clone https://github.com/steeve-techy/bitespeed-backend.git
cd bitespeed-backend
```

### 2️⃣ Install dependencies

```bash
npm install
```

### 3️⃣ Setup environment variables

Create a `.env` file in the root directory:

```env
DATABASE_URL="postgresql://postgres:yourpassword@localhost:5432/bitespeed"
```

### 4️⃣ Run Prisma migrations

```bash
npx prisma migrate dev
npx prisma generate
```

### 5️⃣ Start the server

```bash
npm run dev
```

Server runs at:

```
http://localhost:3000
```

---

## 📌 API Endpoint

### POST `/identify`

#### Request Body

```json
{
  "email": "abc@test.com",
  "phoneNumber": "1111111111"
}
```

Both fields are optional but at least one must be provided.

---

## ✅ Response Format

```json
{
  "contact": {
    "primaryContactId": 1,
    "emails": [
      "abc@test.com",
      "xyz@test.com"
    ],
    "phoneNumbers": [
      "1111111111",
      "2222222222"
    ],
    "secondaryContactIds": [
      2,
      3
    ]
  }
}
```

---

## 🔄 Business Logic

- If no contact exists → Create new primary contact.
- If contact exists → Return consolidated contact.
- If new information links two primary contacts → 
  - Oldest contact becomes primary
  - New contact becomes secondary
- Secondary contacts are linked using `linkedId`.

---

## 🗄 Database Schema

Contact model:

- id (Primary Key)
- phoneNumber (String, optional)
- email (String, optional)
- linkedId (Integer, nullable)
- linkPrecedence (primary | secondary)
- createdAt
- updatedAt
- deletedAt

---

## 🧪 Testing

You can test using:

- Postman
- Thunder Client (VS Code)
- curl

Example:

```bash
curl -X POST http://localhost:3000/identify \
-H "Content-Type: application/json" \
-d '{"email":"abc@test.com","phoneNumber":"1111111111"}'
```

---

## 📌 Assumptions

- Oldest contact is treated as primary during merges.
- Soft delete supported via `deletedAt`.
- No authentication required.

---

## 👨‍💻 Author

Steeve C Baby  
Backend Engineering Intern Assignment Submission

---

## 🎯 Status

✔ Fully working  
✔ All 3 cases handled  
✔ Ready for evaluation
