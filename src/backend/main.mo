import Float "mo:core/Float";
import Int "mo:core/Int";
import Iter "mo:core/Iter";
import Map "mo:core/Map";
import Order "mo:core/Order";
import Runtime "mo:core/Runtime";
import List "mo:core/List";
import Set "mo:core/Set";
import Text "mo:core/Text";
import Time "mo:core/Time";
import Array "mo:core/Array";
import Nat "mo:core/Nat";
import MixinAuthorization "authorization/MixinAuthorization";
import Principal "mo:core/Principal";
import AccessControl "authorization/access-control";

actor {
  // Types
  type MedicineId = Nat;
  type Medicine = {
    name : Text;
    brand : Text;
    chemicalComposition : [Text];
    category : Text;
    uses : [Text];
    sideEffects : [Text];
    mrp : Float;
    substitutes : [Text];
    precautions : [Text];
    dosage : Text;
    manufacturer : Text;
    description : Text;
    isFeatured : Bool;
    searchCount : Nat;
    id : MedicineId;
  };

  module Medicine {
    public func compare(m1 : Medicine, m2 : Medicine) : Order.Order {
      Nat.compare(m1.id, m2.id);
    };
  };

  public type UserProfile = {
    name : Text;
  };

  // Authorization
  let accessControlState = AccessControl.initState();
  include MixinAuthorization(accessControlState);

  var nextMedicineId = 1;
  let medicines = Map.empty<MedicineId, Medicine>();
  let userProfiles = Map.empty<Principal, UserProfile>();

  // Helper functions
  func getMedicineInternal(id : Nat) : Medicine {
    switch (medicines.get(id)) {
      case (null) { Runtime.trap("Medicine not found") };
      case (?medicine) { medicine };
    };
  };

  func priorityScanByKeyword(medicine : Medicine, keyword : Text) : ?Nat {
    let lowercaseKeyword = keyword.toLower();

    func matches(field : Text) : Bool {
      field.toLower().contains(#text lowercaseKeyword);
    };

    func matchesArray(field : [Text]) : Bool {
      for (text in field.values()) {
        if (matches(text)) { return true };
      };
      false;
    };

    if (matches(medicine.name)) { return ?0 } else if (matches(medicine.brand)) {
      return ?1;
    } else if (matchesArray(medicine.chemicalComposition)) { return ?2 } else if (matchesArray(medicine.uses)) {
      return ?3;
    };
    null;
  };

  func getTopSearchedMedicines(count : Nat) : [Medicine] {
    let allMedicines = medicines.values().toArray();
    allMedicines.sort(func(a, b) { Nat.compare(b.searchCount, a.searchCount) }).values().take(count).toArray();
  };

  func extractMedicineId(medicine : Medicine) : Nat {
    medicine.id;
  };

  func incrementSearchCount(medicineId : MedicineId) {
    switch (medicines.get(medicineId)) {
      case (?medicine) {
        let updatedMedicine : Medicine = {
          id = medicine.id;
          name = medicine.name;
          brand = medicine.brand;
          chemicalComposition = medicine.chemicalComposition;
          category = medicine.category;
          uses = medicine.uses;
          sideEffects = medicine.sideEffects;
          mrp = medicine.mrp;
          substitutes = medicine.substitutes;
          precautions = medicine.precautions;
          dosage = medicine.dosage;
          manufacturer = medicine.manufacturer;
          description = medicine.description;
          isFeatured = medicine.isFeatured;
          searchCount = medicine.searchCount + 1;
        };
        medicines.add(medicineId, updatedMedicine);
      };
      case (null) {};
    };
  };

  // Initial seed data
  let seedMedicines : [Medicine] = [
    {
      id = 1;
      name = "Metformin";
      brand = "Glyciphage";
      chemicalComposition = ["Metformin Hydrochloride"];
      category = "Antidiabetic";
      uses = ["Type 2 Diabetes"];
      sideEffects = ["Nausea", "Vomiting", "Diarrhea"];
      mrp = 25.0;
      substitutes = ["Glucophage", "Bigomet"];
      precautions = ["Take after food", "Monitor blood sugar"];
      dosage = "500mg twice daily";
      manufacturer = "Sun Pharma";
      description = "Metformin is used to control blood sugar levels in type 2 diabetes.";
      isFeatured = true;
      searchCount = 0;
    },
    {
      id = 2;
      name = "Paracetamol";
      brand = "Crocin";
      chemicalComposition = ["Paracetamol"];
      category = "Analgesic";
      uses = ["Fever", "Pain relief"];
      sideEffects = ["Liver damage (high doses)"];
      mrp = 15.0;
      substitutes = ["Calpol", "Tylenol"];
      precautions = ["Avoid overdose", "Check for allergies"];
      dosage = "500mg every 4-6 hours";
      manufacturer = "GSK";
      description = "Paracetamol is used to reduce fever and relieve mild to moderate pain.";
      isFeatured = true;
      searchCount = 0;
    },
    {
      id = 3;
      name = "Ibuprofen";
      brand = "Brufen";
      chemicalComposition = ["Ibuprofen"];
      category = "NSAID";
      uses = ["Pain relief", "Inflammation"];
      sideEffects = ["Stomach pain", "Nausea"];
      mrp = 30.0;
      substitutes = ["Advil", "Motrin"];
      precautions = ["Take with food", "Avoid in ulcers"];
      dosage = "400mg every 6-8 hours";
      manufacturer = "Abbott";
      description = "Ibuprofen is a non-steroidal anti-inflammatory drug used for pain relief.";
      isFeatured = false;
      searchCount = 0;
    },
    {
      id = 4;
      name = "Amoxicillin";
      brand = "Mox";
      chemicalComposition = ["Amoxicillin"];
      category = "Antibiotic";
      uses = ["Bacterial infections"];
      sideEffects = ["Allergic reactions", "Diarrhea"];
      mrp = 50.0;
      substitutes = ["Augmentin", "Amoxil"];
      precautions = ["Complete full course", "Check for allergies"];
      dosage = "500mg every 8 hours";
      manufacturer = "Cipla";
      description = "Amoxicillin is an antibiotic used to treat bacterial infections.";
      isFeatured = true;
      searchCount = 0;
    },
    {
      id = 5;
      name = "Atorvastatin";
      brand = "Lipitor";
      chemicalComposition = ["Atorvastatin Calcium"];
      category = "Statin";
      uses = ["High cholesterol"];
      sideEffects = ["Muscle pain", "Liver issues"];
      mrp = 100.0;
      substitutes = ["Storvas", "Tonact"];
      precautions = ["Monitor liver function", "Take at night"];
      dosage = "10-20mg daily";
      manufacturer = "Pfizer";
      description = "Atorvastatin is used to lower cholesterol levels.";
      isFeatured = false;
      searchCount = 0;
    },
    {
      id = 6;
      name = "Omeprazole";
      brand = "Omez";
      chemicalComposition = ["Omeprazole"];
      category = "Antacid";
      uses = ["Acidity", "Ulcers"];
      sideEffects = ["Headache", "Nausea"];
      mrp = 40.0;
      substitutes = ["Prilosec", "Acidil"];
      precautions = ["Take before meals", "Do not crush tablets"];
      dosage = "20mg daily";
      manufacturer = "Dr. Reddy's";
      description = "Omeprazole reduces stomach acid production.";
      isFeatured = true;
      searchCount = 0;
    },
    {
      id = 7;
      name = "Azithromycin";
      brand = "Azithral";
      chemicalComposition = ["Azithromycin"];
      category = "Antibiotic";
      uses = ["Bacterial infections"];
      sideEffects = ["Stomach upset", "Diarrhea"];
      mrp = 120.0;
      substitutes = ["Zithromax", "Azax"];
      precautions = ["Complete full course", "Take with food"];
      dosage = "500mg once daily";
      manufacturer = "Alembic Pharma";
      description = "Azithromycin is an antibiotic used to treat infections.";
      isFeatured = false;
      searchCount = 0;
    },
    {
      id = 8;
      name = "Cetirizine";
      brand = "Cetzine";
      chemicalComposition = ["Cetirizine Hydrochloride"];
      category = "Antihistamine";
      uses = ["Allergies", "Cold symptoms"];
      sideEffects = ["Drowsiness", "Dry mouth"];
      mrp = 20.0;
      substitutes = ["Zyrtec", "Levocet"];
      precautions = ["Avoid driving", "Monitor for drowsiness"];
      dosage = "10mg daily";
      manufacturer = "Glenmark";
      description = "Cetirizine is used to relieve allergy symptoms.";
      isFeatured = true;
      searchCount = 0;
    },
    {
      id = 9;
      name = "Pantoprazole";
      brand = "Somac";
      chemicalComposition = ["Pantoprazole Sodium"];
      category = "Antacid";
      uses = ["Acidity", "GERD"];
      sideEffects = ["Stomach pain", "Headache"];
      mrp = 45.0;
      substitutes = ["Pan 40", "Protonix"];
      precautions = ["Take before meals", "Do not crush tablets"];
      dosage = "40mg daily";
      manufacturer = "Sun Pharma";
      description = "Pantoprazole reduces stomach acid production.";
      isFeatured = false;
      searchCount = 0;
    },
    {
      id = 10;
      name = "Aspirin";
      brand = "Ecosprin";
      chemicalComposition = ["Acetylsalicylic Acid"];
      category = "Analgesic";
      uses = ["Pain relief", "Heart health"];
      sideEffects = ["Stomach ulcers", "Bleeding"];
      mrp = 18.0;
      substitutes = ["Dispirin", "ASA"];
      precautions = ["Avoid in ulcers", "Check for allergies"];
      dosage = "75mg daily";
      manufacturer = "USV Pharma";
      description = "Aspirin is used for pain relief and heart health.";
      isFeatured = true;
      searchCount = 0;
    },
    {
      id = 11;
      name = "Losartan";
      brand = "Losar";
      chemicalComposition = ["Losartan Potassium"];
      category = "Antihypertensive";
      uses = ["High blood pressure"];
      sideEffects = ["Dizziness", "Fatigue"];
      mrp = 60.0;
      substitutes = ["Amolyo", "Cozaar"];
      precautions = ["Monitor blood pressure", "Take regularly"];
      dosage = "50mg daily";
      manufacturer = "Torrent Pharma";
      description = "Losartan is used to control high blood pressure.";
      isFeatured = false;
      searchCount = 0;
    },
    {
      id = 12;
      name = "Dolo 650";
      brand = "Dolo";
      chemicalComposition = ["Paracetamol 650mg"];
      category = "Analgesic";
      uses = ["Fever", "Pain relief"];
      sideEffects = ["Liver damage (high doses)"];
      mrp = 22.0;
      substitutes = ["Calpol 650", "Crocin 650"];
      precautions = ["Avoid overdose", "Monitor liver function"];
      dosage = "650mg every 4-6 hours";
      manufacturer = "Micro Labs";
      description = "Dolo 650 is used for fever and pain relief.";
      isFeatured = true;
      searchCount = 0;
    },
  ];

  // Initialize with seed data
  for (medicine in seedMedicines.values()) {
    medicines.add(medicine.id, medicine);
  };
  nextMedicineId := 13;

  // User Profile Functions
  public query ({ caller }) func getCallerUserProfile() : async ?UserProfile {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can access profiles");
    };
    userProfiles.get(caller);
  };

  public query ({ caller }) func getUserProfile(user : Principal) : async ?UserProfile {
    if (
      caller != user and not AccessControl.isAdmin(accessControlState, caller)
    ) {
      Runtime.trap("Unauthorized: Can only view your own profile");
    };
    userProfiles.get(user);
  };

  public shared ({ caller }) func saveCallerUserProfile(profile : UserProfile) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can save profiles");
    };
    userProfiles.add(caller, profile);
  };

  // Public queries - accessible to everyone including guests
  public shared ({ caller }) func getMedicine(medicineId : MedicineId) : async Medicine {
    incrementSearchCount(medicineId);
    getMedicineInternal(medicineId);
  };

  public shared ({ caller }) func searchMedicines(keyword : Text) : async [Medicine] {
    let resultWithPriority = List.empty<(Nat, Medicine)>();

    for (medicine in medicines.values()) {
      let matchPriority = priorityScanByKeyword(medicine, keyword);
      switch (matchPriority) {
        case (null) {};
        case (?priority) {
          incrementSearchCount(medicine.id);
          resultWithPriority.add((priority, medicine));
        };
      };
    };

    resultWithPriority.toArray().sort(func(a, b) { Nat.compare(a.0, b.0) }).map(func((_, medicine)) { medicine });
  };

  public query ({ caller }) func getAllMedicines() : async [Medicine] {
    medicines.values().toArray().sort();
  };

  public query ({ caller }) func getFeaturedMedicines() : async [MedicineId] {
    let featuredIds = List.empty<MedicineId>();
    for ((id, medicine) in medicines.entries()) {
      if (medicine.isFeatured) {
        featuredIds.add(id);
      };
    };
    featuredIds.toArray();
  };

  public query ({ caller }) func getMedicinesByCategory(category : Text) : async [Medicine] {
    let categoryMedicines = List.empty<Medicine>();
    for (medicine in medicines.values()) {
      if (medicine.category == category) {
        categoryMedicines.add(medicine);
      };
    };
    categoryMedicines.toArray();
  };

  public query ({ caller }) func getAllCategories() : async [Text] {
    let seenCategories = Set.empty<Text>();
    let uniqueCategories = List.empty<Text>();

    for (medicine in medicines.values()) {
      let category = medicine.category;
      if (not seenCategories.contains(category)) {
        uniqueCategories.add(category);
        seenCategories.add(category);
      };
    };

    uniqueCategories.toArray();
  };

  public query ({ caller }) func getTopSearches() : async [Medicine] {
    getTopSearchedMedicines(5);
  };

  public query ({ caller }) func getMedicineCount() : async Nat {
    medicines.size();
  };

  // Admin mutations - require admin role
  public shared ({ caller }) func addMedicine(medicine : Medicine) : async MedicineId {
    if (not AccessControl.hasPermission(accessControlState, caller, #admin)) {
      Runtime.trap("Unauthorized: Only admins can add medicines");
    };

    let newId = nextMedicineId;
    nextMedicineId += 1;

    let newMedicine : Medicine = {
      id = newId;
      name = medicine.name;
      brand = medicine.brand;
      chemicalComposition = medicine.chemicalComposition;
      category = medicine.category;
      uses = medicine.uses;
      sideEffects = medicine.sideEffects;
      mrp = medicine.mrp;
      substitutes = medicine.substitutes;
      precautions = medicine.precautions;
      dosage = medicine.dosage;
      manufacturer = medicine.manufacturer;
      description = medicine.description;
      isFeatured = medicine.isFeatured;
      searchCount = 0;
    };

    medicines.add(newId, newMedicine);
    newId;
  };

  public shared ({ caller }) func updateMedicine(medicineId : MedicineId, updatedMedicine : Medicine) : async () {
    if (not AccessControl.hasPermission(accessControlState, caller, #admin)) {
      Runtime.trap("Unauthorized: Only admins can update medicines");
    };

    let existingMedicine = switch (medicines.get(medicineId)) {
      case (null) { Runtime.trap("Medicine not found") };
      case (?med) { med };
    };

    let newMedicine : Medicine = {
      id = medicineId;
      name = updatedMedicine.name;
      brand = updatedMedicine.brand;
      chemicalComposition = updatedMedicine.chemicalComposition;
      category = updatedMedicine.category;
      uses = updatedMedicine.uses;
      sideEffects = updatedMedicine.sideEffects;
      mrp = updatedMedicine.mrp;
      substitutes = updatedMedicine.substitutes;
      precautions = updatedMedicine.precautions;
      dosage = updatedMedicine.dosage;
      manufacturer = updatedMedicine.manufacturer;
      description = updatedMedicine.description;
      isFeatured = updatedMedicine.isFeatured;
      searchCount = existingMedicine.searchCount;
    };

    medicines.add(medicineId, newMedicine);
  };

  public shared ({ caller }) func deleteMedicine(medicineId : MedicineId) : async () {
    if (not AccessControl.hasPermission(accessControlState, caller, #admin)) {
      Runtime.trap("Unauthorized: Only admins can delete medicines");
    };
    if (not medicines.containsKey(medicineId)) { Runtime.trap("Medicine not found") };
    medicines.remove(medicineId);
  };

  public shared ({ caller }) func toggleFeaturedStatus(medicineId : MedicineId) : async Bool {
    if (not AccessControl.hasPermission(accessControlState, caller, #admin)) {
      Runtime.trap("Unauthorized: Only admins can toggle featured status");
    };

    switch (medicines.get(medicineId)) {
      case (?medicine) {
        let updatedMedicine : Medicine = {
          id = medicine.id;
          name = medicine.name;
          brand = medicine.brand;
          chemicalComposition = medicine.chemicalComposition;
          category = medicine.category;
          uses = medicine.uses;
          sideEffects = medicine.sideEffects;
          mrp = medicine.mrp;
          substitutes = medicine.substitutes;
          precautions = medicine.precautions;
          dosage = medicine.dosage;
          manufacturer = medicine.manufacturer;
          description = medicine.description;
          isFeatured = not medicine.isFeatured;
          searchCount = medicine.searchCount;
        };
        medicines.add(medicineId, updatedMedicine);
        updatedMedicine.isFeatured;
      };
      case (null) { Runtime.trap("Medicine not found") };
    };
  };
};
