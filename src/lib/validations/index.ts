import { z } from "zod";

const email = z.string().trim().toLowerCase().email("Enter a valid email");
const name = (l: string) =>
  z.string().trim().min(3, `${l} must be at least 3 characters`).max(50);
const code = z.string().length(6, "Enter the 6-digit code");
export const password = z
  .string()
  .min(8, "At least 8 characters")
  .max(100)
  .regex(
    /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/,
    "Use uppercase, lowercase and a number",
  );
const phone = z.string().trim().min(10, "Enter a valid phone number");

export const loginSchema = z.object({
  email,
  password: z.string().min(8, "Password is required"),
  remember: z.boolean().default(true),
});
export const registerSchema = z.object({
  firstName: name("First name"),
  lastName: name("Last name"),
  username: z
    .string()
    .trim()
    .min(3)
    .max(30)
    .regex(/^[a-zA-Z0-9_]+$/, "Letters, numbers and underscores only"),
  email,
  password,
  role: z.enum(["GUEST", "HOST"]),
});
export const forgotSchema = z.object({ email });
export const resetSchema = z
  .object({ email, code, newPassword: password, confirm: z.string() })
  .refine((d) => d.newPassword === d.confirm, {
    path: ["confirm"],
    message: "Passwords do not match",
  });
export const emailOtpSchema = z.object({ email });
export const phoneOtpSchema = z.object({ phone });
export const otpCodeSchema = z.object({ code });
export const profileSchema = z.object({
  firstName: name("First name"),
  lastName: name("Last name"),
  username: z.string().trim().min(3).max(30),
  dob: z.string().optional(),
  bio: z.string().max(300).optional(),
});
export const changePasswordSchema = z.object({
  currentPassword: z.string().min(6, "Required"),
  newPassword: password,
});
export const bookingSchema = z
  .object({
    checkIn: z.string().min(1, "Choose check-in"),
    checkOut: z.string().min(1, "Choose check-out"),
    guests: z.coerce.number().int().min(1),
    guestNote: z.string().max(500).optional(),
  })
  .refine(
    (d) =>
      !d.checkIn || !d.checkOut || new Date(d.checkOut) > new Date(d.checkIn),
    { path: ["checkOut"], message: "Check-out must be after check-in" },
  );

export const contactSchema = z.object({
  name: z.string().trim().min(2, "Please enter your name").max(80),
  email,
  message: z
    .string()
    .trim()
    .min(10, "Message must be at least 10 characters")
    .max(2000, "Message is too long"),
  website: z.string().optional(), // honeypot
});

export type ContactInput = z.infer<typeof contactSchema>;
export type LoginInput = z.infer<typeof loginSchema>;
export type RegisterInput = z.infer<typeof registerSchema>;
export type ProfileInput = z.infer<typeof profileSchema>;
