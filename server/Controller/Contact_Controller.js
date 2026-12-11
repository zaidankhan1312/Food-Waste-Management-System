import Contact from "../Models/Contact_model.js";
import User from "../Models/user_model.js"; // Make sure this path is correct
import nodemailer from 'nodemailer';

// Email transporter setup
const transporter = nodemailer.createTransport({
  service: 'gmail',
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASSWORD
  }
});

// 📨 Create new contact message
const createContact = async (req, res) => {
  try {
    const { name, email, phone, userType, organization, message } = req.body;

    if (!name || !email || !userType || !message) {
      return res.status(400).json({ msg: "All required fields must be filled" });
    }

    const emailRegex = /^\w+([\.-]?\w+)*@\w+([\.-]?\w+)*(\.\w{2,3})+$/;
    if (!emailRegex.test(email)) {
      return res.status(400).json({ msg: "Please provide a valid email address" });
    }

    const newContact = await Contact.create({
      name,
      email,
      phone,
      userType,
      organization,
      message
    });

    // Send auto-reply email (optional)
    try {
      await transporter.sendMail({
        from: process.env.EMAIL_USER,
        to: email,
        subject: "Thank you for contacting us",
        html: `
          <h3>Dear ${name},</h3>
          <p>Thank you for reaching out to us. We have received your message and will get back to you shortly.</p>
          <p><strong>Your message:</strong></p>
          <p>${message}</p>
          <br>
          <p>Best regards,<br>Support Team</p>
        `
      });
    } catch (emailError) {
      console.log("Auto-reply email failed:", emailError);
    }

    res.status(201).json({
      msg: "Your message has been sent successfully",
      data: newContact
    });
  } catch (error) {
    console.error("Create contact error:", error);
    res.status(500).json({
      msg: "Error sending contact message",
      error: error.message
    });
  }
};

// 📥 Admin – Get all contact messages with filters
const getAllContacts = async (req, res) => {
  try {
    const { status, userType, search, page = 1, limit = 10 } = req.query;
    
    const filter = {};
    if (status) filter.status = status;
    if (userType) filter.userType = userType;
    
    if (search) {
      filter.$or = [
        { name: { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } },
        { message: { $regex: search, $options: 'i' } }
      ];
    }

    const skip = (parseInt(page) - 1) * parseInt(limit);
    
    const contacts = await Contact.find(filter)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(parseInt(limit));

    const total = await Contact.countDocuments(filter);

    res.status(200).json({
      msg: "Contact messages fetched",
      total,
      page: parseInt(page),
      totalPages: Math.ceil(total / parseInt(limit)),
      data: contacts
    });
  } catch (error) {
    console.error("Error in getAllContacts:", error);
    res.status(500).json({
      msg: "Error fetching contacts",
      error: error.message
    });
  }
};

// 📝 Admin – Mark message as seen
const markAsSeen = async (req, res) => {
  try {
    const { id } = req.params;

    const contact = await Contact.findById(id);

    if (!contact) {
      return res.status(404).json({ msg: "Contact message not found" });
    }

    contact.status = 'seen';
    contact.lastSeenAt = new Date();
    await contact.save();

    res.status(200).json({
      msg: "Contact marked as seen",
      data: contact
    });
  } catch (error) {
    console.error("Error in markAsSeen:", error);
    res.status(500).json({
      msg: "Error marking as seen",
      error: error.message
    });
  }
};

// ✉️ Admin – Send response to user
const sendResponse = async (req, res) => {
  try {
    const { id } = req.params;
    const { message } = req.body;
    const adminId = req.user._id;
    const adminName = req.user.name;

    if (!message || message.trim() === '') {
      return res.status(400).json({ msg: "Response message is required" });
    }

    const contact = await Contact.findById(id);

    if (!contact) {
      return res.status(404).json({ msg: "Contact message not found" });
    }

    contact.responses.push({
      adminId,
      adminName,
      message: message.trim()
    });

    contact.status = 'replied';
    contact.lastResponseAt = new Date();
    
    await contact.save();

    // Send email notification
    try {
      await transporter.sendMail({
        from: process.env.EMAIL_USER,
        to: contact.email,
        subject: `Response to your inquiry`,
        html: `
          <h3>Dear ${contact.name},</h3>
          <p>We have responded to your inquiry.</p>
          
          <div style="background-color: #f5f5f5; padding: 15px; border-radius: 5px; margin: 20px 0;">
            <h4>Your original message:</h4>
            <p>${contact.message}</p>
            
            <h4>Our response:</h4>
            <p>${message}</p>
          </div>
          
          <p>Best regards,<br>Support Team</p>
        `
      });
    } catch (emailError) {
      console.log("Response email failed:", emailError);
    }

    res.status(200).json({
      msg: "Response sent successfully",
      data: contact
    });
  } catch (error) {
    console.error("Error in sendResponse:", error);
    res.status(500).json({
      msg: "Error sending response",
      error: error.message
    });
  }
};

// 📊 Admin – Get single contact with all responses
const getContactById = async (req, res) => {
  try {
    const { id } = req.params;

    const contact = await Contact.findById(id);

    if (!contact) {
      return res.status(404).json({ msg: "Contact message not found" });
    }

    if (contact.status === 'new') {
      contact.status = 'seen';
      contact.lastSeenAt = new Date();
      await contact.save();
    }

    res.status(200).json({
      msg: "Contact details fetched",
      data: contact
    });
  } catch (error) {
    console.error("Error in getContactById:", error);
    res.status(500).json({
      msg: "Error fetching contact",
      error: error.message
    });
  }
};

// 📝 Admin – Update contact status manually
const updateContactStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    const validStatuses = ["new", "seen", "replied", "closed"];
    if (!validStatuses.includes(status)) {
      return res.status(400).json({ msg: "Invalid status value" });
    }

    const contact = await Contact.findById(id);

    if (!contact) {
      return res.status(404).json({ msg: "Contact message not found" });
    }

    contact.status = status;
    
    if (status === 'seen' && !contact.lastSeenAt) {
      contact.lastSeenAt = new Date();
    } else if (status === 'replied' && !contact.lastResponseAt) {
      contact.lastResponseAt = new Date();
    }
    
    await contact.save();

    res.status(200).json({
      msg: "Contact status updated",
      data: contact
    });
  } catch (error) {
    console.error("Error in updateContactStatus:", error);
    res.status(500).json({
      msg: "Error updating status",
      error: error.message
    });
  }
};

// 📊 Admin – Get contact statistics
const getContactStats = async (req, res) => {
  try {
    const stats = await Contact.aggregate([
      {
        $group: {
          _id: null,
          total: { $sum: 1 },
          new: { $sum: { $cond: [{ $eq: ["$status", "new"] }, 1, 0] } },
          seen: { $sum: { $cond: [{ $eq: ["$status", "seen"] }, 1, 0] } },
          replied: { $sum: { $cond: [{ $eq: ["$status", "replied"] }, 1, 0] } },
          closed: { $sum: { $cond: [{ $eq: ["$status", "closed"] }, 1, 0] } }
        }
      }
    ]);

    const userTypeStats = await Contact.aggregate([
      {
        $group: {
          _id: "$userType",
          count: { $sum: 1 }
        }
      }
    ]);

    res.status(200).json({
      msg: "Contact statistics fetched",
      data: {
        statusStats: stats[0] || { total: 0, new: 0, seen: 0, replied: 0, closed: 0 },
        userTypeStats
      }
    });
  } catch (error) {
    console.error("Error in getContactStats:", error);
    res.status(500).json({
      msg: "Error fetching statistics",
      error: error.message
    });
  }
};

// 🗑️ Admin – Delete contact message
const deleteContact = async (req, res) => {
  try {
    const { id } = req.params;

    const contact = await Contact.findByIdAndDelete(id);

    if (!contact) {
      return res.status(404).json({ msg: "Contact message not found" });
    }

    res.status(200).json({
      msg: "Contact message deleted successfully"
    });
  } catch (error) {
    console.error("Error in deleteContact:", error);
    res.status(500).json({
      msg: "Error deleting contact",
      error: error.message
    });
  }
};

export { 
  createContact, 
  getAllContacts, 
  getContactById,
  markAsSeen,
  sendResponse,
  updateContactStatus,
  getContactStats,
  deleteContact
};