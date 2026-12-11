import mongoose from "mongoose";

const contactSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true
    },

    email: {
      type: String,
      required: true,
      lowercase: true
    },

    phone: {
      type: String,
      default: ""
    },

    userType: {
      type: String,
      enum: ["restaurant", "grocery", "individual", "ngo", "volunteer", "other"],
      required: true
    },

    organization: {
      type: String,
      default: ""
    },

    message: {
      type: String,
      required: true
    },

    status: {
      type: String,
      enum: ["new", "seen", "replied", "closed"],
      default: "new"
    },

    // New field to store admin responses
    responses: [
      {
        adminId: {
          type: mongoose.Schema.Types.ObjectId,
          ref: "User",
          required: true
        },
        adminName: {
          type: String,
          required: true
        },
        message: {
          type: String,
          required: true
        },
        sentAt: {
          type: Date,
          default: Date.now
        }
      }
    ],

    // Track when the message was last seen by admin
    lastSeenAt: {
      type: Date
    },

    // Track when the last response was sent
    lastResponseAt: {
      type: Date
    }
  },
  { timestamps: true }
);

// Virtual field to check if message has responses
contactSchema.virtual('hasResponses').get(function() {
  return this.responses && this.responses.length > 0;
});

// Method to mark as seen
contactSchema.methods.markAsSeen = function() {
  if (this.status === 'new') {
    this.status = 'seen';
    this.lastSeenAt = new Date();
  }
  return this.save();
};

const Contact = mongoose.model("Contact", contactSchema);

export default Contact;