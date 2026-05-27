import { Role } from "@prisma/client";
import "next-auth";
import "next-auth/jwt";

declare module "next-auth" {
  interface Session {
    user: {
      id: string;
      name?: string | null;
      email?: string | null;
      image?: string | null;
      role: Role;
      clinicId: string;
      clinicName: string;
    };
  }

  interface User {
    role: Role;
    clinicId: string;
    clinicName: string;
  }
}

declare module "next-auth/jwt" {
  interface JWT {
    role: Role;
    clinicId: string;
    clinicName: string;
  }
}
