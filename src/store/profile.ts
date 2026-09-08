import { create } from "zustand";
import { persist } from "zustand/middleware";

export interface Profile {
  name: string;
  phone: string;
  email: string;
  address: string;
  landmark: string;
  pincode: string;
  city: string;
}

interface ProfileState extends Profile {
  saveProfile: (profile: Partial<Profile>) => void;
  clearProfile: () => void;
}

const EMPTY_PROFILE: Profile = {
  name: "",
  phone: "",
  email: "",
  address: "",
  landmark: "",
  pincode: "",
  city: "",
};

export const useProfileStore = create<ProfileState>()(
  persist(
    (set) => ({
      ...EMPTY_PROFILE,
      saveProfile: (profile) => set(profile),
      clearProfile: () => set(EMPTY_PROFILE),
    }),
    { name: "thinpandam-profile" }
  )
);

export const isLoggedIn = (p: Pick<Profile, "name" | "phone">): boolean =>
  Boolean(p.name.trim() && /^[6-9]\d{9}$/.test(p.phone.trim()));