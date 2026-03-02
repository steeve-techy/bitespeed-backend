const express = require("express");
const { PrismaClient } = require("@prisma/client");

const prisma = new PrismaClient();
const app = express();

app.use(express.json());

app.get("/", (req, res) => {
  res.send("BiteSpeed API Running");
});

app.post("/identify", async (req, res) => {
  try {
    const { email, phoneNumber } = req.body;

    if (!email && !phoneNumber) {
      return res.status(400).json({
        error: "At least one of email or phoneNumber is required"
      });
    }

    // 1️⃣ Find all matching contacts
    const existingContacts = await prisma.contact.findMany({
      where: {
        OR: [
          email ? { email } : undefined,
          phoneNumber ? { phoneNumber } : undefined
        ].filter(Boolean)
      }
    });

    // 2️⃣ If none exist → create PRIMARY
    if (existingContacts.length === 0) {
      const newContact = await prisma.contact.create({
        data: {
          email,
          phoneNumber,
          linkPrecedence: "primary"
        }
      });

      return res.json({
        contact: {
          primaryContactId: newContact.id,
          emails: newContact.email ? [newContact.email] : [],
          phoneNumbers: newContact.phoneNumber ? [newContact.phoneNumber] : [],
          secondaryContactIds: []
        }
      });
    }

    // 3️⃣ Identify all primary contacts
    let primaryContacts = existingContacts.filter(
      contact => contact.linkPrecedence === "primary"
    );

    // If no primary found (edge case), treat oldest as primary
    if (primaryContacts.length === 0) {
      const oldest = existingContacts.sort(
        (a, b) => new Date(a.createdAt) - new Date(b.createdAt)
      )[0];
      primaryContacts = [oldest];
    }

    // 4️⃣ Merge multiple primaries if exist
    primaryContacts.sort(
      (a, b) => new Date(a.createdAt) - new Date(b.createdAt)
    );

    const oldestPrimary = primaryContacts[0];

    if (primaryContacts.length > 1) {
      for (let i = 1; i < primaryContacts.length; i++) {
        await prisma.contact.update({
          where: { id: primaryContacts[i].id },
          data: {
            linkPrecedence: "secondary",
            linkedId: oldestPrimary.id
          }
        });
      }
    }

    const primaryContact = oldestPrimary;

    // 5️⃣ Check if exact combination already exists
    const exactMatch = existingContacts.find(
      contact =>
        contact.email === email &&
        contact.phoneNumber === phoneNumber
    );

    // 6️⃣ If not exact match → create SECONDARY
    if (!exactMatch) {
      await prisma.contact.create({
        data: {
          email,
          phoneNumber,
          linkPrecedence: "secondary",
          linkedId: primaryContact.id
        }
      });
    }

    // 7️⃣ Fetch all related contacts
    const relatedContacts = await prisma.contact.findMany({
      where: {
        OR: [
          { id: primaryContact.id },
          { linkedId: primaryContact.id }
        ]
      }
    });

    // 8️⃣ Extract unique emails
    const emails = [...new Set(
      relatedContacts.map(c => c.email).filter(Boolean)
    )];

    // 9️⃣ Extract unique phone numbers
    const phoneNumbers = [...new Set(
      relatedContacts.map(c => c.phoneNumber).filter(Boolean)
    )];

    // 🔟 Extract secondary IDs
    const secondaryContactIds = relatedContacts
      .filter(c => c.linkPrecedence === "secondary")
      .map(c => c.id);

    // 1️⃣1️⃣ Return final response
    return res.json({
      contact: {
        primaryContactId: primaryContact.id,
        emails,
        phoneNumbers,
        secondaryContactIds
      }
    });

  } catch (error) {
    console.error(error);
    return res.status(500).json({
      error: "Internal server error"
    });
  }
});

app.listen(3000, () => {
  console.log("Server running on http://localhost:3000");
});