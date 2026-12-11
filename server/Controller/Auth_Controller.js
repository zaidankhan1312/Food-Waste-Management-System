import registrations from "../Models/user_model.js"
import bcrypt from "bcryptjs";
import dotenv from "dotenv";
import { notifyNewUserRegistration } from "../Controller/notification_controller.js";

const home = async(req,res)=>{
    try {
        res.send("this is home page")
        
    } catch (error) {
        res.send("error in home controller :", error)
    }


}


const registration = async (req, res) => {
  try {
    const {
      username,
      email,
      role,
      address,
      password,
      organizationName,
      contactInfo,
      status,
      adminSecretKey,
    } = req.body;

    // Check if all required fields exist
    if (!username || !email || !role || !address || !password) {
      return res.status(400).json({ msg: "All required fields must be provided" });
    }

    // Check if email already exists
    const EmailExits = await registrations.findOne({ email });
    if (EmailExits) {
      return res.status(400).json({ message: "Email already exists" });
    }

    // Role based access logic
    let finalStatus = "approved";
    let isAdmin = false;

    if (role.toLowerCase() === "ngo") {
      finalStatus = "pending"; // NGO must be approved by admin
    } else if (role.toLowerCase() === "admin") {
      // Require secret key for admin
      if (adminSecretKey !== process.env.JWT_SECRET_KEY) {
        return res.status(403).json({ msg: "Invalid admin secret key" });
      }
      isAdmin = true;
    }

    // Create new user (password hashing handled by pre-save middleware)
    const UserCreated = await registrations.create({
      username,
      email,
      role,
      address,
      password,
      organizationName,
      contactInfo,
      status: finalStatus,
      isAdmin,
    });

    await notifyNewUserRegistration(UserCreated);

    // Generate token
    res.status(200).json({
      msg: "Registered successfully",
      token: await UserCreated.generateToken(),
      UserID: UserCreated._id.toString(),
    });
  } catch (error) {
    res.status(500).json({ msg: "Registration error", error });
  }
};


const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    const user = await registrations.findOne({ email });

    if (!user) {
      return res.status(404).json({ msg: "Email does not exist" });
    }

    const isMatch = await bcrypt.compare(password, user.password);

    if (!isMatch) {
      return res.status(401).json({ msg: "Invalid credentials" });
    }

    const ip = req.headers['x-forwarded-for'] || req.socket.remoteAddress;
    const ua = req.headers['user-agent'];
    await user.updateLastLogin(ip, ua);

    // ✅ Generate JWT
    const token = await user.generateToken();

    // ✅ Send FULL USER DETAILS (without password)
    res.status(200).json({
      msg: "Login successful",
      token,
      user: {
        id: user._id,
        username: user.username,
        email: user.email,
        address: user.address,
        role: user.role,
        organizationName: user.organizationName,
        contactInfo: user.contactInfo,
        status: user.status,
      },
    });
  } catch (error) {
    console.error("Error in login controller:", error);
    res.status(500).json({
      msg: "Error in login controller",
      error: error.message,
    });
  }
};






export { home,registration,login} ;