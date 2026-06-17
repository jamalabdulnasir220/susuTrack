import { Request, Response } from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import User from "../models/User";
import { loginSchema, registerSchema } from "../validators/authValidators";

const createToken = (userId: string, role: string) => {
    const jwtSecret = process.env.JWT_SECRET;

    if (!jwtSecret) {
        throw new Error("JWT_SECRET is missing");
    }

    return jwt.sign({ userId, role }, jwtSecret, { expiresIn: "7d" });
};

const registerUser = async (req: Request, res: Response) => {
    try {
        const validation = registerSchema.safeParse(req.body);

        if (!validation.success) {
            return res.status(400).json({
                message: "Invalid registration data",
                errors: validation.error.flatten().fieldErrors,
            });
        }

        const { name, phone, password, role } = validation.data;
        const existingUser = await User.findOne({ phone });

        if (existingUser) {
            return res.status(409).json({ message: "Phone number is already registered" });
        }

        const hashedPassword = await bcrypt.hash(password, 10);
        const newUser = await User.create({
            name,
            phone,
            password: hashedPassword,
            role,
        });

        return res.status(201).json({
            message: "User registered successfully",
            user: {
                id: newUser._id,
                name: newUser.name,
                phone: newUser.phone,
                role: newUser.role,
            },
        });
    }
    catch (error) {
        if (
            typeof error === "object" &&
            error !== null &&
            "code" in error &&
            error.code === 11000
        ) {
            return res.status(409).json({ message: "Phone number is already registered" });
        }

        return res.status(500).json({ message: "Server error" });
    }
}

const loginUser = async (req: Request, res: Response) => {
    try {
        const validation = loginSchema.safeParse(req.body);

        if (!validation.success) {
            return res.status(400).json({
                message: "Invalid login data",
                errors: validation.error.flatten().fieldErrors,
            });
        }

        const { phone, password } = validation.data;
        const user = await User.findOne({ phone }).select("+password");

        if (!user) {
            return res.status(401).json({ message: "Invalid phone or password" });
        }

        const isPasswordValid = await bcrypt.compare(password, user.password);

        if (!isPasswordValid) {
            return res.status(401).json({ message: "Invalid phone or password" });
        }

        const token = createToken(user._id.toString(), user.role);

        return res.status(200).json({
            message: "Login successful",
            token,
            user: {
                id: user._id,
                name: user.name,
                phone: user.phone,
                role: user.role,
            },
        });
    }
    catch (error) {
        if (error instanceof Error && error.message === "JWT_SECRET is missing") {
            return res.status(500).json({ message: "Server authentication is not configured" });
        }

        return res.status(500).json({ message: "Server error" });
    }
}

export { loginUser, registerUser };
