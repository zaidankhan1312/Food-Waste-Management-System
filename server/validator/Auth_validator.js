import { z } from "zod";

const User = z
  .object({
    username: z
      .string()
      .trim()
      .min(3, { message: "Username must be at least 3 characters long." })
      .max(50, { message: "Username cannot exceed 50 characters." }),

    email: z
      .string()
      .trim()
      .email({ message: "Invalid email address." }),

    address: z
      .string()
      .trim()
      .min(5, { message: "Address must be at least 5 characters long." }),

    role: z.enum(["admin", "ngo", "donor"], {
      message: "Role must be one of: admin, ngo, donor",
    }),

    password: z
      .string()
      .trim()
      .min(6, { message: "Password must be at least 6 characters long." }),

    organizationName: z
      .string()
      .trim()
      .max(100, { message: "Organization name cannot exceed 100 characters." })
      .optional(),

    contactInfo: z
      .string()
      .trim()
      .max(100, { message: "Contact info cannot exceed 100 characters." })
      .optional(),

    // ✅ Optional, automatically handled by backend
    status: z
      .enum(["pending", "approved"])
      .optional(),

    // ✅ New field: adminSecretKey
    adminSecretKey: z.string().optional(),
  })
  // ✅ Custom validation logic (refine)
  .refine(
    (data) => {
      // If role = admin → adminSecretKey is required
      if (data.role === "admin" && !data.adminSecretKey) return false;
      return true;
    },
    {
      message: "Admin secret key is required when role is admin",
      path: ["adminSecretKey"],
    }
  )
// ✅ Optional extra refinement for NGO rules
.refine(
  (data) => {
    // NGOs must provide organizationName and contactInfo
    if (data.role === "ngo") {
      return data.organizationName && data.contactInfo;
    }
    return true;
  },
  {
    message: "NGOs must provide organization name and contact info",
    path: ["organizationName"],
  }
);

export default User;
