/**
 * CropDoc - User Authentication Controller (authController.js)
 * 
 * WHY THIS FILE EXISTS:
 * This controller handles user registration, login verification, and profile management.
 * 
 * WHY WE WROTE THIS CODE:
 * 1. Password Hashing (bcrypt): We never store plain text passwords in MongoDB. In `User.js`,
 *    bcrypt hashes the password with 10 salt rounds before saving.
 * 2. Stateless Session (JWT): When login succeeds, we generate a signed JSON Web Token
 *    containing the user's ID. The mobile client sends this token in the `Authorization: Bearer <token>`
 *    header to access private scan history and bookmarks.
 * 3. Server-Side Validation: Validates email formatting, password length (minimum 8 characters),
 *    and prevents duplicate email registrations.
 */

const jwt = require("jsonwebtoken");
const User = require("../models/User");

const JWT_SECRET = process.env.JWT_SECRET || "cropdoc_jwt_super_secret_key_2026";
const JWT_EXPIRES_IN = process.env.JWT_EXPIRES_IN || "30d";

// Generate JWT token helper
function generateToken(user) {
  return jwt.sign(
    {
      id: user._id,
      email: user.email,
    },
    JWT_SECRET,
    {
      expiresIn: JWT_EXPIRES_IN,
    }
  );
}

// ----------------------------------------------------
// 1. POST /api/auth/signup - Register new user
// ----------------------------------------------------
exports.signup = async (req, res) => {
  try {
    const { name, email, password, confirmPassword, mobile } = req.body;

    // Validation: Required fields
    if (!name || !name.trim()) {
      return res.status(400).json({
        success: false,
        message: "Full name is required.",
      });
    }

    if (!email || !email.trim()) {
      return res.status(400).json({
        success: false,
        message: "Email address is required.",
      });
    }

    // Email format validation
    const emailRegex = /^\w+([.-]?\w+)*@\w+([.-]?\w+)*(\.\w{2,})+$/;
    if (!emailRegex.test(email.trim())) {
      return res.status(400).json({
        success: false,
        message: "Please enter a valid email address.",
      });
    }

    // Password validations
    if (!password) {
      return res.status(400).json({
        success: false,
        message: "Password is required.",
      });
    }

    if (password.length < 8) {
      return res.status(400).json({
        success: false,
        message: "Password must be at least 8 characters long.",
      });
    }

    if (confirmPassword !== undefined && password !== confirmPassword) {
      return res.status(400).json({
        success: false,
        message: "Passwords do not match.",
      });
    }

    const normalizedEmail = email.trim().toLowerCase();

    // Check duplicate email
    const existingUser = await User.findOne({ email: normalizedEmail });
    if (existingUser) {
      return res.status(409).json({
        success: false,
        message: "An account with this email already exists. Please log in.",
      });
    }

    // Create user (password will be hashed by pre-save hook)
    const user = new User({
      name: name.trim(),
      email: normalizedEmail,
      password,
      mobile: mobile ? mobile.trim() : "",
    });

    await user.save();

    // Generate JWT token
    const token = generateToken(user);

    return res.status(201).json({
      success: true,
      message: "Account created successfully!",
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        mobile: user.mobile,
        createdAt: user.createdAt,
      },
    });
  } catch (error) {
    console.error("Signup error:", error);

    // Handle mongoose duplicate key error if race condition occurs
    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: "An account with this email already exists.",
      });
    }

    return res.status(500).json({
      success: false,
      message: "An error occurred during registration. Please try again.",
    });
  }
};

// ----------------------------------------------------
// 2. POST /api/auth/login - Log in user
// ----------------------------------------------------
exports.login = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !email.trim()) {
      return res.status(400).json({
        success: false,
        message: "Email address is required.",
      });
    }

    if (!password) {
      return res.status(400).json({
        success: false,
        message: "Password is required.",
      });
    }

    const normalizedEmail = email.trim().toLowerCase();

    // Find user and explicitly select password
    const user = await User.findOne({ email: normalizedEmail }).select("+password");

    if (!user) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password.",
      });
    }

    // Verify password hash
    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password.",
      });
    }

    // Generate JWT token
    const token = generateToken(user);

    return res.json({
      success: true,
      message: "Logged in successfully!",
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        mobile: user.mobile,
        createdAt: user.createdAt,
      },
    });
  } catch (error) {
    console.error("Login error:", error);
    return res.status(500).json({
      success: false,
      message: "An error occurred during login. Please try again.",
    });
  }
};

// ----------------------------------------------------
// 3. GET /api/auth/me - Get current logged-in user profile
// ----------------------------------------------------
exports.getMe = async (req, res) => {
  try {
    return res.json({
      success: true,
      user: {
        id: req.user._id,
        name: req.user.name,
        email: req.user.email,
        mobile: req.user.mobile,
        createdAt: req.user.createdAt,
      },
    });
  } catch (error) {
    console.error("GetMe error:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to fetch user profile.",
    });
  }
};

// ----------------------------------------------------
// 4. PUT /api/auth/profile - Update user profile
// ----------------------------------------------------
exports.updateProfile = async (req, res) => {
  try {
    const { name, mobile } = req.body;
    const user = await User.findById(req.user._id);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found.",
      });
    }

    if (name && name.trim()) {
      user.name = name.trim();
    }

    if (mobile !== undefined) {
      user.mobile = mobile.trim();
    }

    await user.save();

    return res.json({
      success: true,
      message: "Profile updated successfully!",
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        mobile: user.mobile,
        createdAt: user.createdAt,
      },
    });
  } catch (error) {
    console.error("Update profile error:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to update profile.",
    });
  }
};
