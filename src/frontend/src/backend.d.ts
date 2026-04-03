import type { Principal } from "@icp-sdk/core/principal";
export interface Some<T> {
    __kind__: "Some";
    value: T;
}
export interface None {
    __kind__: "None";
}
export type Option<T> = Some<T> | None;
export interface Medicine {
    id: MedicineId;
    mrp: number;
    manufacturer: string;
    substitutes: Array<string>;
    chemicalComposition: Array<string>;
    dosage: string;
    name: string;
    uses: Array<string>;
    description: string;
    isFeatured: boolean;
    category: string;
    searchCount: bigint;
    sideEffects: Array<string>;
    brand: string;
    precautions: Array<string>;
}
export interface UserProfile {
    name: string;
}
export type MedicineId = bigint;
export enum UserRole {
    admin = "admin",
    user = "user",
    guest = "guest"
}
export interface backendInterface {
    addMedicine(medicine: Medicine): Promise<MedicineId>;
    assignCallerUserRole(user: Principal, role: UserRole): Promise<void>;
    deleteMedicine(medicineId: MedicineId): Promise<void>;
    getAllCategories(): Promise<Array<string>>;
    getAllMedicines(): Promise<Array<Medicine>>;
    getCallerUserProfile(): Promise<UserProfile | null>;
    getCallerUserRole(): Promise<UserRole>;
    getFeaturedMedicines(): Promise<Array<MedicineId>>;
    getMedicine(medicineId: MedicineId): Promise<Medicine>;
    getMedicineCount(): Promise<bigint>;
    getMedicinesByCategory(category: string): Promise<Array<Medicine>>;
    getTopSearches(): Promise<Array<Medicine>>;
    getUserProfile(user: Principal): Promise<UserProfile | null>;
    isCallerAdmin(): Promise<boolean>;
    saveCallerUserProfile(profile: UserProfile): Promise<void>;
    searchMedicines(keyword: string): Promise<Array<Medicine>>;
    toggleFeaturedStatus(medicineId: MedicineId): Promise<boolean>;
    updateMedicine(medicineId: MedicineId, updatedMedicine: Medicine): Promise<void>;
}
